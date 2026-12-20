/* ================= master & seed data ================= */
const ROLES = [
  {id: 'sales', name: 'Sales', branch: 'HO', u: 'sales', pw: 'sales123'},
  {id: 'sup', name: 'Sales Supervisor', branch: 'HO', u: 'supervisor', pw: 'super123'},
  {id: 'ppic', name: 'Production Planning', branch: 'HO', u: 'ppic', pw: 'ppic123'},
  {id: 'gudang', name: 'Inventory', branch: 'HO', u: 'inventory', pw: 'inventory123'},
  {id: 'fin', name: 'Finance', branch: 'HO', u: 'finance', pw: 'finance123'},
  {id: 'pur', name: 'Purchasing', branch: 'HO', u: 'purchasing', pw: 'purchasing123'},
];
const KEY = 'megah-erp-som-v3';
// letterhead data for printed documents (sample company data for the course project)
const COMPANY = {id: '1000', name: 'PT Megah Abadi', cur: 'IDR', addr: 'Jl. Kemang Raya No. 18, Jakarta Selatan 12730', phone: '(021) 555-0188', email: 'sales@megahabadi.co.id', npwp: '01.234.567.8-012.000'};
const CUST_ADDR = {C001: '', C002: 'Jl. Pasar Baru No. 45, Jakarta Pusat 10710', C003: 'Jl. Pemuda No. 112, Semarang 50132', C004: 'Jl. Otto Iskandardinata No. 77, Bandung 40251', C005: 'Jl. Bintaro Utama 3 No. 9, Tangerang Selatan 15225', C006: 'Jl. Raya Darmo No. 30, Surabaya 60264'};

function seed() {
  const D = {seq: {}, logs: []};
  D.branches = [
    {id: 'HO', name: 'Head Office'}, {id: 'TP', name: 'Main Store'},
    {id: 'CB', name: 'Bandung Branch'}, {id: 'CS', name: 'Surabaya Branch'}, {id: 'EV', name: 'Exhibition Event'}];
  D.locations = [
    {id: 'PRD', name: 'Factory / FG QC', type: 'Production', branch: 'HO'},
    {id: 'WFG', name: 'Finished Goods Warehouse', type: 'Warehouse', branch: 'HO'},
    {id: 'L-TP', name: 'Main Store Display', type: 'Marketing', branch: 'TP'},
    {id: 'L-CB', name: 'Bandung Branch Display', type: 'Marketing', branch: 'CB'},
    {id: 'L-CS', name: 'Surabaya Branch Display', type: 'Marketing', branch: 'CS'},
    {id: 'L-EV', name: 'Exhibition Event Stock', type: 'Marketing', branch: 'EV'}];
  D.kadar = ['24K', '22K', '18K', '17K', 'Silver 925'];
  D.pricelists = [
    {id: 'RET', name: 'Retail Price', tipe: 'Retail', g: {'24K': 1450000, '22K': 1330000, '18K': 1090000, '17K': 1030000, 'Silver 925': 21000}},
    {id: 'RES', name: 'Reseller Price', tipe: 'Reseller', g: {'24K': 1395000, '22K': 1280000, '18K': 1045000, '17K': 985000, 'Silver 925': 18500}}];
  D.rules = {maxNoApproval: 50000000, maxDisc: 5, creditBlock: true, ppn: 11, leadDays: 7, autoDlv: false};
  // SAP-style organizational structure: company code > sales organization > distribution channel / division
  D.org = {cc: {...COMPANY},
    sorg: [{id: '1000', name: 'Sales Org Indonesia', cc: '1000'}],
    dch: [{id: '10', name: 'Retail (store & walk-in)', pl: 'RET'}, {id: '20', name: 'Reseller / wholesale', pl: 'RES'}, {id: '30', name: 'Exhibition / event', pl: 'RET'}],
    div: [{id: '00', name: 'Cross-division'}, {id: '01', name: 'Gold jewelry'}, {id: '02', name: 'Silver jewelry'}]};
  D.shipPts = [{id: '1000', name: 'Shipping Point Jakarta HO', branch: 'HO'}, {id: '1100', name: 'Shipping Point Main Store', branch: 'TP'},
    {id: '1200', name: 'Shipping Point Bandung', branch: 'CB'}, {id: '1300', name: 'Shipping Point Surabaya', branch: 'CS'}];
  // standard cost per gram (material + labour), used to value goods issues
  D.stdCost = {'24K': 1290000, '22K': 1180000, '18K': 960000, '17K': 905000, 'Silver 925': 15500};
  D.coa = [
    {id: '1110', name: 'Cash on hand', type: 'Asset'}, {id: '1120', name: 'Bank', type: 'Asset'}, {id: '1130', name: 'Cash clearing (EDC)', type: 'Asset'},
    {id: '1200', name: 'Accounts receivable – customers', type: 'Asset'}, {id: '1310', name: 'Finished goods inventory', type: 'Asset'},
    {id: '2110', name: 'Output VAT (PPN Keluaran)', type: 'Liability'},
    {id: '4100', name: 'Sales revenue', type: 'Revenue'}, {id: '4150', name: 'Sales deductions (discounts)', type: 'Revenue'}, {id: '4160', name: 'Sales returns & allowances', type: 'Revenue'},
    {id: '5100', name: 'Cost of goods sold', type: 'Expense'}, {id: '5200', name: 'Free-of-charge deliveries expense', type: 'Expense'}];
  D.journals = []; D.gis = []; D.memos = []; D.proformas = [];
  D.customers = [
    {id: 'C001', name: 'Walk-in Customer', tipe: 'Retail', phone: '-', limit: 0, termin: 0, branch: 'TP'},
    {id: 'C002', name: 'Toko Mas Sinar Jaya', tipe: 'Reseller', phone: '0812-2233-4410', limit: 250000000, termin: 30, branch: 'HO'},
    {id: 'C003', name: 'CV Permata Indah', tipe: 'Reseller', phone: '0813-5566-1020', limit: 150000000, termin: 30, branch: 'HO'},
    {id: 'C004', name: 'Toko Emas Cahaya Baru', tipe: 'Reseller', phone: '0817-4400-9921', limit: 80000000, termin: 14, branch: 'CB'},
    {id: 'C005', name: 'Mrs. Lestari Wulandari', tipe: 'Retail', phone: '0821-7788-3301', limit: 20000000, termin: 7, branch: 'TP'},
    {id: 'C006', name: 'Mr. Hendra Gunawan', tipe: 'Retail', phone: '0856-1122-8890', limit: 0, termin: 0, branch: 'CS'}];
  D.customers.forEach(c => c.addr = CUST_ADDR[c.id] || '');
  D.items = [
    {id: 'FG-CC18-01', name: 'Solitaire Ring', cat: 'Ring', fam: 'Solitaire', kadar: '18K', ongkos: 450000, bw: 3.2},
    {id: 'FG-CC22-02', name: 'Classic Plain Ring', cat: 'Ring', fam: 'Plain', kadar: '22K', ongkos: 250000, bw: 4.1},
    {id: 'FG-KL17-01', name: 'Italian Chain Necklace', cat: 'Necklace', fam: 'Chain', kadar: '17K', ongkos: 600000, bw: 8.5},
    {id: 'FG-KL24-02', name: 'Heart Pendant Necklace', cat: 'Necklace', fam: 'Pendant', kadar: '24K', ongkos: 750000, bw: 6.0},
    {id: 'FG-GL18-01', name: 'Engraved Bangle', cat: 'Bracelet', fam: 'Bangle', kadar: '18K', ongkos: 900000, bw: 12.4},
    {id: 'FG-GL17-02', name: 'Nori Chain Bracelet', cat: 'Bracelet', fam: 'Chain', kadar: '17K', ongkos: 500000, bw: 7.3},
    {id: 'FG-AT18-01', name: 'Gemstone Stud Earrings', cat: 'Earrings', fam: 'Gemstone', kadar: '18K', ongkos: 380000, bw: 2.1},
    {id: 'FG-LT22-01', name: 'Initial Pendant', cat: 'Pendant', fam: 'Initial', kadar: '22K', ongkos: 300000, bw: 2.6},
    {id: 'FG-CP92-01', name: 'Silver Gemstone Ring', cat: 'Ring', fam: 'Gemstone', kadar: 'Silver 925', ongkos: 85000, bw: 5.0},
    {id: 'FG-GP92-02', name: 'Silver Chain Bracelet', cat: 'Bracelet', fam: 'Chain', kadar: 'Silver 925', ongkos: 95000, bw: 11.0}];
  // serials with SPK link
  D.spks = []; D.serials = [];
  const locs = ['WFG', 'WFG', 'L-TP', 'L-TP', 'L-CB', 'L-CS', 'L-EV', 'PRD'];
  let spkN = 1;
  D.items.forEach((it, ii) => {
    const spk = {id: `SPK-2611-${pad(spkN++, 3)}`, item: it.id, qty: 6, status: 'Done', created: ds(addDays(today(), -40 + ii))};
    const spk2 = {id: `SPK-2612-${pad(spkN++, 3)}`, item: it.id, qty: 4, status: 'Done', created: ds(addDays(today(), -12 + ii % 5))};
    D.spks.push(spk, spk2);
    for (let k = 0; k < 8; k++) {
      const w = +(it.bw * (0.93 + ((ii * 7 + k * 13) % 15) / 100)).toFixed(2);
      D.serials.push({id: `${it.id.replace('FG-', '')}-${pad(ii * 10 + k + 1)}`, item: it.id, kadar: it.kadar, berat: w,
        spk: k < 5 ? spk.id : spk2.id, loc: locs[(k + ii) % locs.length], status: 'Available', ref: ''});
    }
  });
  D.sos = []; D.dos = []; D.invoices = []; D.payments = []; D.prs = []; D.sessions = []; D.posOrders = [];
  return D;
}

let D;
function save() { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} }
function load() { try { const s = localStorage.getItem(KEY); if (s) return JSON.parse(s); } catch (e) {} return null; }

const nextNo = (p, prefix) => { D.seq[p] = (D.seq[p] || 0) + 1; return `${prefix}/${new Date().getFullYear()}/${pad(D.seq[p], 4)}`; };
const role = () => ROLES.find(r => r.id === state.role);
const log = (doc, msg, serials) => D.logs.push({t: Date.now(), doc, msg, user: role().name, serials: serials || []});
const cust = id => D.customers.find(c => c.id === id) || {};
const item = id => D.items.find(i => i.id === id) || {};
const ser = id => D.serials.find(s => s.id === id);
const loc = id => D.locations.find(l => l.id === id) || {};
const br = id => D.branches.find(b => b.id === id) || {};
const plFor = c => D.pricelists.find(p => p.tipe === (cust(c).tipe || 'Retail')) || D.pricelists[0];
const pricePerGram = (plId, kadar) => (D.pricelists.find(p => p.id === plId) || D.pricelists[0]).g[kadar] || 0;
const ovr = v => v != null && v !== '';
const linePpg = (l, plId) => ovr(l.ppg) ? +l.ppg : pricePerGram(plId, item(l.item).kadar);
const lineFee = l => ovr(l.ongkos) ? +l.ongkos : (+item(l.item).ongkos || 0);
const lineCalc = (l, plId) => { const base = (+l.berat || 0) * linePpg(l, plId) + lineFee(l) * (+l.qty || 1); return {base, sub: base * (1 - (+l.disc || 0) / 100)}; };
// discount against the list price: line discount plus any manual price / making-fee reduction
const effDisc = (l, plId) => { const it = item(l.item), list = (+l.berat || 0) * pricePerGram(plId, it.kadar) + (+it.ongkos || 0) * (+l.qty || 1); return list > 0 ? Math.max(0, Math.round((1 - lineCalc(l, plId).sub / list) * 1000) / 10) : 0; };
const soTotal = so => so.lines.reduce((a, l) => a + lineCalc(l, so.pl).sub, 0);
const bal = i => i.total - i.paid - (i.credit || 0);
const live = i => i.state !== 'Cancelled';
const arOpen = cid => D.invoices.filter(i => i.cust === cid && live(i)).reduce((a, i) => a + Math.max(0, bal(i)), 0);
const availBy = itemId => { const m = {}; D.serials.filter(s => s.item === itemId && s.status === 'Available').forEach(s => m[s.loc] = (m[s.loc] || 0) + 1); return m; };

/* ---------- sales document types, tax, org structure, accounting ---------- */
const KIND = {INQ: 'Inquiry', QUO: 'Quotation', SO: 'Sales Order'};
const KLIST = {INQ: 'inquiries', QUO: 'quotations', SO: 'orders'};
const KNUM = {INQ: ['inq', 'IN'], QUO: ['quo', 'QT'], SO: ['so', 'SO']};
const kindOf = s => (s && s.kind) || 'SO';
const SALE_LOCS = ['WFG', 'L-TP', 'L-CB', 'L-CS', 'L-EV'];
const taxOf = net => Math.round((+net || 0) * (+D.rules.ppn || 0) / 100);
const soTax = so => taxOf(soTotal(so));
const soGross = so => Math.round(soTotal(so)) + soTax(so);
const soBase = so => so.lines.reduce((a, l) => a + lineCalc(l, so.pl).base, 0);
// payment terms: per-document override, else the customer master
const soTerm = so => so.termin != null && so.termin !== '' ? +so.termin : (cust(so.cust).termin || 0);
const custDch = c => cust(c).dch || (cust(c).tipe === 'Reseller' ? '20' : '10');
const plForDch = dch => (D.org.dch.find(d => d.id === dch) || {}).pl || (dch === '20' ? 'RES' : 'RET');
const shipFor = b => (D.shipPts.find(p => p.branch === b) || D.shipPts[0]).id;
const shp = id => D.shipPts.find(p => p.id === id) || {name: id || '–'};
const orgName = (k, id) => ((D.org[k] || []).find(x => x.id === id) || {}).name || id || '–';
const salesArea = so => `${so.sorg || '1000'} / ${so.dch || custDch(so.cust)} / ${so.div || '00'}`;
const costOf = s => Math.round((+s.berat || 0) * (D.stdCost[s.kadar] || 0));
const accName = a => (D.coa.find(x => x.id === a) || {}).name || a;
const PAYACC = {Cash: '1110', Transfer: '1120', Giro: '1120', EDC: '1130'};
const doc = id => D.sos.find(x => x.id === id);
const dlv = id => D.dos.find(x => x.id === id);
const invOf = id => D.invoices.find(x => x.id === id);
const at0 = at => at ? new Date(at) : today();
// post a balanced accounting document (amounts are whole rupiah)
function post(ref, at, text, lines) {
  const L = lines.map(l => ({acc: l.acc, dr: Math.round(l.dr || 0), cr: Math.round(l.cr || 0)})).filter(l => l.dr || l.cr);
  if (!L.length) return null;
  const je = {id: nextNo('je', 'JE'), cc: D.org.cc.id, date: ds(at0(at)), ref, text, lines: L, user: role().name};
  D.journals.push(je); return je;
}
const setInvState = i => { if (!live(i)) return; const b = bal(i); i.state = b <= 1 ? 'Paid' : (i.paid || i.credit) ? 'Partial' : 'Unpaid'; };
// confirmed delivery date: the requested date, pushed back while MTO production is still open
const confDate = so => { const r = so.reqDate || so.date; const mto = D.prs.filter(p => p.so === so.id && p.state !== 'Production Done').map(p => p.need); return [r, ...mto].sort().pop(); };
const openLines = so => so.lines.map((l, i) => ({so, l, i})).filter(x => x.l.serial && !x.l.do);
const doNet = d => d.lines.reduce((a, dl) => { const so = doc(dl.so); return a + (so && dl.li >= 0 ? Math.round(lineCalc(so.lines[dl.li], so.pl).sub) : 0); }, 0);
// revenue rows (net of PPN): live invoices and debit memos, minus credit memos
const salesRows = () => [
  ...D.invoices.filter(live).map(i => ({date: i.date, cust: i.cust, net: i.net ?? i.total, so: i.so, pos: i.pos, lines: i.lines})),
  ...D.memos.map(m => { const i = invOf(m.inv) || {}; return {date: m.date, cust: m.cust, net: -m.net, so: i.so, pos: i.pos, lines: m.lines.map(l => ({...l, sub: -l.sub}))}; })];
const rowBranch = r => r.so ? (doc(r.so) || {}).branch : (D.posOrders.find(p => p.id === r.pos) || {}).branch;
const catOf = l => item(l.item).cat || 'Other charges';

/* ---------- historical demo transactions so dashboard is alive ---------- */
function seedHistory() {
  const saved = state.role; state.role = 'sales';
  const used = new Set();
  const pick = (itemId, locs) => { const f = D.serials.find(s => s.item === itemId && s.status === 'Available' && locs.includes(s.loc) && !used.has(s.id)); if (f) used.add(f.id); return f; };
  const mk = (kind, c, b, days, lines, opts = {}) => {
    const dch = custDch(c), d0 = addDays(today(), -days);
    const so = {id: nextNo(...KNUM[kind]), kind, cust: c, branch: b, sorg: '1000', dch, div: '00', shipPt: shipFor(b), reqDate: ds(addDays(d0, D.rules.leadDays)), po: opts.po || '', pl: plForDch(dch), date: ds(d0), user: ROLES[0].name, state: kind === 'INQ' ? 'Open' : 'Draft', lines: [], ref: '', approvedBy: '', note: opts.note || ''};
    lines.forEach(([it, disc]) => { const s = pick(it, ['WFG', 'L-TP', 'L-CB', 'L-CS']); if (s) so.lines.push({item: it, serial: s.id, berat: s.berat, qty: 1, disc: disc || 0}); });
    D.sos.push(so); log(so.id, `${KIND[kind]} created`); return so;
  };
  // full chain: inquiry > quotation > sales order > delivery > goods issue > invoice > payment
  const chain = (c, b, days, lines, opts = {}) => {
    const d0 = addDays(today(), -days), inq = opts.inq ? mk('INQ', c, b, days + 2, lines) : null;
    let quo;
    if (inq) { quo = copyDoc(inq, 'QUO', addDays(today(), -days - 1)); inq.state = 'Quoted'; }
    else quo = mk('QUO', c, b, days + 1, lines);
    quo.state = 'Quotation Sent';
    const so = copyDoc(quo, 'SO', d0); quo.state = 'Ordered'; so.po = opts.po || `PO-${c}-${pad(days, 2)}`;
    if (opts.pending) { so.state = 'Pending Approval'; log(so.id, 'Submitted for approval: total exceeds limit'); return so; }
    so.approvedBy = opts.appr ? 'Sales Supervisor' : ''; confirmSO(so, true, d0);
    if (!opts.deliver) return so;
    const idx = opts.partial ? [0] : so.lines.map((_, i) => i);
    const d = createDelivery({type: 'Standard', cust: c, shipPt: so.shipPt, refs: idx.map(i => ({so, i})), at: addDays(d0, 1)}, true);
    d.lines.forEach(l => l.ok = true); d.state = 'Picked'; postGI(d, addDays(d0, 1), true);
    if (!opts.bill) return so;
    const inv = createInvoice([d], addDays(d0, 1), true);
    if (opts.pay) payInvoice(inv, opts.pay === 'part' ? Math.round(inv.total / 2) : inv.total, 'Transfer', true, addDays(d0, 3));
    return so;
  };
  chain('C002', 'HO', 24, [['FG-KL17-01'], ['FG-GL18-01', 2]], {inq: true, deliver: true, bill: true, pay: true});
  chain('C003', 'HO', 18, [['FG-CC18-01'], ['FG-AT18-01']], {deliver: true, bill: true, pay: true});
  const s3 = chain('C004', 'CB', 9, [['FG-GL17-02'], ['FG-LT22-01']], {deliver: true, bill: true, partial: true, pay: 'part'});
  const i3 = D.invoices.find(i => i.so === s3.id);
  if (i3) creditMemo(i3, [0], 5, 'Price complaint / damaged goods', false, addDays(today(), -6), true);
  chain('C002', 'HO', 4, [['FG-KL24-02'], ['FG-CC22-02']], {deliver: true});
  chain('C003', 'HO', 2, [['FG-GL18-01'], ['FG-KL17-01'], ['FG-KL24-02'], ['FG-GL18-01'], ['FG-KL17-01']], {pending: true});
  chain('C005', 'TP', 1, [['FG-CC18-01']], {});
  mk('QUO', 'C006', 'CS', 0, [['FG-AT18-01']]);
  const inq = mk('INQ', 'C004', 'CB', 0, [['FG-KL24-02']], {note: 'Customer asked by phone for a 24K pendant necklace'});
  // MTO example
  const mto = {id: nextNo('so', 'SO'), kind: 'SO', cust: 'C002', branch: 'HO', sorg: '1000', dch: '20', div: '01', shipPt: '1000', reqDate: ds(addDays(today(), 25)), po: 'PO-SJ-CUSTOM', pl: 'RES', date: ds(addDays(today(), -3)), user: ROLES[0].name, state: 'Draft', ref: '', approvedBy: '', note: 'Custom design with initials "SJ"',
    lines: [{item: 'FG-LT22-01', serial: '', berat: 3.0, qty: 1, disc: 0, mto: true}]};
  D.sos.push(mto); log(mto.id, 'Sales order created (custom design)'); confirmSO(mto, true, addDays(today(), -3));
  // POS history
  [['TP', 6, ['FG-CC22-02']], ['CB', 5, ['FG-CP92-01', 'FG-GP92-02']], ['CS', 3, ['FG-GL17-02']], ['TP', 2, ['FG-AT18-01']], ['EV', 1, ['FG-CP92-01']], ['CB', 0, ['FG-GP92-02']]].forEach(([b, days, its]) => {
    const l = D.locations.find(x => x.branch === b && x.type === 'Marketing');
    const lines = its.map(it => pick(it, [l.id])).filter(Boolean).map(s => ({serial: s.id, item: s.item, berat: s.berat, disc: 0}));
    if (lines.length) posCheckout({branch: b, loc: l.id, cust: 'C001', lines, method: 'Cash', sessionId: null, date: addDays(today(), -days)}, true);
  });
  D.logs.forEach(l => l.t -= 3600000); state.role = saved;
}
