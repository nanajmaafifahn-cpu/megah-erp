/* ----- Billing & accounting ----- */
const INVK = {INV: 'Invoice', DM: 'Debit memo'};
V.billing = () => {
  const rows = D.dos.filter(d => d.type === 'Standard' && d.state === 'Goods Issued' && !d.inv), canF = sells();
  return CP('Billing Due List') + `<p class="small mut" style="margin-top:-6px">Deliveries with goods issue posted that are not billed yet. Bill them one by one, combine several deliveries into a collective invoice per customer (deliveries of different customers are split into separate invoices), or run billing for the whole list as a background job.</p>
  <div class="card"><div class="scroll"><table><thead><tr><th></th><th>Delivery</th><th>Sales order(s)</th><th>Customer</th><th>Goods issue</th><th class="r">Items</th><th class="r">Net value</th><th class="r">Incl. PPN</th></tr></thead><tbody>
  ${rows.map(d => { const n = doNet(d), g = D.gis.find(x => x.id === d.gi); return `<tr><td><input type="checkbox" class="bsel" value="${esc(d.id)}" ${canF ? 'checked' : 'disabled'} aria-label="Select delivery"></td><td><a href="#" data-open="do" data-id="${esc(d.id)}"><b>${esc(d.id)}</b></a></td><td>${esc(d.sos.join(', '))}</td><td>${esc(cust(d.cust).name)}</td><td>${g ? esc(g.id) + ' · ' + fmtD(g.date) : '–'}</td><td class="r">${d.lines.length}</td><td class="r">${rp(n)}</td><td class="r">${rp(n + taxOf(n))}</td></tr>`; }).join('') || '<tr><td colspan="8" class="mut">Nothing to bill: every delivery with goods issue has a billing document.</td></tr>'}</tbody></table></div>
  ${rows.length ? `<div class="acts" style="margin-top:10px"><button class="btn g" data-act="bill-sel" data-coll="1" ${canF ? '' : 'disabled'}>Collective invoice (selected)</button><button class="btn" data-act="bill-sel" ${canF ? '' : 'disabled'}>One invoice per delivery (selected)</button><button class="btn" data-act="bill-all" ${canF ? '' : 'disabled'}>Run billing for all (background)</button></div>` : ''}
  ${canF ? '' : '<div class="alert w">Billing documents are created by Sales (Sales Order Management) and handed to Finance, which records the payments.</div>'}</div>`;
};
V.invoices = () => { const rows = flt([...D.invoices].reverse(), i => i.id + (i.sos || []).join(' ') + (i.so || '') + (i.pos || '') + (i.dos || []).join(' ') + cust(i.cust).name + i.state + (i.ref || ''));
  return CP('Invoices', SR('Search invoice, SO, DO, POS, customer…') + (can('billing') ? '<button class="btn p" data-go="billing">Billing due list</button>' : '')) + `<div class="card"><div class="scroll"><table><thead><tr><th>Number</th><th>Type</th><th>Reference</th><th>Customer</th><th>Date</th><th>Due date</th><th class="r">Net</th><th class="r">PPN</th><th class="r">Total</th><th class="r">Balance</th><th>Status</th></tr></thead><tbody>
  ${rows.map(i => `<tr class="click" data-open="inv" data-id="${esc(i.id)}"><td><b>${esc(i.id)}</b></td><td class="small">${INVK[i.kind || 'INV']}</td><td class="small">${esc(i.ref || (i.dos || []).join(', ') || i.so || i.pos)}</td><td>${esc(cust(i.cust).name)}</td><td>${fmtD(i.date)}</td><td>${fmtD(i.due)}</td><td class="r">${rp(i.net ?? i.total)}</td><td class="r">${rp(i.tax || 0)}</td><td class="r">${rp(i.total)}</td><td class="r">${live(i) ? rp(bal(i)) : '–'}</td><td>${tagState(i.state)}</td></tr>`).join('') || '<tr><td colspan="11" class="mut">No invoices yet.</td></tr>'}</tbody></table></div></div>`; };
V.inv = () => {
  const i = D.invoices.find(x => x.id === state.id); if (!i) return CP('Invoice not found', '', [['Invoices', 'invoices']]);
  const pays = D.payments.filter(p => p.inv === i.id), canF = state.role === 'fin', canS = sells(), cms = D.memos.filter(m => m.inv === i.id), dms = D.invoices.filter(x => x.ref === i.id);
  const ok = live(i), K = INVK[i.kind || 'INV'];
  let acts = '';
  if (ok && bal(i) > 1) acts += `<button class="btn g" data-act="inv-pay" ${canF ? '' : 'disabled title="Finance only"'}>Record payment</button>`;
  if (ok && i.kind !== 'DM' && i.lines.some(l => !l.cm)) acts += `<button class="btn" data-act="inv-cm" ${canS ? '' : 'disabled title="Sales only"'}>Credit memo</button>`;
  if (ok && i.kind !== 'DM') acts += `<button class="btn" data-act="inv-dm" ${canS ? '' : 'disabled title="Sales only"'}>Debit memo</button>`;
  if (ok && !i.paid && !i.credit && !i.pos) acts += `<button class="btn d" data-act="inv-cancel" ${canS ? '' : 'disabled title="Sales only"'}>Cancel invoice</button>`;
  acts += `<button class="btn" data-act="inv-print">Print / PDF</button><button class="btn" data-act="flow" data-id="${esc(i.id)}">Document flow</button>`;
  const steps = ok ? ['Unpaid', 'Partial', 'Paid'] : ['Cancelled'];
  return CP(esc(i.id), '', [['Invoices', 'invoices']]) + `<div class="bar2"><div class="acts">${acts}</div><div class="status">${steps.map(s => `<span class="${s === i.state ? 'on' : ''}">${s}</span>`).join('')}</div></div>
  ${ok ? `<div class="alert w">Invoices, credit / debit memos and cancellations are handled by Sales (Sales Order Management); payments are recorded by Finance (AR).${canF || canS ? '' : ' Sign in with one of those roles to try it.'}</div>` : ''}
  ${!ok ? `<div class="alert b">Cancelled on ${fmtD(i.cancelled)} by ${esc(i.cancelDoc)}. The accounting document was reversed and the deliveries are back in the billing due list.</div>` : ''}
  ${ok && bal(i) < -1 ? `<div class="alert w">Customer credit of ${rp(-bal(i))} after the credit memo: refund it or offset it against the next invoice.</div>` : ''}
  <div class="card"><div class="mut small">${K} · company code ${esc(D.org.cc.id)}</div><div class="docno">${esc(i.id)}</div><div class="fields"><div class="f"><label>Bill-to party</label>${esc(cust(i.cust).name)}</div>
  <div class="f"><label>Reference</label>${i.ref ? `<a href="#" data-open="inv" data-id="${esc(i.ref)}">${esc(i.ref)}</a>` : (i.dos || []).length ? i.dos.map(x => `<a href="#" data-open="do" data-id="${esc(x)}">${esc(x)}</a>`).join(', ') : esc(i.pos || '–')}</div>
  <div class="f"><label>Sales order(s)</label>${(i.sos || []).length ? i.sos.map(x => `<a href="#" data-open="so" data-id="${esc(x)}">${esc(x)}</a>`).join(', ') : '–'}</div>
  <div class="f"><label>Billing date</label>${fmtD(i.date)}</div><div class="f"><label>Due date</label>${fmtD(i.due)}</div>
  <div class="f"><label>Accounting document</label>${esc(D.journals.filter(j => j.ref === i.id).map(j => j.id).join(', ') || '–')}</div></div>
  <div class="scroll"><table><thead><tr><th>Item</th><th>Description</th><th>Serial</th><th class="r">Net value</th><th></th></tr></thead><tbody>${i.lines.map((l, k) => `<tr><td>${(k + 1) * 10}</td><td>${esc(l.desc || item(l.item).name)}</td><td>${l.serial ? `<a href="#" data-trace="${esc(l.serial)}">${esc(l.serial)}</a>` : '–'}</td><td class="r">${rp(l.sub)}</td><td class="small">${l.cm ? 'Credited ' + esc(l.cm) : ''}</td></tr>`).join('')}</tbody></table></div>
  <div class="tot">${i.disc ? `<div><span class="mut">Gross value</span><span>${rp(i.base)}</span></div><div><span class="mut">Discount</span><span>– ${rp(i.disc)}</span></div>` : ''}<div><span class="mut">Net value (DPP)</span><span>${rp(i.net ?? i.total)}</span></div><div><span class="mut">PPN ${esc(D.rules.ppn)}%</span><span>${rp(i.tax || 0)}</span></div><div class="big"><span>Total</span><span>${rp(i.total)}</span></div><div><span class="mut">Paid</span><span>${rp(i.paid)}</span></div>${i.credit ? `<div><span class="mut">Credit memos</span><span>– ${rp(i.credit)}</span></div>` : ''}<div><span class="mut">Remaining balance</span><span><b>${ok ? rp(bal(i)) : '–'}</b></span></div></div>
  ${pays.length ? `<h3 style="margin:14px 0 6px;font-size:16px">Payments</h3><table><tbody>${pays.map(p => `<tr><td>${esc(p.id)}</td><td>${fmtD(p.date)}</td><td>${esc(p.method)}</td><td class="r">${rp(p.amt)}</td></tr>`).join('')}</tbody></table>` : ''}
  ${cms.length || dms.length ? `<h3 style="margin:14px 0 6px;font-size:16px">Credit & debit memos</h3><table><tbody>${cms.map(m => `<tr><td>${esc(m.id)}</td><td>Credit memo</td><td>${fmtD(m.date)}</td><td class="small">${esc(m.reason)}${m.restock ? ' · goods returned to stock' : ''}</td><td class="r">– ${rp(m.total)}</td></tr>`).join('')}${dms.map(m => `<tr><td><a href="#" data-open="inv" data-id="${esc(m.id)}">${esc(m.id)}</a></td><td>Debit memo</td><td>${fmtD(m.date)}</td><td class="small">${esc(m.lines[0].desc)}</td><td class="r">${rp(m.total)}</td></tr>`).join('')}</tbody></table>` : ''}</div>`;
};
// Finance: incoming payments against the invoices handed over by Sales
V.payments = () => {
  const open = D.invoices.filter(i => live(i) && bal(i) > 1).sort((a, b) => a.due < b.due ? -1 : 1);
  const pays = flt([...D.payments].reverse(), p => p.id + p.inv + cust((D.invoices.find(i => i.id === p.inv) || {}).cust).name + p.method);
  const t = ds(today());
  return CP('Incoming Payments', SR('Search payment, invoice, customer…')) + `<p class="small mut" style="margin-top:-6px">Invoices come from Sales (Sales Order Management). Finance records the customer payments here; each payment clears receivables and posts a cash / bank journal entry.</p>
  <div class="card" style="margin-bottom:14px"><h3 style="font-size:16px;margin-bottom:8px">Open invoices (${open.length})</h3><div class="scroll"><table><thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Due date</th><th class="r">Total</th><th class="r">Balance</th><th>Status</th></tr></thead><tbody>
  ${open.map(i => `<tr class="click" data-open="inv" data-id="${esc(i.id)}"><td><b>${esc(i.id)}</b></td><td>${esc(cust(i.cust).name)}</td><td>${fmtD(i.date)}</td><td>${fmtD(i.due)}${i.due < t ? ' <span class="tag b">Overdue</span>' : ''}</td><td class="r">${rp(i.total)}</td><td class="r"><b>${rp(bal(i))}</b></td><td>${tagState(i.state)}</td></tr>`).join('') || '<tr><td colspan="7" class="mut">No open invoices.</td></tr>'}</tbody></table></div>
  <p class="small mut" style="margin:8px 0 0">Open an invoice and choose <b>Record payment</b>.</p></div>
  <div class="card"><h3 style="font-size:16px;margin-bottom:8px">Payment history</h3><div class="scroll"><table><thead><tr><th>Payment</th><th>Invoice</th><th>Customer</th><th>Date</th><th>Method</th><th class="r">Amount</th></tr></thead><tbody>
  ${pays.map(p => `<tr class="click" data-open="inv" data-id="${esc(p.inv)}"><td><b>${esc(p.id)}</b></td><td>${esc(p.inv)}</td><td>${esc(cust((D.invoices.find(i => i.id === p.inv) || {}).cust).name)}</td><td>${fmtD(p.date)}</td><td>${esc(p.method)}</td><td class="r">${rp(p.amt)}</td></tr>`).join('') || '<tr><td colspan="6" class="mut">No payments yet.</td></tr>'}</tbody></table></div></div>`;
};
V.memos = () => {
  const rows = flt([...D.memos.map(m => ({...m, t: 'Credit memo', ref: m.inv, sign: -1})), ...D.invoices.filter(i => i.kind === 'DM').map(m => ({...m, t: 'Debit memo', reason: m.lines[0].desc, sign: 1}))].sort((a, b) => a.date < b.date ? 1 : -1), m => m.id + m.ref + cust(m.cust).name + m.reason);
  return CP('Credit & Debit Memos', SR('Search memo, invoice, customer…')) + `<p class="small mut" style="margin-top:-6px">Create them from an invoice. A credit memo reduces receivables (returns, damaged goods, price complaints); a debit memo bills an extra charge.</p><div class="card"><div class="scroll"><table><thead><tr><th>Number</th><th>Type</th><th>Invoice</th><th>Customer</th><th>Date</th><th>Reason</th><th class="r">Net</th><th class="r">PPN</th><th class="r">Total</th></tr></thead><tbody>
  ${rows.map(m => `<tr><td><b>${esc(m.id)}</b></td><td>${m.t}</td><td><a href="#" data-open="inv" data-id="${esc(m.ref)}">${esc(m.ref)}</a></td><td>${esc(cust(m.cust).name)}</td><td>${fmtD(m.date)}</td><td class="small">${esc(m.reason)}${m.restock ? ' · returned to stock' : ''}</td><td class="r">${rp(m.sign * m.net)}</td><td class="r">${rp(m.sign * m.tax)}</td><td class="r"><b>${rp(m.sign * m.total)}</b></td></tr>`).join('') || '<tr><td colspan="9" class="mut">No memos yet.</td></tr>'}</tbody></table></div></div>`;
};
V.journal = () => {
  const rows = flt([...D.journals].reverse(), j => j.id + j.ref + j.text + j.lines.map(l => l.acc + accName(l.acc)).join(' '));
  return CP('Journal Entries', SR('Search entry, reference, account…') + XBTN('journal')) + `<p class="small mut" style="margin-top:-6px">Accounting documents posted automatically by goods issues, billing, payments, memos and cancellations (account determination). Company code ${esc(D.org.cc.id)} · ${esc(D.org.cc.name)}.</p><div class="card"><div class="scroll"><table><thead><tr><th>Entry</th><th>Date</th><th>Reference</th><th>Account</th><th class="r">Debit</th><th class="r">Credit</th></tr></thead><tbody>
  ${rows.slice(0, 150).map(j => j.lines.map((l, k) => `<tr${k === 0 ? ' style="border-top:2px solid var(--line)"' : ''}><td>${k === 0 ? `<b>${esc(j.id)}</b><div class="avail">${esc(j.text)}</div>` : ''}</td><td>${k === 0 ? fmtD(j.date) : ''}</td><td>${k === 0 ? `<a href="#" data-act="flow" data-id="${esc(j.ref)}">${esc(j.ref)}</a>` : ''}</td><td>${esc(l.acc)} · ${esc(accName(l.acc))}</td><td class="r">${l.dr ? rp(l.dr) : ''}</td><td class="r">${l.cr ? rp(l.cr) : ''}</td></tr>`).join('')).join('') || '<tr><td colspan="6" class="mut">No journal entries yet.</td></tr>'}</tbody></table></div>${rows.length > 150 ? `<p class="small mut">Showing the latest 150 of ${rows.length} entries; export to Excel for all.</p>` : ''}</div>`;
};
V.ledger = () => {
  const t = {}; D.journals.forEach(j => j.lines.forEach(l => { const a = t[l.acc] = t[l.acc] || {dr: 0, cr: 0}; a.dr += l.dr; a.cr += l.cr; }));
  const dr = Object.values(t).reduce((a, x) => a + x.dr, 0), cr = Object.values(t).reduce((a, x) => a + x.cr, 0);
  return CP('Trial Balance') + `<div class="card"><div class="scroll"><table><thead><tr><th>Account</th><th>Name</th><th>Type</th><th class="r">Debit</th><th class="r">Credit</th><th class="r">Balance</th></tr></thead><tbody>
  ${D.coa.filter(a => t[a.id]).map(a => `<tr><td>${a.id}</td><td><b>${esc(a.name)}</b></td><td class="small">${a.type}</td><td class="r">${rp(t[a.id].dr)}</td><td class="r">${rp(t[a.id].cr)}</td><td class="r"><b>${rp(t[a.id].dr - t[a.id].cr)}</b></td></tr>`).join('')}
  <tr style="border-top:2px solid var(--ink)"><td colspan="3"><b>Total</b></td><td class="r"><b>${rp(dr)}</b></td><td class="r"><b>${rp(cr)}</b></td><td class="r">${Math.abs(dr - cr) < 1 ? tagState('OK') : tagState('Unbalanced')}</td></tr></tbody></table></div>
  <p class="small mut">Balance = debit − credit. Revenue and liability accounts show negative balances (credit side).</p></div>`;
};
V.aging = () => {
  const B = ['Not yet due', '1–30 days', '31–60 days', '> 60 days'];
  const rows = {};
  D.invoices.filter(i => live(i) && bal(i) > 1).forEach(i => { const late = Math.floor((today() - new Date(i.due + 'T00:00:00')) / 864e5); const b = late <= 0 ? 0 : late <= 30 ? 1 : late <= 60 ? 2 : 3; rows[i.cust] = rows[i.cust] || [0, 0, 0, 0]; rows[i.cust][b] += bal(i); });
  const tot = [0, 0, 0, 0]; Object.values(rows).forEach(r => r.forEach((v, k) => tot[k] += v));
  return CP('AR Aging') + `<div class="grid g4" style="margin-bottom:14px">${B.map((b, k) => `<div class="card kpi ${k === 0 ? 'hi' : ''}"><div class="mut small">${b}</div><div class="n">${rp(tot[k])}</div></div>`).join('')}</div>
  <div class="card"><div class="scroll"><table><thead><tr><th>Customer</th>${B.map(b => `<th class="r">${b}</th>`).join('')}<th class="r">Total</th><th class="r">Limit</th></tr></thead><tbody>
  ${Object.entries(rows).map(([c, r]) => `<tr><td>${esc(cust(c).name)}</td>${r.map(v => `<td class="r">${v ? rp(v) : '–'}</td>`).join('')}<td class="r"><b>${rp(r.reduce((a, b) => a + b, 0))}</b></td><td class="r">${cust(c).limit ? rp(cust(c).limit) : '–'}</td></tr>`).join('') || '<tr><td colspan="7" class="mut">No open receivables.</td></tr>'}</tbody></table></div></div>`;
};

/* ----- Reports ----- */
V.stock = () => {
  const types = ['Production', 'Warehouse', 'Marketing'];
  const rows = D.items.map(it => {
    const ss = D.serials.filter(s => s.item === it.id && s.loc !== 'CUST');
    const c = {}; types.forEach(t => c[t] = ss.filter(s => loc(s.loc).type === t && s.status === 'Available').length);
    const res = ss.filter(s => s.status === 'Reserved').length;
    const g = ss.filter(s => s.status !== 'Sold').reduce((a, s) => a + s.berat, 0);
    return {it, c, res, g, tot: ss.filter(s => s.status !== 'Sold').length, av: availQty(it.id), min: minOf(it.id)};
  });
  const max = Math.max(1, ...rows.map(r => r.tot));
  const sum = t => rows.reduce((a, r) => a + r.c[t], 0);
  return CP('Production vs Marketing Stock Report') + `
  <div class="grid g4" style="margin-bottom:14px"><div class="card kpi"><div class="mut small">Production stock (QC)</div><div class="n">${sum('Production')} pcs</div></div><div class="card kpi"><div class="mut small">Finished goods warehouse stock</div><div class="n">${sum('Warehouse')} pcs</div></div><div class="card kpi hi"><div class="mut small">Marketing stock (store, branches, events)</div><div class="n">${sum('Marketing')} pcs</div></div><div class="card kpi"><div class="mut small">Reserved for SOs</div><div class="n">${rows.reduce((a, r) => a + r.res, 0)} pcs</div></div></div>
  <div class="card"><p class="small mut" style="margin-top:0">A single source of stock data for production and marketing, per FG serial. Bar: dark = production + warehouse, green = marketing, grey = reserved.</p><div class="scroll"><table><thead><tr><th>Product</th><th>Karat</th><th class="r">Production</th><th class="r">Warehouse</th><th class="r">Marketing</th><th class="r">Reserved</th><th class="r">Minimum</th><th class="r">Total weight</th><th style="width:28%">Composition</th></tr></thead><tbody>
  ${rows.map(r => `<tr><td><b>${esc(r.it.name)}</b><div class="avail">${esc(r.it.id)}</div></td><td>${esc(r.it.kadar)}</td><td class="r">${r.c.Production}</td><td class="r">${r.c.Warehouse}</td><td class="r">${r.c.Marketing}</td><td class="r">${r.res}</td><td class="r">${r.min}${r.av < r.min ? ' <span class="tag b">Low</span>' : ''}</td><td class="r">${gr(r.g)}</td><td><div style="display:flex;height:14px;border-radius:4px;overflow:hidden;background:var(--soft);width:${r.tot / max * 100}%"><i style="flex:${r.c.Production + r.c.Warehouse};background:var(--ink)"></i><i style="flex:${r.c.Marketing};background:var(--mint2)"></i><i style="flex:${r.res};background:var(--mut)"></i></div></td></tr>`).join('')}</tbody></table></div></div>`;
};
V.trace = () => {
  const q = (state.q || '').trim(); const s = q ? ser(q) : null;
  const evts = s ? D.logs.filter(l => l.serials.includes(s.id)).sort((a, b) => a.t - b.t) : [];
  const spk = s ? D.spks.find(x => x.id === s.spk) : null;
  return CP('FG Serial Trace') + `<div class="card" style="margin-bottom:14px"><form class="scan" id="trF"><input id="trq" placeholder="Scan or type an FG serial, e.g. ${esc(D.serials[3].id)}" value="${esc(q)}" aria-label="Serial FG"><button class="btn p">Trace</button><label class="btn" title="Upload a photo or screenshot of the barcode / QR label">Upload barcode<input type="file" accept="image/*" data-scanup="trace" hidden></label></form>
  <p class="small mut" style="margin:8px 0 0">Sample serials: ${D.serials.filter((x, i) => i % 9 === 0).slice(0, 6).map(x => `<a href="#" data-trace="${esc(x.id)}">${esc(x.id)}</a>`).join(', ')}</p></div>
  ${q && !s ? '<div class="alert b">Serial not found.</div>' : ''}
  ${s ? `<div class="grid g2"><div class="card"><div class="mut small">Serial FG</div><div class="docno">${esc(s.id)}</div><div class="fields" style="grid-template-columns:1fr">
  <div class="f"><label>Product</label>${esc(item(s.item).name)} (${esc(item(s.item).id)})</div><div class="f"><label>Karat / weight</label>${esc(s.kadar)} · ${gr(s.berat)}</div>
  <div class="f"><label>Source SPK</label><b>${esc(s.spk)}</b> ${spk ? `<span class="small mut">· created ${fmtD(spk.created)} · ${esc(spk.status)}</span>` : ''}</div>
  <div class="f"><label>Location</label>${s.loc === 'CUST' ? 'Already with customer' : esc(loc(s.loc).name)}</div><div class="f"><label>Barcode label</label><button class="btn" data-qr="${esc(s.id)}">Download QR label</button></div><div class="f"><label>Status</label>${tagState(s.status)} ${s.ref ? `<span class="small">${esc(s.ref)}</span>` : ''}</div></div></div>
  <div class="card"><h3 style="font-size:16px;margin-bottom:8px">History</h3><ul class="tl"><li class="d">Produced via ${esc(s.spk)} and received from QC</li>${evts.map(e => `<li class="d">${fmtT(e.t)} · ${esc(e.doc)}: ${esc(e.msg)}</li>`).join('')}</ul></div></div>` : ''}`;
};
V.salesrep = () => {
  const days = [...Array(14)].map((_, k) => ds(addDays(today(), k - 13)));
  const R = salesRows();
  const so = days.map(d => R.filter(i => i.date === d && !i.pos).reduce((a, i) => a + i.net, 0));
  const pos = days.map(d => R.filter(i => i.date === d && i.pos).reduce((a, i) => a + i.net, 0));
  const max = Math.max(1, ...days.map((_, k) => so[k] + pos[k]));
  const byCust = {}; R.forEach(i => byCust[i.cust] = (byCust[i.cust] || 0) + i.net);
  return CP('Sales Analysis', XBTN('salesrep')) + `<div class="card" style="margin-bottom:14px"><h3>Net sales in the last 14 days</h3><p class="small mut" style="margin:4px 0 12px">Excl. PPN, net of credit memos. Dark = sales orders, gold = store/branch/event POS</p>
  ${days.map((d, k) => `<div class="bar"><span>${fmtD(d)}</span><span class="t" style="display:flex"><i style="width:${Math.max(0, so[k]) / max * 100}%;border-radius:0"></i><i class="m" style="width:${Math.max(0, pos[k]) / max * 100}%;border-radius:0"></i></span><span class="r">${rp(so[k] + pos[k])}</span></div>`).join('')}</div>
  <div class="card"><h3 style="margin-bottom:8px">Sales by customer</h3><div class="scroll"><table><thead><tr><th>Customer</th><th>Type</th><th class="r">Total sales</th><th class="r">Receivables</th></tr></thead><tbody>${Object.entries(byCust).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<tr><td>${esc(cust(c).name)}</td><td>${esc(cust(c).tipe)}</td><td class="r">${rp(v)}</td><td class="r">${rp(arOpen(c))}</td></tr>`).join('')}</tbody></table></div></div>`;
};

/* ----- Config ----- */
V.customers = () => { const rows = flt(D.customers, c => c.id + c.name + c.tipe + (c.addr || '') + c.phone);
  return CP('Customer', SR('Search customers…') + XBTN('customers') + mdNew('customers')) + mdTable('customers', [['Code', c => esc(c.id)], ['Name', c => `<b>${esc(c.name)}</b>${c.addr ? `<div class="avail">${esc(c.addr)}</div>` : ''}`], ['Type', c => esc(c.tipe)], ['Phone', c => esc(c.phone)], ['Credit limit', c => c.limit ? rp(c.limit) : 'Cash', 1], ['Terms', c => c.termin ? c.termin + ' days' : '–', 1], ['Receivables', c => rp(arOpen(c.id)), 1]], rows); };
V.products = () => { const rows = flt(D.items, i => i.id + i.name + i.cat + i.kadar + i.fam);
  return CP('FG Products', SR('Search products…') + mdNew('items')) + mdTable('items', [['Code / barcode', i => esc(i.id)], ['Name', i => `<b>${esc(i.name)}</b>`], ['Category', i => esc(i.cat)], ['Family', i => esc(i.fam || '–')], ['Karat', i => esc(i.kadar)], ['Std weight', i => gr(i.bw), 1], ['Making fee', i => rp(i.ongkos), 1], ['Available serials', i => D.serials.filter(s => s.item === i.id && s.status === 'Available').length, 1]], rows); };
V.pricelist = () => CP('Price per gram pricelist', mdNew('pricelists', '+ New pricelist') + (mdCan('pricelists') ? '<button class="btn" data-act="kar-new">+ Add karat</button>' : '')) + `<div class="card"><p class="small mut" style="margin-top:0">Change a value and click outside the field; prices in all draft quotations update immediately. Gold prices in this data are samples.</p><div class="scroll"><table><thead><tr><th>Karat</th>${D.pricelists.map(p => `<th class="r">${esc(p.name)}<div class="avail">${esc(p.id)} · ${esc(p.tipe)}</div>${mdActs('pricelists', p.id)}</th>`).join('')}<th class="r">Standard cost / g</th>${mdCan('pricelists') ? '<th></th>' : ''}</tr></thead><tbody>
${D.kadar.map(k => `<tr><td><b>${esc(k)}</b><div class="avail">${D.items.filter(i => i.kadar === k).length} product(s)</div></td>${D.pricelists.map(p => `<td class="r"><input type="number" min="0" step="1000" data-plk="${p.id}|${esc(k)}" value="${p.g[k] || 0}" style="width:140px;text-align:right" aria-label="${esc(p.name)} ${esc(k)}"></td>`).join('')}<td class="r"><input type="number" min="0" step="1000" data-stdk="${esc(k)}" value="${D.stdCost[k] || 0}" style="width:130px;text-align:right" aria-label="Standard cost ${esc(k)}"></td>${mdCan('pricelists') ? `<td class="r"><button class="btn sm d" data-act="kar-del" data-k="${esc(k)}">Delete</button></td>` : ''}</tr>`).join('')}</tbody></table></div></div>
<p class="small mut">Each distribution channel points to one pricelist (Organization Structure). Standard cost per gram values goods issues in the journal.</p>`;
V.rules = () => CP('Sales Rules') + `<div class="card" style="max-width:640px"><div class="fields" style="grid-template-columns:1fr">
<div class="f"><label for="r1">Maximum net value without approval</label><input id="r1" type="number" step="1000000" value="${D.rules.maxNoApproval}"></div>
<div class="f"><label for="r2">Maximum discount without approval (%)</label><input id="r2" type="number" step="0.5" value="${D.rules.maxDisc}"></div>
<div class="f"><label for="r3">PPN / output tax rate (%)</label><input id="r3" type="number" step="0.01" min="0" value="${D.rules.ppn}"></div>
<div class="f"><label for="r4">Default delivery lead time (days)</label><input id="r4" type="number" step="1" min="0" value="${D.rules.leadDays}"></div>
<div class="f"><label class="chk" style="display:flex;gap:8px;align-items:center"><input id="r5" type="checkbox" ${D.rules.creditBlock ? 'checked' : ''} style="width:auto"> Block orders over the credit limit (supervisor release)</label></div>
<div class="f"><label class="chk" style="display:flex;gap:8px;align-items:center"><input id="r6" type="checkbox" ${D.rules.autoDlv ? 'checked' : ''} style="width:auto"> Create outbound deliveries automatically on order confirmation</label></div></div>
<p class="small mut">Orders over the value or discount limit enter the supervisor approval queue. With the credit block on, orders that push receivables over the credit limit are blocked until released; with it off they only show a warning. The PPN rate applies to new quotations, orders, invoices and POS sales (11% = 12% × DPP 11/12). Gold jewelry can have special PPN rules, so check the rate with your tax advisor.</p><button class="btn p" data-act="rules-save">Save rules</button></div>`;
V.org = () => {
  const C = D.org.cc;
  return CP('Organization Structure') + `<p class="small mut" style="margin-top:-6px">SAP SD organizational units. A sales area (sales organization / distribution channel / division) is set on every sales document; the distribution channel decides the pricelist, and billing posts to the company code. Units still used by documents cannot be deleted.</p>
  <div class="grid g2">${mdTable('company', [['Code', c => `<b>${esc(c.id)}</b>`], ['Company', c => `${esc(c.name)}<div class="avail">${esc(c.addr || '')}</div><div class="avail">NPWP ${esc(c.npwp || '–')} · ${esc(c.cur)}</div>`]], [C], 'Company code')}
  ${mdTable('sorg', [['Code', s => `<b>${esc(s.id)}</b>`], ['Name', s => esc(s.name)], ['Company code', s => esc(s.cc)]], null, 'Sales organizations')}
  ${mdTable('dch', [['Code', d => `<b>${esc(d.id)}</b>`], ['Name', d => esc(d.name)], ['Pricelist', d => esc((D.pricelists.find(p => p.id === plForDch(d.id)) || {}).name || '–')]], null, 'Distribution channels')}
  ${mdTable('div', [['Code', d => `<b>${esc(d.id)}</b>`], ['Name', d => esc(d.name)]], null, 'Divisions')}
  ${mdTable('branches', [['Code', b => `<b>${esc(b.id)}</b>`], ['Name', b => esc(b.name)]], null, 'Sales offices (branches)')}
  ${mdTable('shipPts', [['Code', p => `<b>${esc(p.id)}</b>`], ['Name', p => esc(p.name)], ['Branch', p => esc(br(p.branch).name)]], null, 'Shipping points')}</div>`;
};
V.spk = () => { const rows = flt([...D.spks].reverse(), s => s.id + item(s.item).name + s.status);
  return CP('Work Orders (SPK)', SR('Search SPK, product, status…')) + `<p class="small mut" style="margin-top:-6px">Work orders issued by Production Planning. Every FG serial is linked to the SPK it was produced under.</p><div class="card"><div class="scroll"><table><thead><tr><th>SPK</th><th>Product</th><th>Karat</th><th class="r">Qty</th><th>Created</th><th class="r">Serials produced</th><th>Status</th></tr></thead><tbody>
  ${rows.map(s => `<tr><td><b>${esc(s.id)}</b></td><td>${esc(item(s.item).name)}</td><td>${esc(item(s.item).kadar)}</td><td class="r">${s.qty}</td><td>${fmtD(s.created)}</td><td class="r">${D.serials.filter(x => x.spk === s.id).length}</td><td>${tagState(s.status)}</td></tr>`).join('') || '<tr><td colspan="7" class="mut">No work orders yet.</td></tr>'}</tbody></table></div></div>`; };
