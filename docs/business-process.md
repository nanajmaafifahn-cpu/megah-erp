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
| Sales Order | Sales | Availability (FG serial in stock), credit limit and pricing checks |
| Approval | Sales Supervisor | Needed when net value > Rp 50,000,000, discount > 5 %, or the customer's credit limit is exceeded |
| Outbound Delivery | Sales | Created from the Delivery Due List (SOM) and handed to Inventory |
| Picking | Inventory | Each FG serial is scanned (typed, barcode scanner, or uploaded barcode/QR image) and must match the delivery |
| Goods Issue | Inventory | Reduces warehouse stock, posts inventory value to cost of goods sold |
| Invoice | Sales | Billing Due List (SOM): invoice after goods issue, posted automatically to receivables, sales and output VAT |
| Payment | Finance | Incoming Payments: clears receivables and posts the cash / bank entry; AR aging and trial balance |

## Module boundaries

Modules: **SOM** (Sales Order Management), **MM** (Material Management: inventory and procurement), **PP** (Production Planning) and **FI** (Financial Accounting).

Sales Order Management covers everything from the inquiry to the invoice (as in SAP SD): it triggers stock replenishment requests for Production Planning when stock runs low, hands deliveries to MM and invoices to FI. MM picks and posts the goods issue; FI records payments and keeps the books.

## Production strategy: make to stock (MTS)

- Finished goods are produced ahead and kept as serialised stock. Sales orders and POS sales can only sell FG serials that are in stock; an out-of-stock product cannot be added to an order.
- Each product has a **minimum stock** (FG Products master). When available stock plus planned production falls below it, a **production request** is created automatically (after a sales order is confirmed or a POS sale), or manually by PPIC.
- PPIC issues a **Work Order (SPK)** for the request, then completes it: the new FG serials are received into the finished goods warehouse and become available for sale.
- The sales order's **Order type** is always `MTS (make to stock)`.

## Purchasing

```
Purchase Requisition → Purchase Order → Goods Receipt → Supplier Bill
```

Raw materials have a minimum stock level; Purchasing tracks what is on order per supplier.
