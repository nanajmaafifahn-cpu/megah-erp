/* ================= render & events ================= */
function render() {
  if (!VIEWS_OK.has(state.view) || !can(state.view)) { state.view = HOME[state.role] || 'dashboard'; state.id = null; try { history.replaceState(null, '', '#' + state.view); } catch (e) {} }
  renderNav();
  $('#app').innerHTML = (V[state.view] || V.dashboard)(); tidyFields($('#app'));
  const g = $('#soGrid'); if (g && innerWidth < 900) g.style.gridTemplateColumns = '1fr';
  save();
}

// put everything after a form-row label into one value cell, so mixed text and small notes stay together
function tidyFields(root) {
  root.querySelectorAll('.f').forEach(f => {
    if (f.querySelector(':scope > .v')) return;
    const rest = [...f.childNodes].filter(n => !(n.nodeType === 1 && n.tagName === 'LABEL'));
    if (!rest.some(n => n.nodeType === 1 || n.textContent.trim())) return;
    const v = document.createElement('div'); v.className = 'v'; rest.forEach(n => v.appendChild(n)); f.appendChild(v);
  });
}
function modal(html, wide) { $('#mbox').innerHTML = html; tidyFields($('#mbox')); $('#mbox').classList.toggle('wide', !!wide); $('#modal').classList.add('on'); const f = $('#mbox input,#mbox select'); if (f) f.focus(); }
function closeModal() { $('#modal').classList.remove('on'); }

function curSO() { return state.draft || D.sos.find(s => s.id === state.id); }
function persistDraft(so) {
  if (so._new) { delete so._new; const k = kindOf(so); so.kind = k; so.id = nextNo(...KNUM[k]); D.sos.push(so); log(so.id, `${KIND[k]} created`); state.draft = null; state.id = so.id; }
  return so;
}

function scanToCart(code) {
  const P = state.pos; code = code.trim(); if (!code) return;
  const s = ser(code); const l = D.locations.find(x => x.branch === P.branch && x.type === 'Marketing');
  if (!s) return toast(`Barcode ${code} not recognized`, true);
  if (P.cart.some(c => c.serial === s.id)) return toast('Item is already in the cart', true);
  if (s.status !== 'Available') return toast(`${s.id} has status ${s.status} (${s.ref})`, true);
  if (s.loc !== l.id) return toast(`${s.id} is at ${loc(s.loc).name}, not at this display`, true);
  P.cart.push({serial: s.id, item: s.item, berat: s.berat, disc: 0}); render();
  const i = $('#scan'); if (i) i.focus();
}

function pickScan(d, code) {
  code = code.trim(); const l = d.lines.find(x => x.serial === code);
  if (state.role !== 'gudang') return toast('Only Inventory can pick deliveries', true);
  if (d.state !== 'Ready to Pick') return toast(`${d.id} is already ${d.state.toLowerCase()}`, true);
  if (!l) return toast(`Serial ${code} does not match this delivery`, true);
  if (l.ok) return toast('Serial already scanned', true);
  l.ok = true; log(d.id, `Serial ${code} picked`, [code]);
  if (d.lines.every(x => x.ok)) { d.state = 'Picked'; log(d.id, 'Picking complete: picked quantity = delivery quantity'); toast('Picking complete: post the goods issue'); }
  render(); const i = $('#pick'); if (i) i.focus();
}

document.addEventListener('click', e => {
  const t = e.target.closest('button,a,tr.click,.kpi[data-go]'); if (!t) return;
  if (t.tagName === 'A') e.preventDefault();
  const d = t.dataset;
  if (d.m) { const m = visMenus().find(x => x.id === d.m); return m && go(m.sub[0][0]); }
  if (d.v) return go(d.v);
  if ((d.go && !can(d.go)) || (d.trace && !can('trace'))) return toast(`Not available for the ${role().name} role`, true);
  if (d.go) { go(d.go); if (d.q) { state.q = d.q; render(); } return; }
  if (d.open) { closeModal(); return go(d.open, d.id); }
  if (d.trace) { state.view = 'trace'; state.q = d.trace; try { history.replaceState(null, '', '#trace'); } catch (er) {} return render(); }
  if (d.new === 'so') { state.view = 'so'; state.id = null; state.draft = newSO(d.kind || 'QUO'); return render(); }
  if (d.del != null) { const so = curSO(); so.lines.splice(+d.del, 1); return render(); }
  if (d.scan) return scanToCart(d.scan);
  if (d.cdel != null) { state.pos.cart.splice(+d.cdel, 1); return render(); }
  if (d.pm) { state.pos.method = d.pm; return render(); }
  if (d.qr) return qrLabel(d.qr);
  if (d.pickdemo) return pickScan(D.dos.find(x => x.id === state.id), d.pickdemo);
  if (d.close != null) return closeModal();
  const a = d.act; if (!a) return;
  const so = curSO();
  if (a === 'xls') return exportWhat(d.what);
  if (a === 'so-print') return printHTML(`${so.id} ${cust(so.cust).name}`, soDocHTML(so));
  if (a === 'pos-print') { const p = D.posOrders.find(x => x.id === d.id); return p && printHTML(`Receipt ${p.id}`, receiptHTML(p), true); }
  if (a === 'att-view') {
    const f = FILES.find(x => x.id === d.id); if (!f) return;
    if (f.mime === 'application/pdf') { const w = window.open(URL.createObjectURL(dataBlob(f.data))); if (!w) dl(dataBlob(f.data), f.name); return; }
    return modal(`<h3>${esc(f.type)}</h3><p class="small mut" style="overflow-wrap:anywhere">${esc(f.doc)} · ${esc(f.name)} · uploaded by ${esc(f.user)}, ${fmtT(f.t)}</p><img src="${f.data}" alt="${esc(f.type)}" style="max-width:100%;max-height:60vh;border-radius:10px;display:block;margin:0 auto"><div class="acts" style="margin-top:12px"><button class="btn" data-act="att-dl" data-id="${f.id}">Download</button><button class="btn p" data-close="1">Close</button></div>`);
  }
  if (a === 'att-dl') { const f = FILES.find(x => x.id === d.id); return f && dl(dataBlob(f.data), f.name); }
  if (a === 'att-del') {
    if (!sells()) return toast('Only Sales or the Sales Supervisor can delete SOM documents', true);
    const f = FILES.find(x => x.id === d.id); if (!f || !confirm(`Delete ${f.type} (${f.name})?`)) return;
    FILES = FILES.filter(x => x !== f); saveFiles(); log(f.doc, `Attachment deleted: ${f.type} (${f.name})`); toast('Attachment deleted'); return render();
  }
  if (a === 'ocr-reparse') { $('#ocrR').innerHTML = ocrSummary(parseOrder($('#ocrT').value)); return; }
  if (a === 'ocr-apply') {
    const p = parseOrder($('#ocrT').value); if (!p.lines.length && !p.cust) return toast('Nothing recognised: correct the text first', true);
    if (p.cust) { so.cust = p.cust.id; so.dch = custDch(so.cust); so.pl = plForDch(so.dch); }
    let n = 0, mto = 0;
    p.lines.forEach(l => {
      if (l.serial) { const s = ser(l.serial); if (s.status === 'Available' && !so.lines.some(x => x.serial === s.id)) { so.lines.push({item: s.item, serial: s.id, berat: s.berat, qty: 1, disc: 0}); n++; } else toast(`${s.id} is not available (${s.status})`, true); return; }
      for (let k = 0; k < l.qty; k++) { if (addLine(so, l.item, l.disc)) mto++; n++; }
    });
    persistDraft(so); log(so.id, `Order photo scanned with OCR: ${n} line(s) added${p.cust ? ', customer ' + cust(so.cust).name : ''}`);
    if (state.ocr) addAttachment(so.id, 'Customer PO / order', state.ocr.name, state.ocr.up); state.ocr = null;
    closeModal(); toast(`${n} line(s) added from the photo${mto ? `, ${mto} as MTO (out of stock)` : ''}`); return render();
  }
  if (a === 'ln-reset') { delete so.lines[+d.li][d.k]; return render(); }
  if (a === 'so-del') {
    if (!soDeletable(so)) return toast('Only drafts that no later document refers to can be deleted; cancel the order instead', true);
    if (!d.ok) return modal(`<h3>Delete ${esc(so.id)}?</h3><p>${esc(KIND[kindOf(so)])} for ${esc(cust(so.cust).name)} will be removed permanently.</p><div class="acts"><button class="btn d" data-act="so-del" data-ok="1">Delete</button><button class="btn" data-close="1">Cancel</button></div>`);
    const k = kindOf(so), src = so.ref && D.sos.find(x => x.id === so.ref);
    D.sos = D.sos.filter(x => x !== so); if (src && ['Quoted', 'Ordered'].includes(src.state)) src.state = kindOf(src) === 'INQ' ? 'Open' : 'Quotation Sent';
    log(so.id, `${KIND[k]} deleted`); save(); closeModal(); toast(`${so.id} deleted`); return go(KLIST[k]);
  }
  if (a === 'add-line') {
    const it = $('#addItem').value; if (!it) return toast('Choose a product to add first', true); const s = D.serials.find(x => x.item === it && x.status === 'Available' && !so.lines.some(l => l.serial === x.id) && ['WFG', 'L-TP', 'L-CB', 'L-CS', 'L-EV'].includes(x.loc));
    so.lines.push(s ? {item: it, serial: s.id, berat: s.berat, qty: 1, disc: 0} : {item: it, serial: '', berat: item(it).bw, qty: 1, disc: 0, mto: true});
    if (!s) toast('Out of stock: line automatically marked as MTO (new production)');
    return render();
  }
  if (a === 'flow') return modal(flowHTML(d.id), true);
  if (['so-save', 'so-send', 'so-confirm', 'mk-quo', 'mk-so'].includes(a) && state.custTyped) return toast(`"${state.custTyped}" is not a customer yet: add it with "+ New customer" or pick an existing one`, true);
  if (a === 'so-save') { persistDraft(so); log(so.id, 'Saved'); toast('Saved'); return render(); }
  if (a === 'so-send') { so.state = 'Quotation Sent'; log(so.id, `Quotation sent to ${cust(so.cust).name}`); toast('Quotation marked as sent'); return render(); }
  if (a === 'mk-quo') { const n = copyDoc(so, 'QUO'); so.state = 'Quoted'; toast(`Quotation ${n.id} created from ${so.id}`); return go('so', n.id); }
  if (a === 'mk-so') {
    const iss = checkSO(so); if (iss.some(i => i.lvl === 'b')) return toast(iss.find(i => i.lvl === 'b').msg, true);
    const n = copyDoc(so, 'SO'); so.state = 'Ordered'; submitSO(n); return go('so', n.id);
  }
  if (a === 'so-cancel') {
    if (!confirm(`Cancel ${so.id}?`)) return;
    so.lines.forEach(l => { const s = l.serial && ser(l.serial); if (s && s.status === 'Reserved' && s.ref === so.id) { s.status = 'Available'; s.ref = ''; } });
    D.prs.filter(p => p.so === so.id && p.state === 'Requested').forEach(p => { p.state = 'Cancelled'; log(p.id, `Cancelled with ${so.id}`); });
    so.state = 'Cancelled'; log(so.id, 'Cancelled; reservations released'); return render();
  }
  if (a === 'so-done') { so.state = 'Done'; log(so.id, 'Order completed: delivered, billed and paid'); return render(); }
  if (a === 'so-confirm') { persistDraft(so); submitSO(so); return render(); }
  if (a === 'approve' || a === 'reject') {
    if (state.role !== 'sup') return toast('Only the Sales Supervisor can approve', true);
    const s = D.sos.find(x => x.id === d.id);
    if (a === 'approve') { s.approvedBy = role().name; log(s.id, 'Approved / credit block released by supervisor'); confirmSO(s); }
    else { s.state = 'Rejected'; log(s.id, 'Rejected by supervisor'); toast(`${s.id} rejected`); }
    return render();
  }
  if (a === 'so-pf') {
    const net = Math.round(soTotal(so)), base = Math.round(soBase(so)), tax = taxOf(net);
    const pf = {id: nextNo('pf', 'PF'), so: so.id, sos: [so.id], cust: so.cust, date: ds(today()), base, disc: base - net, net, tax, total: net + tax, lines: so.lines.map(l => ({item: l.item, serial: l.serial, sub: Math.round(lineCalc(l, so.pl).sub)}))};
    D.proformas.push(pf); log(so.id, `Pro forma invoice ${pf.id} issued (not posted to AR)`); render();
    return printHTML(pf.id, billDocHTML(pf, 'PRO FORMA INVOICE'));
  }
  if (a === 'pf-print') { const pf = D.proformas.find(x => x.id === d.id); return pf && printHTML(pf.id, billDocHTML(pf, 'PRO FORMA INVOICE')); }
  // deliveries: from the sales order or the delivery due list (partial and combined)
  if (a === 'so-dlv') {
    if (!sells() && state.role !== 'gudang') return toast('Only Sales or Inventory can create deliveries', true);
    return modal(`<h3>Create delivery for ${esc(so.id)}</h3><p class="small mut">With reference to the sales order. Untick lines to deliver them later (partial delivery).</p>${openLines(so).map(x => `<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" class="dlsel" value="${esc(so.id)}|${x.i}" checked style="width:auto"> ${esc(item(x.l.item).name)} · ${esc(x.l.serial)} · ${esc(loc(ser(x.l.serial).loc).name)}</label>`).join('')}
    <div class="fields" style="grid-template-columns:1fr"><div class="f"><label for="dsp">Shipping point</label><select id="dsp">${D.shipPts.map(p => `<option value="${p.id}" ${p.id === so.shipPt ? 'selected' : ''}>${p.id} · ${esc(p.name)}</option>`).join('')}</select></div></div>
    <div class="acts"><button class="btn g" data-act="dl-create">Create delivery</button><button class="btn" data-close="1">Cancel</button></div>`);
  }
  if (a === 'dl-create') {
    if (!sells() && state.role !== 'gudang') return toast('Only Sales or Inventory can create deliveries', true);
    const picked = [...document.querySelectorAll('.dlsel:checked')].map(x => { const [sid, i] = x.value.split('|'); return {so: doc(sid), i: +i}; }).filter(x => x.so && !x.so.lines[x.i].do);
    if (!picked.length) return toast('Select at least one line', true);
    const sp = $('#dsp') ? $('#dsp').value : null, g = {};
    picked.forEach(x => { const key = x.so.cust + '|' + (sp || x.so.shipPt); (g[key] = g[key] || []).push(x); });
    const made = Object.entries(g).map(([key, refs]) => createDelivery({type: 'Standard', cust: refs[0].so.cust, shipPt: key.split('|')[1], refs}, true));
    closeModal(); toast(`${made.length} delivery(ies) created: ${made.map(x => x.id).join(', ')}`);
    return made.length === 1 ? go('do', made[0].id) : render();
  }
  if (a === 'foc-new') {
    if (!sells() && state.role !== 'gudang') return toast('Only Sales or Inventory can create deliveries', true);
    const ref = d.so ? doc(d.so) : null, stock = D.serials.filter(s => s.status === 'Available' && s.loc === 'WFG');
    return modal(`<h3>${ref ? 'Free-of-charge delivery for ' + esc(ref.id) : 'Delivery without reference'}</h3><p class="small mut">${ref ? 'For example a replacement for damaged goods. It is not billed; the goods issue is posted to free-of-charge expense.' : 'For example samples or consignment to a customer. Not billing-relevant.'}</p><input type="hidden" id="fso" value="${ref ? esc(ref.id) : ''}">
    <div class="fields" style="grid-template-columns:1fr"><div class="f"><label for="fcu">Ship-to party</label><select id="fcu" ${ref ? 'disabled' : ''}>${D.customers.map(c => `<option value="${c.id}" ${ref && c.id === ref.cust ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
    <div class="f"><label for="frs">Reason</label><input id="frs" value="${ref ? 'Replacement for damaged goods' : 'Samples for customer'}"></div></div>
    <div style="max-height:220px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:6px 10px">${stock.map(s => `<label style="display:flex;gap:8px;align-items:center;margin:4px 0"><input type="checkbox" class="focsel" value="${esc(s.id)}" style="width:auto"> ${esc(item(s.item).name)} · ${esc(s.id)} · ${gr(s.berat)}</label>`).join('') || '<span class="mut small">No available stock in the FG warehouse.</span>'}</div>
    <div class="acts" style="margin-top:12px"><button class="btn g" data-act="foc-ok">Create delivery</button><button class="btn" data-close="1">Cancel</button></div>`);
  }
  if (a === 'foc-ok') {
    const serials = [...document.querySelectorAll('.focsel:checked')].map(x => x.value); if (!serials.length) return toast('Select at least one serial', true);
    const ref = $('#fso').value, c = ref ? doc(ref).cust : $('#fcu').value;
    const dd = createDelivery({type: ref ? 'Free of charge' : 'Without reference', cust: c, shipPt: '1000', ref, serials, reason: $('#frs').value.trim()});
    closeModal(); return go('do', dd.id);
  }
  if (a === 'do-gi') {
    if (state.role !== 'gudang') return toast('Only Inventory can post goods issue', true);
    const dd = D.dos.find(x => x.id === state.id); if (dd.state !== 'Picked') return toast('Pick every item first', true);
    postGI(dd); return render();
  }
  // billing
  if (['do-bill', 'bill-sel', 'bill-all', 'inv-cm', 'inv-cm-ok', 'inv-dm', 'inv-dm-ok', 'inv-cancel'].includes(a) && !sells()) return toast('Billing is done by Sales (Sales Order Management)', true);
  if (a === 'do-bill') { const inv = createInvoice([D.dos.find(x => x.id === state.id)]); return go('inv', inv.id); }
  if (a === 'bill-sel' || a === 'bill-all') {
    const due = D.dos.filter(x => x.type === 'Standard' && x.state === 'Goods Issued' && !x.inv);
    const ids = a === 'bill-all' ? due.map(x => x.id) : [...document.querySelectorAll('.bsel:checked')].map(x => x.value);
    const dos = due.filter(x => ids.includes(x.id)); if (!dos.length) return toast('Select at least one delivery', true);
    const invs = runBilling(dos, a === 'bill-all' || !!d.coll);
    toast(`${invs.length} invoice(s) created from ${dos.length} delivery(ies): ${invs.map(i => i.id).join(', ')}`); return render();
  }
  if (a === 'inv-print') { const i = D.invoices.find(x => x.id === state.id); return printHTML(i.id, billDocHTML(i, i.kind === 'DM' ? 'DEBIT MEMO' : 'INVOICE')); }
  if (a === 'inv-cm') {
    const i = D.invoices.find(x => x.id === state.id);
    return modal(`<h3>Credit memo for ${esc(i.id)}</h3><p class="small mut">Select the lines to credit. Receivables, revenue and output PPN are reduced.</p>${i.lines.map((l, k) => l.cm ? '' : `<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><input type="checkbox" class="cmsel" value="${k}" checked style="width:auto"> ${esc(l.desc || item(l.item).name)} · ${esc(l.serial || '')} · ${rp(l.sub)}</label>`).join('')}
    <div class="fields" style="grid-template-columns:1fr"><div class="f"><label for="cmw">Reason</label><select id="cmw"><option>Goods returned</option><option>Price complaint / damaged goods</option><option>Pricing error</option></select></div>
    <div class="f"><label for="cmp">Credit (% of line value)</label><input id="cmp" type="number" min="1" max="100" value="100"></div>
    <div class="f"><label style="display:flex;gap:8px;align-items:center"><input id="cmr" type="checkbox" checked style="width:auto"> Put returned goods back into the FG warehouse (returns at 100% only)</label></div></div>
    <div class="acts"><button class="btn g" data-act="inv-cm-ok">Post credit memo</button><button class="btn" data-close="1">Cancel</button></div>`);
  }
  if (a === 'inv-cm-ok') {
    const i = D.invoices.find(x => x.id === state.id), idx = [...document.querySelectorAll('.cmsel:checked')].map(x => +x.value), pct = Math.min(100, Math.max(1, +$('#cmp').value || 0)), why = $('#cmw').value;
    if (!idx.length) return toast('Select at least one line', true);
    creditMemo(i, idx, pct, why, $('#cmr').checked && why === 'Goods returned' && pct === 100); closeModal(); return render();
  }
  if (a === 'inv-dm') {
    const i = D.invoices.find(x => x.id === state.id);
    return modal(`<h3>Debit memo for ${esc(i.id)}</h3><p class="small mut">Bills an extra charge to ${esc(cust(i.cust).name)} as a new receivable.</p><div class="fields" style="grid-template-columns:1fr"><div class="f"><label for="dmd">Description</label><input id="dmd" value="Additional charge: actual weight above estimate"></div><div class="f"><label for="dma">Net amount (excl. PPN)</label><input id="dma" type="number" min="1" step="1000" value="250000"></div></div>
    <div class="acts"><button class="btn g" data-act="inv-dm-ok">Post debit memo</button><button class="btn" data-close="1">Cancel</button></div>`);
  }
  if (a === 'inv-dm-ok') {
    const amt = +$('#dma').value || 0; if (amt <= 0) return toast('Amount must be greater than 0', true);
    const dm = debitMemo(D.invoices.find(x => x.id === state.id), amt, $('#dmd').value.trim() || 'Additional charge'); closeModal(); toast(`${dm.id} posted`); return go('inv', dm.id);
  }
  if (a === 'inv-cancel') { const i = D.invoices.find(x => x.id === state.id); if (!confirm(`Cancel ${i.id}? Its accounting document is reversed and the deliveries go back to the billing due list.`)) return; cancelInvoice(i); toast(`${i.id} cancelled by ${i.cancelDoc}`); return render(); }
  if ((a === 'mto-start' || a === 'mto-done') && state.role !== 'ppic') return toast('Only Production Planning can process production requests', true);
  if (a === 'mto-start') { const p = D.prs.find(x => x.id === d.id); p.state = 'In Production'; p.spk = `SPK-${String(new Date().getFullYear()).slice(2)}${pad(new Date().getMonth() + 1, 2)}-${pad(D.spks.length + 1, 3)}`; D.spks.push({id: p.spk, item: p.item, qty: 1, status: 'In Progress', created: ds(today())}); log(p.id, `SPK ${p.spk} issued by PPIC`); log(p.so, `MTO production running under ${p.spk}`); toast(`${p.spk} issued`); return render(); }
  if (a === 'mto-done') {
    const p = D.prs.find(x => x.id === d.id), it = item(p.item); p.state = 'Production Done';
    const sp = D.spks.find(x => x.id === p.spk); if (sp) sp.status = 'Done';
    const sid = `${it.id.replace('FG-', '')}-${pad(D.serials.length + 1)}`, w = +(p.berat * 1.02).toFixed(2);
    D.serials.push({id: sid, item: it.id, kadar: it.kadar, berat: w, spk: p.spk, loc: 'WFG', status: 'Reserved', ref: p.so}); p.serial = sid;
    const so2 = doc(p.so); const li = so2.lines.findIndex(l => l.mto && l.item === p.item && !l.serial), ln = so2.lines[li];
    if (ln) { ln.serial = sid; ln.berat = w; ln.mto = false; ln.wasMto = true; }
    log(p.id, `FG ${sid} (${gr(w)}) received from QC, linked to ${p.spk}`, [sid]); log(p.so, `MTO FG ${sid} ready; reserved for this order and due for delivery`, [sid]);
    if (ln && D.rules.autoDlv) createDelivery({type: 'Standard', cust: so2.cust, shipPt: so2.shipPt, refs: [{so: so2, i: li}]}, true);
    toast(`FG ${sid} received; ${D.rules.autoDlv ? 'delivery created' : 'the line is now in the delivery due list'}`); return render();
  }
  if (a === 'inv-pay') {
    if (state.role !== 'fin') return toast('Only Finance can record payments', true);
    const i = D.invoices.find(x => x.id === state.id);
    return modal(`<h3>Record payment ${esc(i.id)}</h3><div class="fields" style="grid-template-columns:1fr"><div class="f"><label for="pa">Amount</label><input id="pa" type="number" value="${Math.round(bal(i))}"></div><div class="f"><label for="pm">Method</label><select id="pm"><option>Transfer</option><option>Cash</option><option>Giro</option></select></div></div><div class="acts"><button class="btn g" data-act="inv-pay-ok">Save</button><button class="btn" data-close="1">Cancel</button></div>`);
  }
  if (a === 'inv-pay-ok') { payInvoice(D.invoices.find(x => x.id === state.id), $('#pa').value, $('#pm').value); closeModal(); return render(); }
  if (a === 'pos-open') {
    const b = $('#pb').value; let s = D.sessions.find(x => x.state === 'Open' && x.branch === b);
    if (!s) { s = {id: nextNo('ses', `SES-${b}`), branch: b, user: role().name, opened: Date.now(), start: +$('#pc').value || 0, sales: 0, cash: 0, state: 'Open'}; D.sessions.push(s); log(s.id, `Cashier session opened at ${br(b).name}`); }
    state.pos = {branch: b, cart: [], cust: 'C001', method: 'Cash'}; render(); const i = $('#scan'); if (i) i.focus(); return;
  }
  if (a === 'pos-pay') {
    const P = state.pos; const s = D.sessions.find(x => x.state === 'Open' && x.branch === P.branch);
    if (P.method === 'Credit' && !cust(P.cust).limit) return toast('This customer has no credit limit', true);
    const l = D.locations.find(x => x.branch === P.branch && x.type === 'Marketing');
    const p = posCheckout({branch: P.branch, loc: l.id, cust: P.cust, lines: P.cart, method: P.method === 'EDC / Card' ? 'EDC' : P.method, sessionId: s.id});
    P.cart = []; render();
    return modal(`<h3>Payment successful</h3><p><b>${esc(p.id)}</b> · ${esc(br(p.branch).name)}<br>${fmtT(p.t)} · ${esc(p.method)}</p><table><tbody>${p.lines.map(l => `<tr><td>${esc(item(l.item).name)}<div class="avail">${esc(l.serial)} · ${gr(l.berat)}</div></td><td class="r">${rp(l.sub)}</td></tr>`).join('')}<tr><td><b>Total</b></td><td class="r"><b>${rp(p.total)}</b></td></tr></tbody></table><p class="small mut">Display stock, sales data and AR have been updated in real time.</p><div class="acts"><button class="btn" data-act="pos-print" data-id="${esc(p.id)}">Print receipt</button>${['Transfer', 'EDC'].includes(p.method) ? `<label class="btn">Upload transfer / EDC proof<input type="file" accept="image/*,application/pdf" data-att="${esc(p.id)}" data-atype="Transfer / EDC proof" hidden></label>` : ''}<button class="btn p" data-close="1">New transaction</button></div>`);
  }
  if (a === 'pos-close') {
    const P = state.pos; const s = D.sessions.find(x => x.state === 'Open' && x.branch === P.branch);
    return modal(`<h3>Close session ${esc(s.id)}</h3><p class="small">Opening cash ${rp(s.start)} + cash sales ${rp(s.cash)} = <b>${rp(s.start + s.cash)}</b><br>Total session sales (all methods): ${rp(s.sales)}</p><div class="f"><label for="cc">Counted cash</label><input id="cc" type="number" value="${s.start + s.cash}"></div><div class="acts" style="margin-top:12px"><button class="btn g" data-act="pos-close-ok">Close session</button><button class="btn" data-close="1">Cancel</button></div>`);
  }
  if (a === 'pos-close-ok') {
    const P = state.pos; const s = D.sessions.find(x => x.state === 'Open' && x.branch === P.branch);
    s.counted = +$('#cc').value || 0; s.closed = Date.now(); s.state = 'Closed'; log(s.id, `Session closed; cash difference ${rp(s.counted - s.start - s.cash)}`);
    state.pos = null; closeModal(); toast('Cashier session closed'); return go('sessions');
  }
  if (a === 'cust-new') { if (!mdCan('customers')) return toast('Your role cannot create customers', true); return modal(mdForm('customers', null, {name: d.name || '', tipe: 'Retail', branch: role().branch || 'HO', limit: 0, termin: 0}).replace('</h3>', '</h3>' + (state.view === 'so' ? '<p class="small mut">The new customer becomes the sold-to party of this document.</p>' : ''))); }
  if (a === 'md-new') { if (!mdCan(d.md)) return toast('Your role cannot change this data', true); return modal(mdForm(d.md, null, d.md === 'customers' ? {tipe: 'Retail', branch: role().branch || 'HO'} : {})); }
  if (a === 'md-edit') { if (!mdCan(d.md)) return toast('Your role cannot change this data', true); return modal(mdForm(d.md, d.id)); }
  if (a === 'md-save') {
    if (!mdCan(d.md)) return toast('Your role cannot change this data', true);
    const rec = mdSave(d.md, d.id); if (!rec) return;
    closeModal();
    const so2 = d.md === 'customers' && !d.id && state.view === 'so' ? curSO() : null;
    if (so2 && (so2._new || ['Open', 'Draft', 'Quotation Sent', 'Rejected'].includes(so2.state))) { state.custTyped = ''; so2.cust = rec.id; so2.dch = rec.dch; so2.pl = plForDch(rec.dch); delete so2.termin; toast(`${rec.name} added and set as sold-to party`); }
    else toast(`${MD[d.md].label.charAt(0).toUpperCase() + MD[d.md].label.slice(1)} ${rec.id} saved`);
    return render();
  }
  if (a === 'md-del') {
    if (!mdCan(d.md)) return toast('Your role cannot change this data', true);
    const u = MD[d.md].used ? MD[d.md].used(d.id) : ''; if (u) return toast(`Cannot delete ${d.id}: still used by ${u}.`, true);
    const r = MD[d.md].coll().find(x => x.id === d.id) || {};
    return modal(`<h3>Delete ${esc(MD[d.md].label)} ${esc(d.id)}?</h3><p>${esc(r.name || '')} will be removed permanently. This cannot be undone.</p><div class="acts"><button class="btn d" data-act="md-del-ok" data-md="${d.md}" data-id="${esc(d.id)}">Delete</button><button class="btn" data-close="1">Cancel</button></div>`);
  }
  if (a === 'md-del-ok') { closeModal(); mdDelete(d.md, d.id); return render(); }
  if (a === 'kar-new') return modal(`<h3>Add karat</h3><div class="fields" style="grid-template-columns:1fr"><div class="f"><label for="kn">Karat *</label><input id="kn" placeholder="e.g. 20K"></div>${D.pricelists.map(p => `<div class="f"><label for="kp_${p.id}">${esc(p.name)} / g</label><input id="kp_${p.id}" type="number" min="0" step="1000" value="0"></div>`).join('')}<div class="f"><label for="ksc">Standard cost / g</label><input id="ksc" type="number" min="0" step="1000" value="0"></div></div><div class="acts"><button class="btn g" data-act="kar-ok">Save</button><button class="btn" data-close="1">Cancel</button></div>`);
  if (a === 'kar-ok') {
    const k = $('#kn').value.trim(); if (!k) return toast('Karat is required', true);
    if (D.kadar.some(x => x.toLowerCase() === k.toLowerCase())) return toast(`${k} already exists`, true);
    D.kadar.push(k); D.pricelists.forEach(p => p.g[k] = +$('#kp_' + p.id).value || 0); D.stdCost[k] = +$('#ksc').value || 0;
    save(); closeModal(); toast(`Karat ${k} added`); return render();
  }
  if (a === 'kar-del') {
    const k = d.k, n = D.items.filter(i => i.kadar === k).length;
    if (n) return toast(`Cannot delete ${k}: used by ${n} product(s)`, true);
    return modal(`<h3>Delete karat ${esc(k)}?</h3><p>Its prices in every pricelist are removed as well.</p><div class="acts"><button class="btn d" data-act="kar-del-ok" data-k="${esc(k)}">Delete</button><button class="btn" data-close="1">Cancel</button></div>`);
  }
  if (a === 'kar-del-ok') { const k = d.k; D.kadar = D.kadar.filter(x => x !== k); D.pricelists.forEach(p => delete p.g[k]); delete D.stdCost[k]; save(); closeModal(); toast(`Karat ${k} deleted`); return render(); }
  if (a === 'preq-del') {
    const r = D.preqs.find(x => x.id === d.id); if (!r || r.state !== 'Requested') return toast('Only requests that are not yet ordered can be deleted', true);
    if (!d.ok) return modal(`<h3>Delete purchase request ${esc(r.id)}?</h3><p>${esc(mat(r.mat).name)} · ${qtyU(r.qty, r.mat)}</p><div class="acts"><button class="btn d" data-act="preq-del" data-id="${esc(r.id)}" data-ok="1">Delete</button><button class="btn" data-close="1">Cancel</button></div>`);
    D.preqs = D.preqs.filter(x => x !== r); log(r.id, 'Purchase request deleted'); save(); closeModal(); toast(`${r.id} deleted`); return render();
  }
  if (a === 'rules-save') { D.rules.maxNoApproval = +$('#r1').value || 0; D.rules.maxDisc = +$('#r2').value || 0; D.rules.ppn = Math.max(0, +$('#r3').value || 0); D.rules.leadDays = Math.max(0, Math.round(+$('#r4').value || 0)); D.rules.creditBlock = $('#r5').checked; D.rules.autoDlv = $('#r6').checked; toast('Sales rules saved'); return render(); }
  if (a === 'preq-new') {
    if (!['ppic', 'pur'].includes(state.role)) return toast('Only Production Planning or Purchasing can raise purchase requests', true);
    const pr0 = d.id ? D.preqs.find(x => x.id === d.id) : null, m0 = pr0 ? pr0.mat : d.mat || D.materials[0].id;
    if (pr0 && pr0.state !== 'Requested') return toast('Only requests that are not yet ordered can be changed', true);
    return modal(`<h3>${pr0 ? 'Edit purchase request ' + esc(pr0.id) : 'New purchase request'}</h3><input type="hidden" id="rid" value="${pr0 ? esc(pr0.id) : ''}"><div class="fields" style="grid-template-columns:1fr"><div class="f"><label for="rm">Material</label><select id="rm">${D.materials.map(m => `<option value="${m.id}" ${m.id === m0 ? 'selected' : ''}>${esc(m.name)} (${m.unit})</option>`).join('')}</select></div><div class="f"><label for="rq">Quantity</label><input id="rq" type="number" min="1" value="${pr0 ? pr0.qty : Math.max(1, mat(m0).min - mat(m0).stock)}"></div><div class="f"><label for="rn">Needed by</label><input id="rn" type="date" value="${pr0 ? pr0.need : ds(addDays(today(), 14))}"></div><div class="f"><label for="rt">Note</label><input id="rt" placeholder="Optional" value="${pr0 ? esc(pr0.note) : ''}"></div></div><div class="acts"><button class="btn g" data-act="preq-ok">Submit request</button><button class="btn" data-close="1">Cancel</button></div>`);
  }
  if (a === 'preq-ok') {
    const q = +$('#rq').value || 0; if (q <= 0) return toast('Quantity must be greater than 0', true);
    const ex = $('#rid').value && D.preqs.find(x => x.id === $('#rid').value);
    if (ex) { Object.assign(ex, {mat: $('#rm').value, qty: q, need: $('#rn').value || ex.need, note: $('#rt').value.trim()}); log(ex.id, 'Purchase request changed'); closeModal(); toast(`${ex.id} updated`); return render(); }
    const r = {id: nextNo('preq', 'PR'), date: ds(today()), mat: $('#rm').value, qty: q, need: $('#rn').value || ds(addDays(today(), 14)), note: $('#rt').value.trim(), by: role().name, state: 'Requested', po: ''};
    D.preqs.push(r); log(r.id, 'Purchase request submitted'); closeModal(); toast(`${r.id} submitted to Purchasing`); return go('preqs');
  }
  if (a === 'po-new') {
    if (state.role !== 'pur') return toast('Only Purchasing can create purchase orders', true);
    const r = d.pr ? D.preqs.find(x => x.id === d.pr) : null, m0 = r ? r.mat : D.materials[0].id;
    return modal(`<h3>${r ? 'Create PO from ' + esc(r.id) : 'New purchase order'}</h3><input type="hidden" id="opr" value="${r ? esc(r.id) : ''}"><div class="fields" style="grid-template-columns:1fr"><div class="f"><label for="om">Material</label><select id="om" ${r ? 'disabled' : ''}>${D.materials.map(m => `<option value="${m.id}" ${m.id === m0 ? 'selected' : ''}>${esc(m.name)} (${m.unit})</option>`).join('')}</select></div><div class="f"><label for="os">Supplier</label><select id="os">${D.suppliers.map(s => `<option value="${s.id}" ${s.id === mat(m0).sup ? 'selected' : ''}>${esc(s.name)} (${esc(s.cat)})</option>`).join('')}</select></div><div class="f"><label for="oq">Quantity</label><input id="oq" type="number" min="1" value="${r ? r.qty : 100}"></div><div class="f"><label for="op">Unit price (Rp)</label><input id="op" type="number" min="0" value="${mat(m0).price}"></div></div><div class="acts"><button class="btn g" data-act="po-ok">Issue PO</button><button class="btn" data-close="1">Cancel</button></div>`);
  }
  if (a === 'po-ok') {
    const r = D.preqs.find(x => x.id === $('#opr').value), q = +$('#oq').value || 0, pr = +$('#op').value || 0;
    if (q <= 0 || pr <= 0) return toast('Quantity and unit price must be greater than 0', true);
    const p = {id: nextNo('po', 'PO'), date: ds(today()), sup: $('#os').value, mat: r ? r.mat : $('#om').value, qty: q, price: pr, total: q * pr, pr: r ? r.id : '', state: 'Ordered', grn: '', bill: ''};
    D.porders.push(p); if (r) { r.state = 'Ordered'; r.po = p.id; } log(p.id, `PO issued to ${sup(p.sup).name}`);
    closeModal(); toast(`${p.id} issued to ${sup(p.sup).name}`); return go('porders');
  }
  if (a === 'po-receive') { if (state.role !== 'gudang') return toast('Only Inventory can receive goods', true); receivePO(D.porders.find(x => x.id === d.id)); return render(); }
  if (a === 'po-bill') { if (state.role !== 'fin') return toast('Only Finance can record supplier bills', true); billPO(D.porders.find(x => x.id === d.id)); return render(); }
  if (a === 'bill-pay') { if (state.role !== 'fin') return toast('Only Finance can pay supplier bills', true); payBill(D.bills.find(x => x.id === d.id)); return render(); }
  if (a === 'sup-new') return modal(`<h3>New supplier</h3><div class="fields" style="grid-template-columns:1fr"><div class="f"><label for="sn">Name</label><input id="sn"></div><div class="f"><label for="sc">Supplies</label><select id="sc"><option>Gold</option><option>Silver</option><option>Alloy</option><option>Gemstones</option><option>Other</option></select></div><div class="f"><label for="sp">Phone</label><input id="sp"></div><div class="f"><label for="st">Payment terms (days)</label><input id="st" type="number" min="0" value="30"></div></div><div class="acts"><button class="btn g" data-act="sup-ok">Save</button><button class="btn" data-close="1">Cancel</button></div>`);
  if (a === 'sup-ok') {
    const n = $('#sn').value.trim(); if (!n) return toast('Name is required', true);
    D.suppliers.push({id: 'S' + pad(D.suppliers.length + 1, 3), name: n, cat: $('#sc').value, phone: $('#sp').value || '-', termin: +$('#st').value || 0});
    closeModal(); toast('Supplier saved'); return render();
  }
});

document.addEventListener('change', e => {
  const t = e.target, so = state.view === 'so' ? curSO() : null;
  if (t.type === 'file') return t.dataset.scanup ? onScanUpload(t) : onFile(t);
  if (t.id === 'role') { state.role = t.value; toast('Role: ' + role().name); return render(); }
  if (t.id === 'pcu') { state.pos.cust = t.value; return render(); }
  if (t.id === 'dlSp' || t.id === 'dlDate') { state.dl = {sp: $('#dlSp').value, date: $('#dlDate').value || ds(today())}; return render(); }
  if (t.dataset.stdk) { D.stdCost[t.dataset.stdk] = +t.value || 0; toast('Standard cost updated'); return save(); }
  if (t.dataset.plk) { const [p, k] = t.dataset.plk.split('|'); D.pricelists.find(x => x.id === p).g[k] = +t.value || 0; toast('Price updated'); return save(); }
  if (!so) return;
  if (t.dataset.li != null) {
    const l = so.lines[+t.dataset.li], k = t.dataset.k;
    if (k === 'item') { delete l.ppg; delete l.ongkos; l.item = t.value; const s = D.serials.find(x => x.item === t.value && x.status === 'Available' && !so.lines.some(y => y.serial === x.id) && x.loc !== 'PRD'); if (s) { l.serial = s.id; l.berat = s.berat; l.mto = false; } else { l.serial = ''; l.mto = true; l.berat = item(t.value).bw; } }
    else if (k === 'serial') { if (t.value === '__mto') { l.serial = ''; l.mto = true; l.berat = item(l.item).bw; } else { l.serial = t.value; l.berat = ser(t.value).berat; l.mto = false; } }
    else l[k] = Math.max(0, +t.value || 0);
    return render();
  }
  if (t.dataset.k === 'custName') return pickCustomer(so, t.value, true);
  if (t.dataset.k) {
    const k = t.dataset.k; so[k] = k === 'termin' ? Math.max(0, Math.round(+t.value || 0)) : t.value;
    if (k === 'cust') { so.dch = custDch(t.value); so.pl = plForDch(so.dch); delete so.termin; }
    if (k === 'dch') so.pl = plForDch(t.value);
    if (k === 'branch') so.shipPt = shipFor(t.value);
    if (!['note', 'po'].includes(k)) render();
  }
});

// sold-to party combobox: pick an existing customer by name, or offer to create the typed one
function pickCustomer(so, val, final) {
  const v = val.trim(), c = D.customers.find(x => x.name.toLowerCase() === v.toLowerCase() || x.id.toLowerCase() === v.toLowerCase());
  if (c) { state.custTyped = ''; if (c.id !== so.cust) { so.cust = c.id; so.dch = custDch(c.id); so.pl = plForDch(so.dch); delete so.termin; } return render(); }
  if (!final) return;
  // no re-render here, so a click on "+ New customer" right after typing is not lost
  state.custTyped = v; const lnk = document.querySelector('#app [data-act="cust-new"]'); if (lnk) lnk.dataset.name = v;
  if (v) toast(`"${v}" is not a customer yet: click "+ New customer" to add it`);
}
document.addEventListener('change', e => { if (e.target.id === 'addItem') $('#addBtn').disabled = !e.target.value; });
document.addEventListener('input', e => { if (e.target.id === 'fc' && state.view === 'so') { const so = curSO(); if (so && D.customers.some(x => x.name.toLowerCase() === e.target.value.trim().toLowerCase())) pickCustomer(so, e.target.value, false); return; } });
document.addEventListener('input', e => { if (e.target.id === 'q') { state.q = e.target.value; const pos = e.target.selectionStart; render(); const q = $('#q'); q.focus(); q.setSelectionRange(pos, pos); } });
document.addEventListener('submit', e => {
  e.preventDefault(); if (e.target.id === 'loginF') return;
  if (e.target.id === 'scanF') { const v = $('#scan').value; $('#scan').value = ''; scanToCart(v); }
  if (e.target.id === 'pickF') { pickScan(D.dos.find(x => x.id === state.id), $('#pick').value); }
  if (e.target.id === 'trF') { state.q = $('#trq').value.trim(); render(); }
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
// chart tooltips: hover or keyboard focus on any [data-tip] mark
const tipShow = (el, x, y) => { const t = $('#tip'); t.innerHTML = el.dataset.tip; t.style.display = 'block'; const r = t.getBoundingClientRect(); t.style.left = Math.min(innerWidth - r.width - 8, x + 14) + 'px'; t.style.top = Math.max(8, y - r.height - 10) + 'px'; };
document.addEventListener('mousemove', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) tipShow(el, e.clientX, e.clientY); else $('#tip').style.display = 'none'; });
document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) { const r = el.getBoundingClientRect(); tipShow(el, r.left + r.width / 2, r.top); } });
document.addEventListener('focusout', () => { $('#tip').style.display = 'none'; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('#reset').addEventListener('click', () => { D = seed(); seedHistory(); seedPurchasing(); FILES = []; saveFiles(); state.pos = null; state.draft = null; toast('Sample data restored'); go('dashboard'); });

/* ================= boot ================= */
const SKEY = 'megah-erp-som-user';
function startSession(r) {
  state.role = r.id; state.pos = null; state.draft = null;
  try { sessionStorage.removeItem(SKEY); localStorage.removeItem(SKEY); ($('#remember').checked ? localStorage : sessionStorage).setItem(SKEY, r.id); } catch (e) {}
  document.body.classList.remove('out'); $('#uname').textContent = r.name;
  const home = HOME[r.id] || 'dashboard';
  go(location.hash && state.view !== 'dashboard' && can(state.view) ? state.view : home, state.id);
}
$('#loginF').addEventListener('submit', e => {
  e.preventDefault(); e.stopPropagation();
  const r = ROLES.find(x => x.u === $('#lu').value.trim().toLowerCase() && x.pw === $('#lp').value);
  if (!r) { $('#lerr').textContent = 'Incorrect username or password.'; return; }
  $('#lerr').textContent = ''; $('#lp').value = ''; startSession(r);
});
$('#logout').addEventListener('click', () => { try { sessionStorage.removeItem(SKEY); localStorage.removeItem(SKEY); } catch (e) {} closeModal(); document.body.classList.add('out'); state.view = 'dashboard'; state.id = null; try { history.replaceState(null, '', location.pathname); } catch (e) {} $('#lu').focus(); });
D = load();
if (!D || !D.serials) { D = seed(); seedHistory(); }
if (!D.suppliers) seedPurchasing();
// fill letterhead and customer addresses into data saved before they existed
D.org.cc = {...COMPANY, ...D.org.cc}; D.org.dch.forEach(d => { if (!d.pl) d.pl = d.id === '20' ? 'RES' : 'RET'; }); D.customers.forEach(c => { if (c.addr == null) c.addr = CUST_ADDR[c.id] || ''; });
const h = location.hash.slice(1);
if (h) { const base = h.split('-')[0]; if (VIEWS_OK.has(h)) state.view = h; else if (['so', 'do', 'inv'].includes(base)) { const id = h.slice(base.length + 1); const coll = base === 'so' ? D.sos : base === 'do' ? D.dos : D.invoices; const f = coll.find(x => x.id.replace(/[^A-Za-z0-9]/g, '-') === id); if (f) { state.view = base; state.id = f.id; } } }
let saved = null; try { saved = sessionStorage.getItem(SKEY) || localStorage.getItem(SKEY); } catch (e) {}
$('#forgot').addEventListener('click', e => { e.preventDefault(); toast('Please contact your system administrator to reset your password.'); });
const sr = ROLES.find(r => r.id === saved);
if (sr) { state.role = sr.id; document.body.classList.remove('out'); $('#uname').textContent = sr.name; render(); } else { $('#lu').focus(); }
