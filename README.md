# Invoice Intelligence Studio

An interactive web application for enterprise invoice processing using **Azure AI Document Intelligence**.

This project lets a user:

- enter an Azure Document Intelligence **Endpoint** and **API Key** in the browser
- upload multiple invoice files at once
- extract the most important invoice fields
- review confidence, completeness, and processing efficiency
- validate invoices in a polished, animated UI designed for financial operations

## Azure Service Used

The application integrates with the Azure Document Intelligence **prebuilt invoice** model.

Azure extracts invoice structure and values from documents such as:

- PDF invoices
- scanned images
- digital invoice files

The backend uses the `prebuilt-invoice` model and requests these fields:

- `InvoiceId` - invoice number
- `VendorName` - vendor or supplier name
- `InvoiceDate` - invoice issue date
- `TotalTax` - tax amount
- `InvoiceTotal` - total payable amount

## Azure Portal Setup

Follow these portal steps so the app matches your Azure resource correctly:

1. Sign in to the **Azure portal**.
2. Select **Create a resource**.
3. Search for **Document Intelligence**.
4. Select **Create**.
5. Fill in:
   - **Subscription**
   - **Resource group**
   - **Region**
   - **Name**
   - **Pricing tier** `F0` for testing or a paid tier for production
6. Select **Review + create**.
7. After deployment completes, select **Go to resource**.
8. Open **Keys and Endpoint** from the left panel.
9. Copy the **Endpoint** and one of the **Keys** into the app UI.

The application expects exactly the same endpoint and key values shown in the Azure Portal.

## How The App Maps To Azure

The web app uses the Azure SDK for Python:

- `DocumentIntelligenceClient(endpoint, credential)`
- `begin_analyze_document(model_id="prebuilt-invoice", body=file_stream)`

This means:

- the endpoint you enter in the UI is the Azure resource endpoint from the portal
- the API key you enter in the UI is the Document Intelligence key from the portal
- the uploaded file is sent to Azure for invoice analysis
- the response is parsed and displayed in the browser

## UI Features

The front end includes:

- animated hero section
- glassmorphism-style panels
- drag-and-drop invoice upload area
- support for multiple files
- live progress bar
- result cards with confidence bars
- summary metrics and validation indicators

## Extracted Output

For each uploaded invoice, the app displays:

- invoice number
- vendor name
- invoice date
- tax amount
- total payable amount
- field-level confidence
- completeness score
- processing duration

The app also calculates a simple efficiency score using:

- detected field completeness
- average field confidence

## Supported File Types

The UI and backend currently support:

- `.pdf`
- `.png`
- `.jpg`
- `.jpeg`
- `.tif`
- `.tiff`
- `.bmp`

## Project Structure

```text
pblproject1/
  app.py
  requirements.txt
  README.md
  templates/
    index.html
  static/
    style.css
    app.js
```

## Running The Project

1. Open a terminal in the repository root.
2. Install dependencies:

```bash
venv/bin/pip install -r pblproject1/requirements.txt
```

3. Start the Flask app:

```bash
venv/bin/python pblproject1/app.py
```

4. Open the URL shown in the terminal, usually:

```text
http://127.0.0.1:5000
```

## Using The App

1. Paste your **Azure Endpoint**.
2. Paste your **API Key**.
3. Upload one or more invoice files.
4. Click **Analyze Documents**.
5. Review the extracted values and validation summary.

## Validation Workflow

The app is designed for enterprise-style invoice review:

- upload multiple invoice formats
- compare extracted fields across documents
- detect missing or low-confidence values
- review results manually when the UI marks a document as needing attention

## Accuracy Notes

The extraction quality depends on:

- image clarity
- PDF quality
- font size and layout
- whether the invoice contains the expected field names

Best results usually come from:

- clean PDF invoices
- high-resolution scans
- invoices where vendor and total fields are clearly visible

## Azure Documentation References

- [Create a Document Intelligence resource](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/how-to-guides/create-document-intelligence-resource?view=doc-intel-4.0.0)
- [Invoice model documentation](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/invoice?view=doc-intel-3.1.0)
- [Use Document Intelligence client library or REST API](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/how-to-guides/use-sdk-rest-api?view=doc-intel-4.0.0)

## Notes For Submission

If you are presenting this as a project, describe it as:

> A web-based invoice intelligence solution built on Azure Document Intelligence that securely accepts Azure credentials in the UI, processes multiple invoice files, extracts key AP fields, and presents validation-ready output for enterprise finance workflows.

