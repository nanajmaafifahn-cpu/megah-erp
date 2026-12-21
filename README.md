# PT Megah Abadi ERP

ERP prototype for **PT Megah Abadi**, a gold and silver jewelry company. Built for the ERP 2026 course (Group 4). It covers the SAP SD order-to-cash cycle plus production planning, inventory, finance and purchasing, with role-based access for each stakeholder.

**Live demo:** https://megah-erp.vercel.app

> The app starts with master data (customers, products, locations, suppliers), opening FG stock and **30 completed sample orders**, each taken through every step: inquiry, quotation, sales order, approval where needed, delivery, picking, goods issue, invoice, payment, plus the make-to-stock production that refilled the stock. Data is stored only in your browser; use **Reset data** in the footer to return to this starting point.

## Modules

The code is organised per ERP module in one repository: `frontend/js/modules/som`, `mm`, `pp` and `fi`, plus `shared` for what every module uses.

| Module | Main screens |
|---|---|
| **SOM – Sales Order Management** | Dashboard, Inquiries, Quotations, Sales Orders, Approvals, Delivery Due List, Billing Due List, Invoices, Credit & Debit Memos, Customers, POS Cashier, Cashier Sessions, POS Transactions, Sales Analysis, Pricelist, Sales Rules, Organization Structure |
| **MM – Material Management** | *Inventory:* Stock Report, Outbound Deliveries, Goods Issues, FG Serial Trace, FG Products, Locations & Branches · *Procurement:* Procurement Overview, Raw Materials, Purchase Requests, Purchase Orders, Goods Receipts, Supplier Bills, Suppliers |
| **PP – Production Planning** | Stock Replenishment (MTS), Work Orders (SPK) |
| **FI – Financial Accounting** | Incoming Payments, Journal Entries, Trial Balance, AR Aging |

See [docs/integration.md](docs/integration.md) for how the modules hand documents to each other.

## Highlights

- **Order-to-cash flow**: Inquiry → Quotation → Sales Order → Delivery → Goods Issue → Invoice → Payment, with a document flow view for every document
- **Make to stock (MTS)**: finished goods are produced ahead and sold from stock by FG serial; when stock falls below a product's minimum, a production request goes to Production Planning automatically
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
| Production Planning (PPIC) | Stock replenishment, production requests, work orders |
| Inventory (MM) | Stock, picking, goods issue, serial trace, goods receipt |
| Finance (FI) | Incoming payments, journals, trial balance, AR aging |
| Purchasing (MM) | Requisitions, purchase orders, supplier bills |

## Tech stack

- HTML, CSS and vanilla JavaScript, with no framework and no build step
- Browser `localStorage` as the sample-data store
- Libraries loaded on demand from jsDelivr: Tesseract.js (OCR), ExcelJS (Excel export), ZXing (barcode reading), qrcode-generator (QR labels)
- Hosted on Vercel

## Project structure

```
megah-erp/
├── frontend/
│   ├── index.html
│   ├── css/
│   ├── assets/
│   └── js/
│       ├── shared/        Data store, routing, master data, document flow, boot
│       └── modules/
│           ├── som/       Sales Order Management
│           ├── mm/        Material Management (inventory + procurement)
│           ├── pp/        Production Planning
│           └── fi/        Financial Accounting
├── docs/                  Business process, project structure, module integration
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
