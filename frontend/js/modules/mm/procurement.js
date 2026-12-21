/* MM – Procurement: suppliers, materials, purchase orders, goods receipt, supplier bills */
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
