# Project structure

The application is a static single-page app: plain HTML, CSS and JavaScript with no build step. Data is kept in the browser's `localStorage`; the app starts with master data, opening stock and 30 completed sample orders (`seedCompleted` in `shared/seed.js`).

The code is split **per ERP module** so that each module owner works in their own folder. Everything is loaded as plain scripts in the order listed in `frontend/index.html`, so a module can call another module's functions directly.

```
frontend/
├── index.html                    Page shell; loads the scripts below in order
├── assets/                       Favicon and app icon
├── css/style.css                 Theme and layout
└── js/
    ├── shared/                   Used by every module
    │   ├── utils.js              DOM, formatting, dates, on-demand library loader
    │   ├── data.js               Roles, master data, data store, cross-module helpers
    │   ├── router.js             App state, module menus, role access, routing
    │   ├── master-data.js        CRUD for master data
    │   ├── document-flow.js      Document flow across all modules
    │   ├── seed.js               Starting data (procurement master data, completed orders)
    │   └── app.js                Rendering, event handlers, login, boot (loaded last)
    └── modules/
        ├── som/                  SOM – Sales Order Management
        │   ├── logic.js          Checks, confirmation, billing, credit / debit memos, POS
        │   ├── documents.js      Attachments, OCR order scan, printing, Excel export
        │   ├── views-sales.js    Dashboard, inquiries, quotations, sales orders, approvals, POS
        │   ├── views-fulfilment.js  Delivery due list, billing due list, invoices, memos
        │   └── views-config.js   Sales analysis, customers, pricelist, sales rules, organisation
        ├── mm/                   MM – Material Management (inventory + procurement)
        │   ├── logic.js          Outbound delivery, picking, goods issue, stock valuation
        │   ├── procurement.js    Goods receipt, supplier bills
        │   ├── barcode.js        Barcode / QR reading from images, QR labels
        │   ├── views-inventory.js   Deliveries, goods issues, stock report, serial trace, products, locations
        │   └── views-procurement.js Procurement overview, raw materials, PR, PO, goods receipts, supplier bills, suppliers
        ├── pp/                   PP – Production Planning
        │   ├── logic.js          Make-to-stock replenishment, production requests, SPK
        │   └── views.js          Stock replenishment, work orders
        └── fi/                   FI – Financial Accounting
            ├── logic.js          Journal posting, incoming payments, supplier payments
            └── views.js          Incoming payments, journal entries, trial balance, AR aging
```

`shared/app.js` still holds the click handlers for every module in one place. See [integration.md](integration.md) for how the modules exchange data.

External libraries (Tesseract.js for OCR, ExcelJS, ZXing for barcodes, qrcode-generator) are loaded from jsDelivr only when a feature needs them.
