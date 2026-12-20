# Business process

The prototype follows the SAP SD order-to-cash cycle, extended with production, inventory, finance and purchasing.

## Order-to-cash

```
Inquiry → Quotation → Sales Order → (Supervisor approval) → Outbound Delivery
        → Picking (scan FG serial) → Post Goods Issue → Invoice → Payment
```

| Step | Role | What happens in the system |
|---|---|---|
| Inquiry / Quotation | Sales | Customer request and priced offer, valid 14 days |
| Sales Order | Sales | Availability, credit limit and pricing checks |
| Approval | Sales Supervisor | Needed when net value > Rp 50,000,000, discount > 5 %, or the customer's credit limit is exceeded |
| Outbound Delivery | Sales | Created from the Delivery Due List (SOM) and handed to Inventory |
| Picking | Inventory | Each FG serial is scanned (typed, barcode scanner, or uploaded barcode/QR image) and must match the delivery |
| Goods Issue | Inventory | Reduces warehouse stock, posts inventory value to cost of goods sold |
| Invoice | Sales | Billing Due List (SOM): invoice after goods issue, posted automatically to receivables, sales and output VAT |
| Payment | Finance | Incoming Payments: clears receivables and posts the cash / bank entry; AR aging and trial balance |

## Module boundaries

Sales Order Management covers everything from the inquiry to the invoice (as in SAP SD): it hands MTO requests to Production Planning, deliveries to Inventory and invoices to Finance. Inventory picks and posts the goods issue; Finance records payments and keeps the books.

## Production strategy: hybrid MTS + MTO

- **Make to Stock**: finished goods are produced ahead and kept as serialised stock. A sales order line picks an available serial, which is reserved on confirmation.
- **Make to Order**: custom designs, or items with no available stock, are marked MTO. On confirmation they become a *Production Request (MTO)* for Production Planning, which issues a *Work Order (SPK)*. Lead time is about 21 days and the weight is an estimate until production is done.
- The sales order's **Order type** is derived from its lines: `MTS (in stock)`, `MTO`, or `MTS + MTO`.

## Purchasing

```
Purchase Requisition → Purchase Order → Goods Receipt → Supplier Bill
```

Raw materials have a minimum stock level; Purchasing tracks what is on order per supplier.
