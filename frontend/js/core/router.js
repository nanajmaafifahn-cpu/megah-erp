/* ================= state & routing ================= */
const state = {role: 'sales', view: 'dashboard', id: null, q: '', draft: null, pos: null};
const MENUS = [
  {id: 'som', label: 'Sales Order Management', sub: [['dashboard', 'Dashboard'], ['inquiries', 'Inquiries'], ['quotations', 'Quotations'], ['orders', 'Sales Orders'], ['approvals', 'Approvals'], ['duelist', 'Delivery Due List'], ['billing', 'Billing Due List'], ['invoices', 'Invoices'], ['memos', 'Credit & Debit Memos'], ['customers', 'Customers'], ['pos', 'POS Cashier'], ['sessions', 'Cashier Sessions'], ['posorders', 'POS Transactions'], ['salesrep', 'Sales Analysis'], ['pricelist', 'Pricelist'], ['rules', 'Sales Rules'], ['org', 'Organization Structure']]},
  {id: 'ppc', label: 'Production Planning', sub: [['mto', 'Production Requests (MTO)'], ['spk', 'Work Orders (SPK)']]},
  {id: 'stk', label: 'Inventory', sub: [['stock', 'Stock Report'], ['deliveries', 'Outbound Deliveries'], ['gis', 'Goods Issues'], ['trace', 'FG Serial Trace'], ['products', 'FG Products'], ['materials', 'Raw Materials'], ['locations', 'Locations & Branches']]},
  {id: 'fin', label: 'Finance', sub: [['payments', 'Incoming Payments'], ['journal', 'Journal Entries'], ['ledger', 'Trial Balance'], ['aging', 'AR Aging']]},
  {id: 'pur', label: 'Purchasing', sub: [['purchasing', 'Overview'], ['preqs', 'Purchase Requests'], ['porders', 'Purchase Orders'], ['grns', 'Goods Receipts'], ['bills', 'Supplier Bills'], ['suppliers', 'Suppliers']]}];
const VMAP = {so: 'som', do: 'stk', inv: 'som'};
const VSUB = {so: 'orders', do: 'deliveries', inv: 'invoices'};
const ICONS = {
  som: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>',
  ppc: '<path d="M3 21V10l5 3V10l5 3V6l8 4v11z"/><path d="M7 17h2M12 17h2M17 17h1"/>',
  stk: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  fin: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  pur: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h12L22 7H6.2"/>'};
const menuOf = v => MENUS.find(m => m.id === VMAP[v]) || MENUS.find(m => m.id === v || (m.sub || []).some(s => s[0] === v)) || MENUS[0];
const VIEWS_OK = new Set(['dashboard', 'so', 'do', 'inv', 'mto-form', ...MENUS.flatMap(m => (m.sub || []).map(s => s[0]))]);
// which features each stakeholder sees; document detail pages (so/do/inv) open from links for everyone
const ACCESS = {
  sales: ['dashboard', 'inquiries', 'quotations', 'orders', 'duelist', 'billing', 'invoices', 'memos', 'customers', 'pos', 'sessions', 'posorders', 'salesrep', 'org', 'stock', 'deliveries', 'trace', 'products'],
  sup: ['dashboard', 'inquiries', 'quotations', 'orders', 'approvals', 'duelist', 'billing', 'invoices', 'memos', 'customers', 'pos', 'sessions', 'posorders', 'salesrep', 'pricelist', 'rules', 'org', 'stock', 'deliveries', 'trace', 'aging'],
  ppic: ['mto', 'spk', 'stock', 'trace', 'products', 'materials', 'purchasing', 'preqs', 'porders'],
  gudang: ['stock', 'deliveries', 'gis', 'trace', 'products', 'materials', 'locations', 'mto', 'purchasing', 'porders', 'grns'],
  fin: ['payments', 'invoices', 'memos', 'journal', 'ledger', 'aging', 'orders', 'posorders', 'customers', 'salesrep', 'org', 'purchasing', 'porders', 'bills', 'suppliers'],
  pur: ['purchasing', 'preqs', 'porders', 'grns', 'bills', 'suppliers', 'materials', 'stock']};
const HOME = {sales: 'dashboard', sup: 'approvals', ppic: 'mto', gudang: 'stock', fin: 'payments', pur: 'purchasing'};
const can = v => ['so', 'do', 'inv', 'mto-form'].includes(v) || (ACCESS[state.role] || []).includes(v);
const visMenus = () => MENUS.map(m => ({...m, sub: (m.sub || []).filter(([v]) => can(v))})).filter(m => m.sub.length);
const sells = () => ['sales', 'sup'].includes(state.role);

function go(view, id = null) { state.view = view; state.id = id; state.q = ''; state.custTyped = ''; if (view !== 'so') state.draft = null; const h = id ? `${view}-${String(id).replace(/[^A-Za-z0-9]/g, '-')}` : view; try { history.replaceState(null, '', '#' + h); } catch (e) {} render(); window.scrollTo(0, 0); }

function renderNav() {
  const menus = visMenus(), want = menuOf(state.view).id;
  const cur = menus.find(m => m.id === want) || menus[0];
  const curV = state.view === 'so' ? KLIST[kindOf(curSO())] : VSUB[state.view] || state.view;
  const subs = m => (m.sub || []).map(([v, l]) => `<button data-v="${v}" class="${curV === v ? 'on' : ''}">${l}</button>`).join('');
  $('#nav').innerHTML = menus.map(m => `<button data-m="${m.id}" class="${m === cur ? 'on' : ''}" aria-expanded="${m === cur}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[m.id] || ''}</svg><span>${m.label}</span></button>${m === cur ? `<div class="subnav">${subs(m)}</div>` : ''}`).join('');
  $('#sub').innerHTML = subs(cur);
  $('#sub').style.display = '';
}

const CP = (title, right = '', crumbs = []) => `<div class="cp"><div class="crumb">${crumbs.map(([t, v]) => `<a data-go="${v}">${esc(t)}</a> / `).join('')}${title}</div>${right}</div>`;
const SR = ph => `<input class="search" id="q" placeholder="${ph}" value="${esc(state.q)}" aria-label="Search">`;
const tagState = s => {
  const m = {'Ordered': 'i', 'Received': 'i', 'Billed': 'w', 'Closed': 'ok', 'Low stock': 'b', 'OK': 'ok', 'In Progress': 'i','Draft': '','Quotation Sent': 'i', 'Pending Approval': 'w', 'Sales Order': 'ok', 'Done': 'ok', 'Cancelled': 'b', 'Rejected': 'b', 'Ready to Pick': 'w', 'Picked': 'i', 'Goods Issued': 'ok', 'Delivered': 'ok', 'Partially delivered': 'i', 'Not delivered': 'w', 'Partially billed': 'i', 'Quoted': 'ok', 'Posted': 'ok', 'Not billed': 'w', 'Unpaid': 'w', 'Partial': 'i', 'Paid': 'ok', 'Requested': 'w', 'In Production': 'i', 'Production Done': 'ok', 'Available': 'ok', 'Reserved': 'w', 'Sold': 'i', 'Open': 'ok', 'Closed': ''};
  return `<span class="tag ${m[s] ?? ''}">${esc(s)}</span>`;
};
const flt = (rows, f) => { const q = state.q.toLowerCase(); return q ? rows.filter(r => f(r).toLowerCase().includes(q)) : rows; };
