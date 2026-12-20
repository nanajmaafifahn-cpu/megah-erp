# Project structure

The application is a static single-page app: plain HTML, CSS and JavaScript with no build step. All data is sample data kept in the browser's `localStorage`.

```
frontend/
├── index.html               Page markup (login, layout shell, modal, toast)
├── assets/                  Favicon and app icon
├── css/style.css            Base styles and the navy / gold / silver theme
└── js/                      Loaded in this order by index.html
    ├── core/
    │   ├── utils.js         DOM, formatting and date helpers
    │   ├── data.js          Roles, master data, seed and demo transactions
    │   ├── logic.js         Sales document checks, confirmation, delivery, billing
    │   ├── purchasing.js    PR → PO → goods receipt → supplier bill logic
    │   └── router.js        App state, menus per role, hash routing
    ├── features/
    │   └── documents.js     Attachments, OCR order scan, barcode/QR scan and labels, printing, Excel export
    ├── views/
    │   ├── sales.js         Dashboard, inquiries, quotations, sales orders, POS
    │   ├── logistics.js     Outbound deliveries, MTO production requests
    │   ├── finance.js       Billing, accounting, reports, configuration
    │   ├── purchasing.js    Purchasing screens
    │   ├── master-data.js   CRUD for customers, products, materials, locations…
    │   └── document-flow.js Document flow for any sales document
    └── app.js               Rendering, event handlers, login and boot
```

External libraries (Tesseract.js for OCR, ExcelJS, ZXing for barcodes, qrcode-generator) are loaded from jsDelivr only when a feature needs them.
