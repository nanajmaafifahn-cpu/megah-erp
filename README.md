# PT Megah Abadi ERP

ERP prototype for **PT Megah Abadi**, a gold and silver jewelry company. Built for the ERP 2026 course (Group 4). It covers the SAP SD order-to-cash cycle plus production planning, inventory, finance and purchasing, with role-based access for each stakeholder.

**Live demo:** https://megah-erp.vercel.app

> All accounts and data are samples. Data is stored only in your browser; use **Reset sample data** in the footer to start over.

## Modules

| Module | Main screens |
|---|---|
| **Sales Order Management** | Dashboard, Inquiries, Quotations, Sales Orders, Approvals, Delivery Due List, Billing Due List, Invoices, Credit & Debit Memos, Customers, POS Cashier, Cashier Sessions, POS Transactions, Sales Analysis, Pricelist, Sales Rules, Organization Structure |
| **Production Planning** | Production Requests (MTO), Work Orders (SPK) |
| **Inventory** | Stock Report, Outbound Deliveries, Goods Issues, FG Serial Trace, FG Products, Raw Materials, Locations & Branches |
| **Finance** | Incoming Payments, Journal Entries, Trial Balance, AR Aging |
| **Purchasing** | Overview, Purchase Requests, Purchase Orders, Goods Receipts, Supplier Bills, Suppliers |

## Highlights

- **Order-to-cash flow**: Inquiry → Quotation → Sales Order → Delivery → Goods Issue → Invoice → Payment, with a document flow view for every document
- **Hybrid MTS + MTO**: stock items are sold by FG serial; custom or out-of-stock items go to Production Planning as MTO requests and work orders
- **Approval rules**: supervisor approval for large orders, high discounts and credit-limit blocks
- **FG serial tracking**: every finished good is traceable from its work order to the customer
- **Barcode / QR**: scan by typing, with a USB scanner, or by uploading a photo of the barcode; download a QR label for any serial
- **Documents**: attachments, OCR order scan, printable quotations and receipts, Excel export
- **Accounting**: automatic journal entries, trial balance and AR aging

## Roles

Each stakeholder signs in with their own account and sees only their menus:

| Role | Responsibilities |
|---|---|
| Sales | Inquiries, quotations, sales orders, deliveries from the due list, invoices and credit / debit memos, POS |
| Sales Supervisor | Approvals, pricing, sales rules |
| Production Planning (PPIC) | MTO requests, work orders |
| Inventory | Stock, picking, goods issue, serial trace |
| Finance | Incoming payments, journals, trial balance, AR aging |
| Purchasing | Requisitions, purchase orders, supplier bills |

## Tech stack

- HTML, CSS and vanilla JavaScript, with no framework and no build step
- Browser `localStorage` as the sample-data store
- Libraries loaded on demand from jsDelivr: Tesseract.js (OCR), ExcelJS (Excel export), ZXing (barcode reading), qrcode-generator (QR labels)
- Hosted on Vercel

## Project structure

```
megah-erp/
├── frontend/          The web app (HTML, CSS, JS, assets)
│   ├── css/
│   ├── js/
│   │   ├── core/      Data, business logic, routing
│   │   ├── features/  Attachments, OCR, barcode, print, Excel
│   │   ├── views/     Screens per module
│   │   └── app.js     Rendering, events, boot
│   └── assets/
├── docs/              Business process and code structure notes
├── package.json
└── vercel.json
```

See [docs/project-structure.md](docs/project-structure.md) for a file-by-file description and [docs/business-process.md](docs/business-process.md) for the business flow.

## Run locally

```bash
git clone https://github.com/nanajmaafifahn-cpu/megah-erp.git
cd megah-erp
npm start
```

Then open http://localhost:3000. You can also open `frontend/index.html` directly in a browser.

## Deployment

Vercel serves the `frontend/` folder as a static site (see `vercel.json`). Every push to `main` deploys automatically.
