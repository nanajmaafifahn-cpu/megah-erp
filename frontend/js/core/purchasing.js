/* ================= purchasing ================= */
const mat = id => D.materials.find(m => m.id === id) || {};
const sup = id => D.suppliers.find(s => s.id === id) || {};
const qtyU = (q, m) => `${(+q || 0).toLocaleString('en-US')} ${mat(m).unit || ''}`;
function receivePO(p, daysAgo = 0, silent) {
  const m = mat(p.mat), g = {id: nextNo('grn', 'GR'), date: ds(addDays(today(), -daysAgo)), po: p.id, sup: p.sup, mat: p.mat, qty: p.qty, by: silent ? 'Inventory' : role().name};
  D.grns.push(g); p.state = 'Received'; p.grn = g.id; m.stock += p.qty;
  log(p.id, `Goods received under ${g.id}; ${m.name} stock +${qtyU(p.qty, p.mat)}`);
  if (!silent) toast(`${g.id} recorded: ${m.name} +${qtyU(p.qty, p.mat)}`);
}
function billPO(p, daysAgo = 0, silent) {
  const d0 = addDays(today(), -daysAgo), b = {id: nextNo('bill', 'BILL'), date: ds(d0), due: ds(addDays(d0, sup(p.sup).termin || 0)), po: p.id, sup: p.sup, total: p.total, state: 'Unpaid', paid: ''};
  D.bills.push(b); p.bill = b.id; p.state = 'Billed';
  log(p.id, `Supplier bill ${b.id} recorded (${rp(b.total)})`);
  if (!silent) toast(`${b.id} recorded; accounts payable +${rp(b.total)}`);
}
function payBill(b, daysAgo = 0, silent) {
  b.state = 'Paid'; b.paid = ds(addDays(today(), -daysAgo));
  const p = D.porders.find(x => x.id === b.po); if (p) { p.state = 'Closed'; log(p.id, `Bill ${b.id} paid; PO closed`); }
  if (!silent) toast(`${b.id} paid; ${p ? p.id + ' closed' : ''}`);
}
function seedPurchasing() {
  D.suppliers = [
    {id: 'S001', name: 'PT Logam Mulia Nusantara', cat: 'Gold', phone: '021-5550-1200', termin: 30},
    {id: 'S002', name: 'CV Perak Kotagede Jaya', cat: 'Silver', phone: '0274-555-871', termin: 14},
    {id: 'S003', name: 'UD Paduan Logam Surabaya', cat: 'Alloy', phone: '031-555-4410', termin: 14},
    {id: 'S004', name: 'PT Sinar Batu Permata', cat: 'Gemstones', phone: '021-5550-7788', termin: 30}];
  D.materials = [
    {id: 'RM-AU24', name: 'Gold granules 24K', unit: 'g', stock: 850, min: 1000, price: 1380000, sup: 'S001'},
    {id: 'RM-AG999', name: 'Fine silver 999', unit: 'g', stock: 1200, min: 2000, price: 16500, sup: 'S002'},
    {id: 'RM-ALY', name: 'Gold alloy (Cu/Ag)', unit: 'g', stock: 120, min: 400, price: 2500, sup: 'S003'},
    {id: 'RM-CZ', name: 'Cubic zirconia stones', unit: 'pcs', stock: 180, min: 200, price: 12000, sup: 'S004'}];
  D.preqs = []; D.porders = []; D.grns = []; D.bills = [];
  const mkPR = (m, qty, days, need, note) => { const r = {id: nextNo('preq', 'PR'), date: ds(addDays(today(), -days)), mat: m, qty, need: ds(addDays(today(), need)), note, by: 'Production Planning', state: 'Requested', po: ''}; D.preqs.push(r); return r; };
  const mkPO = (r, s, m, qty, price, days) => { const p = {id: nextNo('po', 'PO'), date: ds(addDays(today(), -days)), sup: s, mat: m, qty, price, total: qty * price, pr: r ? r.id : '', state: 'Ordered', grn: '', bill: ''}; D.porders.push(p); if (r) { r.state = 'Ordered'; r.po = p.id; } return p; };
  const p1 = mkPO(mkPR('RM-AG999', 3000, 20, -10, 'Silver bracelet production batch'), 'S002', 'RM-AG999', 3000, 16500, 19);
  receivePO(p1, 15, true); billPO(p1, 15, true); payBill(D.bills[0], 4, true);
  const p2 = mkPO(mkPR('RM-ALY', 500, 9, -2, 'Alloy for 18K and 17K items'), 'S003', 'RM-ALY', 500, 2500, 8);
  receivePO(p2, 4, true); billPO(p2, 4, true);
  mkPO(mkPR('RM-AU24', 500, 3, 10, 'Gold below minimum stock'), 'S001', 'RM-AU24', 500, 1380000, 2);
  mkPR('RM-CZ', 300, 1, 14, 'Stones for stud earrings');
}
