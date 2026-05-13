

# Invoice Intelligence Studio

A modern web application for enterprise invoice processing using **Azure AI Document Intelligence**.

The project allows users to enter their Azure **Endpoint** and **API Key** directly in the web UI, upload multiple invoice files, and extract key financial fields such as:

- Invoice Number
- Vendor Name
- Invoice Date
- Tax Amount
- Total Payable Amount

The application is designed for financial operations teams, document processing workflows, and enterprise-level invoice validation.



## Features

- Azure Document Intelligence integration
- User enters Azure Endpoint and API Key in the UI
- Multi-file invoice upload
- Supports PDF and image-based invoices
- Extracts important invoice fields automatically
- Confidence score and completeness metrics
- Validation summary for each uploaded document
- Attractive animated UI with responsive design
- Enterprise-style dashboard for invoice review



## Azure Service Used

This project uses **Azure AI Document Intelligence** with the **prebuilt-invoice** model.

The application communicates with the Azure resource created in the Azure Portal by using:

- **Endpoint**
- **API Key**
- **prebuilt-invoice model**

### Extracted Fields

- `InvoiceId`
- `VendorName`
- `InvoiceDate`
- `TotalTax`
- `InvoiceTotal`


## Azure Portal Setup

To use this project, you must first create and configure the Document Intelligence resource in the Azure Portal.

### Steps

1. Open the **Azure Portal**
2. Click **Create a resource**
3. Search for **Document Intelligence**
4. Create the resource
5. Choose:
   - Subscription
   - Resource group
   - Region
   - Pricing tier
6. After deployment, open the resource
7. Go to **Keys and Endpoint**
8. Copy:
   - the **Endpoint**
   - one of the **Keys**
9. Paste them into the web application UI

The values entered in the UI must match the Azure Portal resource details.


## How It Works

1. The user opens the web application
2. The user enters the Azure Endpoint and API Key
3. The user uploads one or more invoice files
4. The app sends the files to Azure Document Intelligence
5. Azure analyzes the invoice using the `prebuilt-invoice` model
6. The extracted data is displayed in the browser
7. The user reviews the results for accuracy and completeness



## Tech Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python Flask
- **Cloud AI Service:** Azure AI Document Intelligence
- **UI Design:** Responsive animated interface with modern styling

---

## Project Structure

```text
pblproject1/
├── app.py
├── requirements.txt
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── app.js
```

---

## Supported File Types

- PDF
- JPG
- JPEG
- PNG
- TIFF
- BMP



## Usage

1. Open the web app
2. Enter your Azure **Endpoint**
3. Enter your Azure **API Key**
4. Upload multiple invoice files
5. Click **Analyze Documents**
6. Review extracted invoice details and validation results



## Output

For each invoice, the app displays:

- Invoice Number
- Vendor Name
- Invoice Date
- Tax Amount
- Total Payable Amount
- Confidence score
- Completeness score
- Processing time

The dashboard also provides summary metrics for multiple uploaded invoices.



## Validation and Accuracy

The app is built to help evaluate invoice extraction accuracy for enterprise financial operations.

Accuracy depends on:

- invoice scan quality
- PDF clarity
- layout consistency
- visibility of printed fields
- correct Azure endpoint and key configuration

Best results are usually obtained with:

- high-quality PDF invoices
- clean scanned images
- invoices with structured layouts
- documents where invoice fields are clearly visible



## Azure Portal Representation

This project represents a real-world Azure AI workflow where:

- the AI service is provisioned in the Azure Portal
- keys and endpoint are secured in the portal
- the front end accepts those values from the user
- invoice files are sent to Azure for cloud-based analysis
- results are returned for enterprise review

This makes the solution suitable for:

- finance departments
- accounts payable automation
- document intelligence workflows
- invoice extraction and validation systems



## Future Improvements

- CSV/Excel export of extracted results
- Invoice preview panel
- Store analyzed invoices in a database
- Authentication for secure enterprise access
- Dashboard charts and analytics
- OCR-based document history
- Deployment to Azure App Service




