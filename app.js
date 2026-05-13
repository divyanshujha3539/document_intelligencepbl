const els = {
  endpoint: document.getElementById("endpoint"),
  apiKey: document.getElementById("apiKey"),
  files: document.getElementById("files"),
  dropZone: document.getElementById("dropZone"),
  fileList: document.getElementById("fileList"),
  analyzeBtn: document.getElementById("analyzeBtn"),
  clearBtn: document.getElementById("clearBtn"),
  progressWrap: document.getElementById("progressWrap"),
  progressBar: document.getElementById("progressBar"),
  progressText: document.getElementById("progressText"),
  progressPct: document.getElementById("progressPct"),
  message: document.getElementById("message"),
  summaryGrid: document.getElementById("summaryGrid"),
  resultGrid: document.getElementById("resultGrid"),
  docCount: document.getElementById("docCount"),
  avgConfidence: document.getElementById("avgConfidence"),
  avgTime: document.getElementById("avgTime"),
};

let selectedFiles = [];

function showMessage(text, type = "success") {
  els.message.textContent = text;
  els.message.className = `message ${type}`;
  els.message.classList.remove("hidden");
}

function hideMessage() {
  els.message.className = "message hidden";
  els.message.textContent = "";
}

function renderFileList() {
  els.fileList.innerHTML = "";

  if (!selectedFiles.length) {
    els.fileList.innerHTML = `
      <div class="file-item">
        <div>
          <strong>No files selected</strong>
          <small>Add one or more invoices to start analysis.</small>
        </div>
        <span class="file-chip">Ready</span>
      </div>
    `;
    return;
  }

  selectedFiles.forEach((file) => {
    const item = document.createElement("div");
    item.className = "file-item";
    item.innerHTML = `
      <div>
        <strong>${file.name}</strong>
        <small>${(file.size / 1024).toFixed(1)} KB</small>
      </div>
      <span class="file-chip">${file.type || "document"}</span>
    `;
    els.fileList.appendChild(item);
  });
}

function updateProgress(value, label) {
  els.progressWrap.classList.remove("hidden");
  els.progressBar.style.width = `${value}%`;
  els.progressPct.textContent = `${value}%`;
  if (label) {
    els.progressText.textContent = label;
  }
}

function resetResults() {
  els.summaryGrid.innerHTML = "";
  els.resultGrid.innerHTML = "";
  els.docCount.textContent = "0";
  els.avgConfidence.textContent = "0%";
  els.avgTime.textContent = "0ms";
}

function metricCard(label, value) {
  return `
    <div class="metric-card">
      <label>${label}</label>
      <strong>${value}</strong>
    </div>
  `;
}

function renderSummary(summary) {
  els.summaryGrid.innerHTML = [
    metricCard("Documents Processed", summary.documents),
    metricCard("Avg. Completeness", `${Math.round(summary.average_completeness * 100)}%`),
    metricCard("Avg. Confidence", `${Math.round(summary.average_confidence * 100)}%`),
    metricCard("Avg. Efficiency", `${summary.average_efficiency_score}%`),
  ].join("");

  els.docCount.textContent = summary.documents;
  els.avgConfidence.textContent = `${Math.round(summary.average_confidence * 100)}%`;
  els.avgTime.textContent = `${Math.round(summary.average_duration_ms)}ms`;
}

function confidenceBar(value) {
  return `
    <div class="confidence-bar">
      <span style="width:${Math.max(0, Math.min(100, value * 100))}%"></span>
    </div>
  `;
}

function renderResultCard(result) {
  const hasIssue = result.completeness < 1 || result.confidence < 0.7;
  const status = hasIssue ? "Needs Review" : "Verified";
  const pill = hasIssue ? "status-review" : "status-good";

  const rows = Object.entries(result.required_fields)
    .map(([name, meta]) => {
      const value = meta.value ?? "Not detected";
      const conf = meta.confidence ?? 0;
      return `
        <div class="field-row-result">
          <div>
            <div class="name">${name}</div>
            ${confidenceBar(conf)}
          </div>
          <div class="value">${value}</div>
        </div>
      `;
    })
    .join("");

  return `
    <article class="result-card reveal">
      <div class="result-top">
        <div>
          <h3>${result.filename}</h3>
          <div class="muted">${result.duration_ms} ms processing time</div>
        </div>
        <span class="status-pill ${pill}">${status}</span>
      </div>

      <div class="field-grid">${rows}</div>

      <div class="fineprint">
        Completeness: ${(result.completeness * 100).toFixed(0)}% | Confidence: ${(result.confidence * 100).toFixed(0)}% | Efficiency: ${result.efficiency_score}%
      </div>

      ${
        result.warning
          ? `<div class="message error" style="margin-top:14px;">${result.warning}</div>`
          : ""
      }
    </article>
  `;
}

function renderResults(results) {
  els.resultGrid.innerHTML = results.map(renderResultCard).join("");
}

function setBusy(busy) {
  els.analyzeBtn.disabled = busy;
  els.analyzeBtn.querySelector("span").textContent = busy ? "Analyzing..." : "Analyze Documents";
  if (busy) {
    updateProgress(10, "Uploading invoices...");
  } else {
    els.progressWrap.classList.add("hidden");
  }
}

function addFiles(fileList) {
  const incoming = Array.from(fileList);
  selectedFiles = [...selectedFiles, ...incoming].filter(
    (file, index, arr) => index === arr.findIndex((x) => x.name === file.name && x.size === file.size)
  );
  renderFileList();
}

els.files.addEventListener("change", (e) => {
  addFiles(e.target.files);
  els.files.value = "";
});

["dragenter", "dragover"].forEach((eventName) => {
  els.dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.stopPropagation();
    els.dropZone.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  els.dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.stopPropagation();
    els.dropZone.classList.remove("dragover");
  });
});

els.dropZone.addEventListener("drop", (event) => {
  if (event.dataTransfer.files.length) {
    addFiles(event.dataTransfer.files);
  }
});

els.dropZone.addEventListener("click", () => els.files.click());

els.clearBtn.addEventListener("click", () => {
  selectedFiles = [];
  els.files.value = "";
  hideMessage();
  resetResults();
  renderFileList();
  updateProgress(0, "Processing...");
});

els.analyzeBtn.addEventListener("click", async () => {
  hideMessage();
  if (!els.endpoint.value.trim() || !els.apiKey.value.trim()) {
    showMessage("Please enter your Azure endpoint and API key.", "error");
    return;
  }
  if (!selectedFiles.length) {
    showMessage("Please upload at least one invoice file.", "error");
    return;
  }

  const form = new FormData();
  form.append("endpoint", els.endpoint.value.trim());
  form.append("api_key", els.apiKey.value.trim());
  selectedFiles.forEach((file) => form.append("files", file));

  setBusy(true);

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      body: form,
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || "Analysis failed.");
    }

    updateProgress(55, "Extracting invoice fields...");
    const data = await response.json();
    updateProgress(100, "Analysis complete.");
    renderSummary(data.summary);
    renderResults(data.results);
    showMessage("Invoices analyzed successfully.", "success");
    setTimeout(() => els.progressWrap.classList.add("hidden"), 700);
  } catch (error) {
    showMessage(error.message, "error");
    els.progressWrap.classList.add("hidden");
  } finally {
    setBusy(false);
  }
});

renderFileList();
