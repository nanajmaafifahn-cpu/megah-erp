/* PP – Production Planning: make-to-stock replenishment, production requests, SPK */
// FG is produced ahead for stock; Production Planning refills each product up to its minimum stock level
const availQty = it => D.serials.filter(s => s.item === it && s.status === 'Available').length;
const resQty = it => D.serials.filter(s => s.item === it && s.status === 'Reserved').length;
const openProd = it => D.prs.filter(p => p.item === it && ['Requested', 'In Production'].includes(p.state)).reduce((a, p) => a + p.qty, 0);
const minOf = it => +(item(it).min ?? 4);
const belowMin = it => availQty(it) < minOf(it);
const suggestQty = it => Math.max(1, minOf(it) * 2 - availQty(it) - openProd(it));
function createProdReq(it, qty, reason, at) {
  const p = {id: nextNo('pr', 'PP'), item: it, qty: Math.max(1, Math.round(+qty || 0)), reason, date: ds(at0(at)), need: ds(addDays(at0(at), 14)), state: 'Requested', spk: '', serials: []};
  D.prs.push(p); log(p.id, `Production request for stock: ${p.qty} × ${item(it).name} (${reason})`); return p;
}
// reorder point: available + already planned below the minimum creates a request
function reorderCheck(it, at) { if (availQty(it) + openProd(it) < minOf(it)) return createProdReq(it, suggestQty(it), 'Reorder point', at); }
function startProduction(p, at) {
  const d = at0(at); p.state = 'In Production'; p.spk = `SPK-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1, 2)}-${pad(D.spks.length + 1, 3)}`;
  D.spks.push({id: p.spk, item: p.item, qty: p.qty, status: 'In Progress', created: ds(d), pr: p.id});
  log(p.id, `SPK ${p.spk} issued for ${p.qty} pcs`);
}
function finishProduction(p) {
  const it = item(p.item), sp = D.spks.find(x => x.id === p.spk); if (sp) sp.status = 'Done';
  for (let k = 0; k < p.qty; k++) {
    let n = D.serials.length + 1, sid; do { sid = `${it.id.replace('FG-', '')}-${pad(n++)}`; } while (ser(sid));
    const w = +(it.bw * (0.95 + ((D.serials.length * 7) % 11) / 100)).toFixed(2);
    D.serials.push({id: sid, item: it.id, kadar: it.kadar, berat: w, spk: p.spk, loc: 'WFG', status: 'Available', ref: ''}); p.serials.push(sid);
  }
  p.state = 'Production Done'; log(p.id, `${p.qty} FG received from QC into the finished goods warehouse (${p.spk})`, p.serials);
}
