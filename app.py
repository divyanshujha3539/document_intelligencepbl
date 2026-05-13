from __future__ import annotations

import statistics
import time
from io import BytesIO
from typing import Any, Dict, List, Optional

from azure.ai.documentintelligence import DocumentIntelligenceClient
from azure.core.credentials import AzureKeyCredential
from flask import Flask, jsonify, render_template, request


app = Flask(__name__)

SUPPORTED_EXTENSIONS = {"pdf", "png", "jpg", "jpeg", "tif", "tiff", "bmp"}
MODEL_ID = "prebuilt-invoice"
REQUIRED_FIELDS = ["InvoiceId", "VendorName", "InvoiceDate", "TotalTax", "InvoiceTotal"]


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in SUPPORTED_EXTENSIONS


def create_client(endpoint: str, api_key: str) -> DocumentIntelligenceClient:
    return DocumentIntelligenceClient(endpoint=endpoint.strip(), credential=AzureKeyCredential(api_key.strip()))


def _serialize_value(value: Any) -> Optional[str]:
    if value is None:
        return None
    if isinstance(value, str):
        return value
    if hasattr(value, "isoformat"):
        return value.isoformat()
    if hasattr(value, "amount"):
        amount = getattr(value, "amount", None)
        symbol = getattr(value, "symbol", "") or getattr(value, "currency_symbol", "")
        code = getattr(value, "code", "")
        if amount is not None:
            prefix = symbol or code
            return f"{prefix}{amount:.2f}" if prefix else f"{amount:.2f}"
    if isinstance(value, (int, float)):
        return f"{value}"
    return str(value)


def extract_field(field: Any) -> Dict[str, Any]:
    if not field:
        return {"value": None, "confidence": 0.0}
    value = getattr(field, "value", None)
    content = getattr(field, "content", None)
    confidence = float(getattr(field, "confidence", 0.0) or 0.0)
    rendered = _serialize_value(value) or _serialize_value(content)
    return {
        "value": rendered,
        "confidence": round(confidence, 3),
        "kind": getattr(field, "value_type", None) or getattr(field, "type", None) or "",
    }


def analyze_invoice_file(client: DocumentIntelligenceClient, file_storage) -> Dict[str, Any]:
    start = time.perf_counter()
    raw = file_storage.read()
    stream = BytesIO(raw)
    poller = client.begin_analyze_document(model_id=MODEL_ID, body=stream)
    result = poller.result()
    duration_ms = round((time.perf_counter() - start) * 1000, 2)

    document = result.documents[0] if getattr(result, "documents", None) else None
    fields = getattr(document, "fields", {}) if document else {}
    extracted = {name: extract_field(fields.get(name)) for name in REQUIRED_FIELDS}

    found_confidences = [meta["confidence"] for meta in extracted.values() if meta["value"] is not None]
    completeness = round(sum(1 for meta in extracted.values() if meta["value"] is not None) / len(REQUIRED_FIELDS), 3)
    confidence = round(statistics.mean(found_confidences), 3) if found_confidences else 0.0
    efficiency_score = round((completeness * 0.6 + confidence * 0.4) * 100, 2)

    line_items = []
    if document and getattr(document, "fields", None):
        items = fields.get("Items") if isinstance(fields, dict) else None
        if items and getattr(items, "value", None):
            for item in items.value:
                item_fields = getattr(item, "value", {}) or {}
                line_items.append(
                    {
                        "description": extract_field(item_fields.get("Description")).get("value"),
                        "quantity": extract_field(item_fields.get("Quantity")).get("value"),
                        "amount": extract_field(item_fields.get("Amount")).get("value"),
                    }
                )

    return {
        "filename": file_storage.filename,
        "document_type": getattr(document, "doc_type", None) or getattr(document, "document_type", None) or "invoice",
        "duration_ms": duration_ms,
        "completeness": completeness,
        "confidence": confidence,
        "efficiency_score": efficiency_score,
        "required_fields": extracted,
        "line_items": line_items,
        "warning": None
        if completeness == 1.0
        else "One or more required invoice fields were not detected and should be reviewed manually.",
    }


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/analyze", methods=["POST"])
def api_analyze():
    endpoint = request.form.get("endpoint", "").strip()
    api_key = request.form.get("api_key", "").strip()
    files = request.files.getlist("files")

    if not endpoint or not api_key:
        return jsonify({"error": "Endpoint and API key are required."}), 400
    if not files:
        return jsonify({"error": "Upload at least one invoice file."}), 400

    invalid = [f.filename for f in files if not f.filename or not allowed_file(f.filename)]
    if invalid:
        return jsonify({"error": f"Unsupported file type: {', '.join(invalid)}"}), 400

    try:
        client = create_client(endpoint, api_key)
        results: List[Dict[str, Any]] = []
        for file_storage in files:
            results.append(analyze_invoice_file(client, file_storage))
        overall = {
            "documents": len(results),
            "average_completeness": round(statistics.mean(r["completeness"] for r in results), 3),
            "average_confidence": round(statistics.mean(r["confidence"] for r in results), 3),
            "average_duration_ms": round(statistics.mean(r["duration_ms"] for r in results), 2),
            "average_efficiency_score": round(statistics.mean(r["efficiency_score"] for r in results), 2),
        }
        return jsonify({"summary": overall, "results": results})
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


if __name__ == "__main__":
    app.run(debug=True)
