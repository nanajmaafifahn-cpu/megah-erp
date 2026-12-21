# Project structure

The application is a static single-page app: plain HTML, CSS and JavaScript with no build step. Data is kept in the browser's `localStorage`; the app starts with master data, opening stock and 30 completed sample orders (`seedCompleted` in `data.js`).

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
    │   ├── logistics.js     Outbound deliveries, stock replenishment (MTS)
    │   ├── finance.js       Billing, accounting, reports, configuration
    │   ├── purchasing.js    Purchasing screens
    │   ├── master-data.js   CRUD for customers, products, materials, locations…
    │   └── document-flow.js Document flow for any sales document
    └── app.js               Rendering, event handlers, login and boot
```

External libraries (Tesseract.js for OCR, ExcelJS, ZXing for barcodes, qrcode-generator) are loaded from jsDelivr only when a feature needs them.
