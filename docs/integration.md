# Module integration

All modules share one data store (`D` in `shared/data.js`). Each module creates its own documents and hands them to the next module through the functions below. A module owner who replaces or extends a module keeps these functions and data fields so the others keep working.

## SOM → MM (delivery and stock)

| SOM does | MM function / data | Result in MM |
|---|---|---|
| Confirms a sales order (`confirmSO`) | FG serial `status: 'Reserved'`, `ref: <SO no.>` | Stock is reserved for the order |
| Creates a delivery from the Delivery Due List | `createDelivery({type, cust, shipPt, refs})` → `D.dos` | Outbound delivery `Ready to Pick` |
| — | `pickScan(do, serial)` | Picking: serial must match the delivery |
| — | `postGI(do, at)` → `D.gis` | Serial `Sold`, stock reduced, delivery `Goods Issued` |
| Sells at the POS (`posCheckout`) | Goods issue straight from the display stock | Serial `Sold` |

SOM reads stock availability from `D.serials` (`status: 'Available'`, location in `SALE_LOCS`).

## SOM → PP (make to stock)

| Trigger | PP function | Result |
|---|---|---|
| Sales order confirmed or POS sale | `reorderCheck(item)` | If available + planned < minimum, a production request (`D.prs`) is created |
| PPIC issues the SPK | `startProduction(request)` → `D.spks` | Request `In Production` |
| PPIC completes it | `finishProduction(request)` | New FG serials in the finished goods warehouse (`WFG`), `Available` |

## SOM → FI (billing and receivables)

| SOM does | FI function / data | Result in FI |
|---|---|---|
| Creates the invoice after goods issue (`createInvoice`) | `post()` → `D.journals` | Dr receivables / Cr sales, output VAT |
| — | `payInvoice(inv, amount, method)` | Payment `D.payments`, Dr cash / bank, Cr receivables |
| Checks the credit limit on a new order | `arOpen(customer)` | Open receivables from FI |

## MM → FI

| MM does | FI result |
|---|---|
| Goods issue (`postGI`) | Dr cost of goods sold / Cr finished goods inventory |
| Supplier bill (`billPO`) | Listed under Supplier Bills; paid with `payBill` |

## Main data objects

| Store | Owner | Key fields |
|---|---|---|
| `D.sos` | SOM | `id, kind (INQ/QUO/SO), cust, lines[{item, serial, berat, disc, do, inv}], state` |
| `D.dos` | MM | `id, sos[], lines[{serial, item, so, li, ok}], state, gi, inv` |
| `D.gis` | MM | `id, do / pos, lines[{serial, item, cost}], value` |
| `D.serials` | MM | `id, item, kadar, berat, spk, loc, status (Available/Reserved/Sold), ref` |
| `D.materials`, `D.porders`, `D.grns`, `D.bills` | MM (procurement) | raw materials, purchase orders, receipts, supplier bills |
| `D.prs`, `D.spks` | PP | production requests and work orders |
| `D.invoices`, `D.payments`, `D.journals` | SOM / FI | billing documents, payments, accounting entries |
