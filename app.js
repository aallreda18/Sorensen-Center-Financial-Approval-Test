/*
 * Sorensen Center Financial Approvals
 * Demo identities below are temporary, browser-only test profiles. Remove DEMO_ACCOUNTS
 * and the demoAccount UI after testing; real accounts use Supabase Auth + database RLS.
 */
const SUPABASE_URL = 'https://ahoqlvdnboibvkkkwtmf.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_mA92N1W7xqtfZVAcjYuvxg_MYacVNcr';
const TABLE = 'financial_approval_requests';
const TEAM_LIST = ['Admin', 'Leadership Experiences', 'Communications', 'Evaluation', 'Leader Development', 'Leadership Community'];
const CLASS_CODES = {
  Admin: ['47800 — Administration General Operations','47801 — General Operations Wages','47802 — Office Events','47803 — Student Employee Meetings','47804 — Employee Appreciation','47805 — Professional Development'],
  Communications: ['47810 — Communications General Operations','47811 — Communications Wages','47812 — Equipment','47813 — Software & Subscriptions','47814 — Supplies','47815 — Printing & Shipping','47816 — Advertising and Promotion','47817 — Professional Services & Contract Labor'],
  Evaluation: ['47820 — Evaluation General Operations','47821 — Evaluation Wages'],
  'Leadership Community': ['47830 — Leadership Community General Operations','47831 — Leadership Community Wages','47832 — Fellows','47833 — Research Community General Operations','47839 — Teaching Community General Operations','47844 — Leadership Practice Community General Operations','47849 — Experiential Learning Community General Operations','47851 — Post Devotional Discussion','47852 — Leadership & the Scriptures','47853 — Students for Understanding','47854 — Student Engagement Community General Operations','47855 — Dating Initiatives','47856 — Sorensen Center Alumni Association','47857 — Campus Conversations'],
  'Leader Development': ['47860 — Leader Development General Operations','47861 — Leader Development Wages','47862 — Educational Assessments','47863 — Leader Development Events','47864 — Faculty & Staff Coach Programs'],
  'Leadership Experiences': ['47880 — Leadership Experiences General Operations','47881 — Leadership Experiences Wages','47882 — Annual Event #1 (Lead with Light)','47883 — Annual Event #2 (David E. Verla A. Awards)','47884 — Annual Event #3 (Art Showcase)','47885 — Annual Event #4 (Leading By Faith)','47886 — Annual Event #5 (Sorensen Awards Gala)','47887 — Annual Event #6 (Ensign)','47888 — Annual Event #7 (BYU-I)','47889 — Annual Event #8 (BYU-H)','47890 — Annual Event #9 (ACNSL)']
};
const DEMO_ACCOUNTS = {
  student: { id: 'demo-jordan', name: 'Jordan Davis', role: 'Student Employee', team: 'Admin', title: 'Student Employee · Admin', initials: 'JD' },
  supervisor: { id: 'demo-cameron', name: 'Cameron Lee', role: 'Supervisor', team: 'Leadership Experiences', title: 'Supervisor · Leadership Experiences', initials: 'CL' },
  admin: { id: 'demo-taylor', name: 'Taylor Grant', role: 'Admin Team', team: 'Admin', title: 'Admin Team · All teams', initials: 'TG' }
};
const demoRequests = [
  { id:'d1', name:'Office stationery', vendor:'Office Depot', team:'Admin', requester:'Jordan Davis', userId:'demo-jordan', date:'2026-12-09', eventDate:'2026-12-18', amount:76.12, status:'approved', adminStatus:'in_progress', receipt:'Received', description:'Notebooks, pens, and folders for the student employee work area.', quantity:1, classCode:'47800 — Administration General Operations', participants:'Office Use' },
  { id:'d2', name:'Student employee meeting lunch', vendor:'CougarEat', team:'Admin', requester:'Priya Shah', userId:'demo-priya', date:'2026-12-11', eventDate:'2026-12-19', amount:148.75, status:'pending', adminStatus:'in_progress', receipt:'Not received', description:'Lunch for the monthly Admin team student employee meeting.', quantity:12, classCode:'47803 — Student Employee Meetings', participants:'Admin team' },
  { id:'d3', name:'Art Showcase refreshments', vendor:'Catering by Carly', team:'Leadership Experiences', requester:'Maya Chen', userId:'demo-maya', date:'2026-12-15', eventDate:'2026-12-20', amount:486.25, status:'pending', adminStatus:'in_progress', receipt:'Not received', description:'Refreshments for volunteers staffing the Art Showcase booth.', quantity:6, classCode:'47884 — Annual Event #3 (Art Showcase)', participants:'45', recipients:'More than 12' },
  { id:'d4', name:'Lead with Light workshop materials', vendor:'BYU Store', team:'Leadership Experiences', requester:'Cameron Lee', userId:'demo-cameron', date:'2026-12-14', eventDate:'2026-12-22', amount:214.80, status:'approved', adminStatus:'in_progress', receipt:'Not received', description:'Workshop supplies for the Lead with Light student event.', quantity:18, classCode:'47882 — Annual Event #1 (Lead with Light)', participants:'35' },
  { id:'d5', name:'Student research printing', vendor:'Print & Mail', team:'Evaluation', requester:'Jordan Davis', userId:'demo-jordan', date:'2026-12-12', eventDate:'2026-12-23', amount:138.50, status:'requires_edits', adminStatus:'in_progress', receipt:'Not received', description:'Print copies of the student evaluation packet.', quantity:40, classCode:'47820 — Evaluation General Operations', participants:'40' },
  { id:'d6', name:'Community dinner', vendor:'Domino’s Pizza', team:'Leadership Community', requester:'Mei Kim', userId:'demo-mei', date:'2026-12-10', eventDate:'2026-12-21', amount:192.40, status:'reconciled', adminStatus:'reconciled', receipt:'Received', description:'Dinner for the Leadership Community planning group.', quantity:4, classCode:'47830 — Leadership Community General Operations', participants:'10', recipients:'Alex Kim, Riley Jones, Mei Kim, Sam Lee, Chris Park, Taylor Reed, Drew Hall, Jamie West, Casey Lin, Morgan Cole' },
  { id:'d7', name:'Gala event banners', vendor:'Wasatch Print', team:'Communications', requester:'Taylor Grant', userId:'demo-taylor', date:'2026-12-08', eventDate:'2026-12-26', amount:675.00, status:'approved', adminStatus:'in_progress', receipt:'Received', description:'Branded banners for the Sorensen Awards Gala.', quantity:3, classCode:'47816 — Advertising and Promotion', participants:'200' },
  { id:'d9', name:'Student employee meeting supplies', vendor:'Campus Bookstore', team:'Admin', requester:'Jordan Davis', userId:'demo-jordan', date:'2026-12-13', eventDate:'2026-12-21', amount:68.20, status:'pending', adminStatus:'in_progress', receipt:'Not received', description:'Folders and name tags for the Admin team student employee meeting.', quantity:15, classCode:'47803 — Student Employee Meetings', participants:'Admin team' },
  { id:'d8', name:'Coach program workbooks', vendor:'Campus Print Center', team:'Leader Development', requester:'Taylor Grant', userId:'demo-taylor', date:'2026-12-06', eventDate:'2026-12-28', amount:329.95, status:'reconciled', adminStatus:'reconciled', receipt:'Received', description:'Printed workbooks for the Faculty and Staff Coach Program.', quantity:25, classCode:'47864 — Faculty & Staff Coach Programs', participants:'25' }
];
const defaultSettings = {notifyRequests:true,notifyApprovals:true,notifyReceipts:true,notifyReconciled:true};
const state = { readNotifications:[], customDemos:[], client:null, session:null, profile:null, live:false, rows:[], mode:'signin', channel:null, demoAccount:null, view:'Overview', settings:{...defaultSettings} };
const $ = (selector) => document.querySelector(selector);
const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
const statusLabel = (value = '') => ({ pending:'Pending', approved:'Approved', denied:'Denied', requires_edits:'Requires edits', reconciled:'Reconciled' }[value] || value || 'Pending');
const statusClass = (value = '') => ({ pending:'pending', approved:'approved', denied:'edits', requires_edits:'edits', reconciled:'reconciled' }[value] || 'inprogress');
const formatMoney = (value) => Number(value || 0).toLocaleString('en-US', { style:'currency', currency:'USD' });
const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(`${String(value).slice(0,10)}T12:00:00`);
  return Number.isNaN(date.valueOf()) ? escapeHTML(value) : date.toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
};
function toast(message) {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('show');
  window.setTimeout(() => node.classList.remove('show'), 3200);
}
function updateBanner(title, message, connected = false) {
  $('#systemBannerTitle').textContent = title;
  $('#systemBannerMessage').textContent = message;
  $('#systemBanner').classList.toggle('connected', connected);
}
function customDemoAccounts() { return state.customDemos || []; }
function allDemoAccounts() { return [...Object.values(DEMO_ACCOUNTS), ...customDemoAccounts()]; }
function demoAccountById(id) { return allDemoAccounts().find((account) => account.id === id); }
function readSettings() { return {...defaultSettings}; }
function readNotificationIds() { return new Set(state.readNotifications || []); }
function renderDemoAccounts() {
  const list = $('#demoAccountList');
  const accounts = allDemoAccounts();
  list.innerHTML = accounts.map((account) => {
    const custom = account.id.startsWith('demo-custom-');
    const title = account.title || `${account.role} · ${account.team}`;
    return `<div class="demo-card-row"><button type="button" class="demo-account-card" data-demo-account="${escapeHTML(account.id)}"><span class="demo-avatar">${escapeHTML(account.initials || account.name.split(/\s+/).slice(0,2).map((part)=>part[0]).join('').toUpperCase())}</span><span><b>${escapeHTML(account.name)}</b><small>${escapeHTML(title)}</small></span><span class="demo-enter">Open</span></button>${custom ? `<button type="button" class="demo-delete" data-delete-demo="${escapeHTML(account.id)}" aria-label="Remove ${escapeHTML(account.name)} demo profile">×</button>` : ''}</div>`;
  }).join('');
}
function saveSettings(event) {
  event.preventDefault();
  state.settings = {
    notifyRequests:$('#notifyRequests').checked,
    notifyApprovals:$('#notifyApprovals').checked,
    notifyReceipts:$('#notifyReceipts').checked,
    notifyReconciled:$('#notifyReconciled').checked
  };
  persistSettings().then(() => { $('#settingsSaved').textContent = 'Saved to Supabase.'; renderNotifications(); toast('Settings saved to Supabase.'); });
}
async function persistSettings() { if (!state.client) throw new Error('Supabase is unavailable.'); const id=currentUserId(); if(!id) throw new Error('Sign in to save settings.'); const table=state.demoAccount?'demo_preferences':'user_preferences'; const key=state.demoAccount?'demo_user_id':'user_id'; const {error}=await state.client.from(table).upsert({[key]:id,settings:state.settings},{onConflict:key}); if(error) throw error; }
async function loadSettingsForm() {
  if (state.client && currentUserId()) { const table=state.demoAccount?'demo_preferences':'user_preferences'; const key=state.demoAccount?'demo_user_id':'user_id'; const {data}=await state.client.from(table).select('settings').eq(key,currentUserId()).maybeSingle(); state.settings={...defaultSettings,...(data?.settings||{})}; }
  $('#notifyRequests').checked = state.settings.notifyRequests !== false;
  $('#notifyApprovals').checked = state.settings.notifyApprovals !== false;
  $('#notifyReceipts').checked = state.settings.notifyReceipts !== false;
  $('#notifyReconciled').checked = state.settings.notifyReconciled !== false;
}
function updateClassCodes(team, selected = '') {
  const select = $('#classCodeSelect');
  const options = CLASS_CODES[team] || CLASS_CODES.Admin;
  select.innerHTML = options.map((code) => `<option value="${escapeHTML(code)}">${escapeHTML(code)}</option>`).join('');
  if (selected && options.includes(selected)) select.value = selected;
}
function currentRole() {
  if (state.demoAccount) return state.demoAccount.role;
  const roles = { student_employee:'Student Employee', supervisor:'Supervisor', admin:'Admin Team', admin_supervisor:'Admin Team' };
  return roles[state.profile?.role] || 'Student Employee';
}
function currentTeam() { return state.demoAccount?.team || state.profile?.team || ''; }
function currentUserId() { return state.demoAccount?.id || state.session?.user?.id || ''; }
function setFace(role, name, team, initials) {
  const student = role === 'Student Employee';
  document.body.classList.toggle('student-face', student);
  $('#adminNav').style.display = ['Supervisor','Admin Team'].includes(role) ? 'block' : 'none';
  document.querySelectorAll('.student-nav').forEach((node) => { node.style.display = student ? '' : 'none'; });
  document.querySelectorAll('.staff-nav').forEach((node) => { node.style.display = student ? 'none' : ''; });
  $('#reportsNavLabel').textContent = student ? 'My Reports' : 'Financial Approval Reports';
  $('#sideName').textContent = name;
  $('#sideRole').textContent = team ? `${role} · ${team}` : role;
  $('#avatar').textContent = initials || name.split(/\s+/).slice(0,2).map((part) => part[0]).join('').toUpperCase();
  $('#welcomeTitle').textContent = `Welcome, ${name.split(/\s+/)[0]}`;
  $('#roleBadge').textContent = role;
  $('#spendLabel').textContent = student ? 'My requested spend' : 'Total requested spend';
  $('#waitingLabel').textContent = student ? 'Awaiting my approval' : 'Awaiting approval';
  $('#receiptLabel').textContent = student ? 'My receipts to submit' : 'Receipts to reconcile';
  $('#reqName').value = name;
  if (team) { $('#reqTeam').value = team; updateClassCodes(team); }
  $('#reqTeam').disabled = Boolean(state.live || state.demoAccount);
}
function sourceRows() { return state.rows.length || state.live ? state.rows : demoRequests; }
function authorizedDemoRows() {
  const rows = sourceRows();
  if (!state.demoAccount) return rows;
  if (state.demoAccount.role === 'Student Employee') return rows.filter((row) => row.team === state.demoAccount.team);
  if (state.demoAccount.role === 'Supervisor') return rows.filter((row) => row.team === state.demoAccount.team);
  return rows;
}
function overviewRows() {
  const rows = authorizedDemoRows();
  if (state.demoAccount?.role === 'Student Employee') return rows.filter((row) => row.userId === state.demoAccount.id);
  if (state.live && currentRole() === 'Student Employee') return rows.filter((row) => row.user_id === currentUserId());
  return rows;
}
function reportRowsFiltered() {
  let rows = authorizedDemoRows();
  const role = currentRole();
  const scope = $('#reportScope').value;
  if (scope === 'mine') rows = rows.filter((row) => (row.userId || row.user_id) === currentUserId());
  else if (scope === 'team') rows = rows.filter((row) => row.team === currentTeam());
  const term = $('#reportSearch').value.trim().toLowerCase();
  const team = $('#reportTeam').value;
  const status = $('#reportStatus').value;
  const receipt = $('#reportReceipt').value;
  const from = $('#reportFrom').value;
  const to = $('#reportTo').value;
  return rows.filter((row) => {
    const rowStatus = row.supervisor_status || row.status || 'pending';
    const rowReceipt = row.receipt_status || (row.receipt === 'Received' ? 'received' : 'not_received');
    const requester = row.requester || row.requester_name || row.profiles?.preferred_name || row.profiles?.full_name || '';
    const search = `${row.name || row.event_name || ''} ${row.vendor || row.vendor_name || ''} ${requester}`.toLowerCase();
    const submitted = String(row.created_at || row.date || '').slice(0,10);
    return (!term || search.includes(term)) && (team === 'all' || row.team === team) &&
      (status === 'all' || rowStatus === status) && (receipt === 'all' || rowReceipt === receipt) &&
      (!from || submitted >= from) && (!to || submitted <= to);
  });
}
function renderOverview() {
  const term = $('#search').value.trim().toLowerCase();
  const filter = $('#statusFilter').value;
  const rows = overviewRows().filter((row) => {
    const status = row.supervisor_status || row.status || 'pending';
    const search = `${row.name || row.event_name || ''} ${row.vendor || row.vendor_name || ''} ${row.team || ''}`.toLowerCase();
    return (!term || search.includes(term)) && (filter === 'all' || status === filter);
  }).slice(0,6);
  $('#requestRows').innerHTML = rows.map((row) => {
    const status = row.supervisor_status || row.status || 'pending';
    const label = row.name || row.event_name || 'Purchase request';
    const vendor = row.vendor || row.vendor_name || row.expense_item || '';
    const requester = row.requester || row.requester_name || row.profiles?.preferred_name || row.profiles?.full_name || '';
    return `<tr><td><span class="person">${escapeHTML(label)}</span><span class="sub">${escapeHTML(requester ? `${requester} · ${vendor}` : vendor)}</span></td><td>${escapeHTML(row.team || '')}</td><td>${formatDate(row.date || row.created_at)}</td><td class="money">${formatMoney(row.amount ?? row.estimated_cost)}</td><td><span class="pill ${statusClass(status)}">${escapeHTML(statusLabel(status))}</span></td><td><span class="pill ${row.receipt === 'Received' || row.receipt_status === 'received' ? 'received' : 'inprogress'}">${row.receipt === 'Received' || row.receipt_status === 'received' ? 'Received' : 'Not received'}</span></td></tr>`;
  }).join('') || '<tr><td colspan="6" class="empty-cell">No requests yet. Start with a new approval request.</td></tr>';
  $('#overviewScopeText').textContent = state.demoAccount?.role === 'Student Employee' || (state.live && currentRole() === 'Student Employee') ? 'Your recent requests' : 'Recent requests in your accessible teams';
}
function updateStats() {
  const rows = overviewRows();
  const total = rows.reduce((sum, row) => sum + Number(row.estimated_cost ?? row.amount ?? 0), 0);
  const pending = rows.filter((row) => ['pending','requires_edits'].includes(row.supervisor_status || row.status)).length;
  const receipts = rows.filter((row) => (row.receipt_status || (row.receipt === 'Received' ? 'received' : 'not_received')) !== 'received').length;
  document.querySelectorAll('.stat-value')[0].textContent = formatMoney(total);
  document.querySelectorAll('.stat-value')[1].textContent = String(pending);
  document.querySelectorAll('.stat-value')[2].textContent = String(receipts);
  document.querySelectorAll('.stat-value')[3].textContent = String(rows.filter((row) => row.admin_status === 'reconciled').length);
  $('#queueApproval').textContent = String(pending);
  $('#queueReceipts').textContent = String(receipts);
  $('#queueAccounts').textContent = state.demoAccount?.role === 'Admin Team' ? '2' : '—';
  renderOverview();
  renderReports();
  renderNotifications();
}
function renderReports() {
  const rows = reportRowsFiltered();
  const total = rows.reduce((sum, row) => sum + Number(row.estimated_cost ?? row.amount ?? 0), 0);
  $('#reportCount').textContent = String(rows.length);
  $('#reportSpend').textContent = formatMoney(total);
  $('#reportPending').textContent = String(rows.filter((row) => ['pending','requires_edits'].includes(row.supervisor_status || row.status)).length);
  $('#reportFootText').textContent = `${rows.length} ${rows.length === 1 ? 'report' : 'reports'}`;
  $('#reportScopeHint').textContent = state.live ? 'Live reports permitted by your account role' : 'Sample financial reports for the selected demo account';
  $('#reportScopeWrap').style.display = currentRole() === 'Student Employee' ? '' : 'flex';
  $('#reportRows').innerHTML = rows.map((row) => {
    const status = row.supervisor_status || row.status || 'pending';
    const adminStatus = row.admin_status || row.adminStatus || 'in_progress';
    const receiptStatus = row.receipt_status || (row.receipt === 'Received' ? 'received' : 'not_received');
    const requester = row.requester || row.requester_name || row.profiles?.preferred_name || row.profiles?.full_name || '';
    const title = row.name || row.event_name || 'Purchase request';
    const vendor = row.vendor || row.vendor_name || '';
    const id = row.id || '';
    return `<tr><td><span class="report-title">${escapeHTML(title)}</span><span class="report-meta">${escapeHTML(row.expense_item || '')}</span></td><td>${escapeHTML(vendor)}</td><td>${escapeHTML(requester)}</td><td>${escapeHTML(row.team || '')}</td><td>${formatDate(row.date || row.created_at)}</td><td class="money">${formatMoney(row.amount ?? row.estimated_cost)}</td><td><span class="pill ${statusClass(status)}">${escapeHTML(statusLabel(status))}</span></td><td><span class="pill ${adminStatus === 'reconciled' ? 'reconciled' : 'inprogress'}">${escapeHTML(adminStatus.replaceAll('_',' '))}</span></td><td><span class="pill ${receiptStatus === 'received' ? 'received' : 'inprogress'}">${receiptStatus === 'received' ? 'Received' : 'Not received'}</span></td><td><button class="details-button" type="button" data-report-id="${escapeHTML(id)}">Details</button>${currentRole()==='Supervisor' && status==='pending' ? `<button data-review="approved" data-id="${escapeHTML(id)}">Approve</button><button data-review="requires_edits" data-id="${escapeHTML(id)}">Return</button><button data-review="denied" data-id="${escapeHTML(id)}">Deny</button>`:''}${currentRole()==='Admin Team' && status==='approved' ? `<button data-reconcile="${escapeHTML(id)}">Mark reconciled</button>`:''}</td></tr>`;
  }).join('') || '<tr><td colspan="10" class="empty-cell">No reports match these filters.</td></tr>';
}
function showSignInPage(mode = 'signin') {
  $('#signInPage').hidden = false;
  $('#appShell').hidden = true;
  document.body.classList.remove('student-face');
  openAuth(mode);
}
function showView(view) {
  state.view = view;
  const page = view === 'Overview' ? 'dashboardView'
    : (view === 'Reports' || view === 'My Receipts') ? 'reportsView'
      : view === 'Notifications' ? 'notificationsView' : 'settingsView';
  ['dashboardView','reportsView','notificationsView','settingsView'].forEach((id) => { $(`#${id}`).hidden = id !== page; });
  $('#crumb').textContent = view === 'Overview' ? 'Overview' : view === 'My Receipts' ? 'Receipts to submit' : view === 'Reports' ? (currentRole() === 'Student Employee' ? 'My Reports' : 'Financial Approval Reports') : view;
  const activeView = view === 'My Receipts' ? 'My Receipts' : view;
  document.querySelectorAll('.nav button[data-view]').forEach((button) => button.classList.toggle('active', button.dataset.view === activeView));
  if (view === 'My Receipts') $('#reportReceipt').value = 'not_received';
  if (view === 'Reports') $('#reportReceipt').value = 'all';
  if (view === 'Reports' || view === 'My Receipts') renderReports();
  if (view === 'Notifications') renderNotifications();
  if (view === 'Settings') loadSettingsForm();
}
async function showDemoAccount(key, announce = false) {
  const account = demoAccountById(key);
  if (!account) return;
  state.demoAccount = account;
  state.session = null;
  state.profile = null;
  state.live = false;
  state.rows = [];
  $('#signInPage').hidden = true;
  $('#appShell').hidden = false;
  $('#accountBtn').textContent = 'Switch test account';
  $('#newRequest').disabled = false;
  $('#reqName').disabled = false;
  $('#reqTeam').disabled = true;
  setFace(account.role, account.name, account.team, account.initials);
  $('#reportScope').value = account.role === 'Student Employee' ? 'mine' : account.role === 'Supervisor' ? 'team' : 'all';
  $('#reportScopeHint').textContent = `${account.title || `${account.role} · ${account.team}`} · sample reports`;
  $('#reportSearch').value = ''; $('#reportTeam').value = 'all'; $('#reportStatus').value = 'all'; $('#reportReceipt').value = 'all'; $('#reportFrom').value = ''; $('#reportTo').value = '';
  updateBanner(`${account.role} demo account`, `${account.name} is using sample records. Demo changes stay local and do not sync.`, false);
  showView('Overview');
  if (state.client) { const prefs=await state.client.from('demo_preferences').select('settings').eq('demo_user_id',account.id).maybeSingle(); state.settings={...defaultSettings,...(prefs.data?.settings||{})}; state.readNotifications=prefs.data?.settings?.readNotifications||[]; const {data}=await state.client.from('demo_financial_requests').select('*').order('created_at',{ascending:false}); state.rows=(data||[]).map(r=>({...r,userId:r.demo_user_id,name:r.event_name})); }
  updateStats();
  if (announce) toast(`Opened ${account.role} demo account.`);
}
function setProfile(profile, user) {
  state.profile = profile;
  state.demoAccount = null;
  state.live = true;
  state.rows = [];
  const role = ({student_employee:'Student Employee', supervisor:'Supervisor', admin:'Admin Team', admin_supervisor:'Admin Team'})[profile?.role] || 'Student Employee';
  const name = profile?.preferred_name || profile?.full_name || user.email?.split('@')[0] || 'Account';
  setFace(role, name, profile?.team || '', '');
  $('#reqName').disabled = false;
  $('#roleBadge').textContent = role;
  $('#reqTeam').disabled = true;
  $('#newRequest').disabled = profile?.status !== 'approved';
  $('#accountBtn').textContent = 'Sign out';
  $('#reportsNavLabel').textContent = role === 'Student Employee' ? 'My Reports' : 'Financial Approval Reports';
  if (role === 'Student Employee') $('#reportScope').value = 'mine';
  else $('#reportScope').value = role === 'Admin Team' ? 'all' : 'team';
  if (profile?.status === 'approved') updateBanner('Live workspace', `Signed in as ${name}. Requests and updates sync with Supabase.`, true);
  else updateBanner('Account awaiting approval', 'Your administrator must approve this account before you can submit requests.', false);
}
async function loadLiveRequests() {
  if (!state.client || !state.session || state.profile?.status !== 'approved') return;
  const { data, error } = await state.client.from(TABLE).select('*, profiles(full_name, preferred_name)').order('created_at', { ascending:false }).limit(100);
  if (error) {
    updateBanner('Supabase setup needed', `Could not read ${TABLE}. Apply supabase-schema.sql in the Supabase SQL Editor.`, false);
    toast(`Supabase: ${error.message}`);
    return;
  }
  state.rows = data || [];
  if (!state.channel) {
    state.channel = state.client.channel('financial-approval-live-sync')
      .on('postgres_changes', { event:'*', schema:'public', table:TABLE }, loadLiveRequests)
      .on('postgres_changes', { event:'*', schema:'public', table:'demo_financial_requests' }, loadDemoRequests)
      .subscribe();
  }
  updateStats();
}
async function loadDemoRequests(){ if(!state.client)return; const {data}=await state.client.from('demo_financial_requests').select('*').order('created_at',{ascending:false}); state.rows=(data||[]).map(r=>({...r,userId:r.demo_user_id,name:r.event_name})); updateStats(); }
async function activateSession(session) {
  state.session = session;
  if (!session) {
    state.profile = null; state.demoAccount = null; state.live = false; state.rows = [];
    if (state.channel && state.client) await state.client.removeChannel(state.channel);
    state.channel = null;
    $('#accountBtn').textContent = 'Sign in';
    $('#roleBadge').textContent = 'Signed out';
    showSignInPage('signin');
    return;
  }
  state.demoAccount = null;
  $('#signInPage').hidden = true;
  $('#appShell').hidden = false;
  const { data, error } = await state.client.from('profiles').select('id, full_name, preferred_name, team, role, status').eq('id', session.user.id).maybeSingle();
  if (error || !data) {
    state.live = true; state.demoAccount = null; state.rows = [];
    $('#accountBtn').textContent = 'Sign out';
    setFace('Student Employee', 'Account', '', '');
    updateBanner('Profile setup needed', 'The profile record was not found. Apply supabase-schema.sql and check the new account trigger.', false);
    updateStats();
    if (error) toast(`Supabase: ${error.message}`);
    return;
  }
  const pref=await state.client.from('user_preferences').select('settings').eq('user_id',session.user.id).maybeSingle(); state.settings={...defaultSettings,...(pref.data?.settings||{})}; state.readNotifications=pref.data?.settings?.readNotifications||[];
  setProfile(data, session.user);
  showView('Overview');
  updateStats();
  if (data.status === 'approved') await loadLiveRequests();
}
function openAuth(mode = 'signin') {
  state.mode = mode;
  const signup = mode === 'signup';
  $('#authTitle').textContent = signup ? 'Create your BYU account' : 'Sign in';
  $('#authSubtitle').textContent = signup ? 'Use your BYU email. Access is enabled after administrator approval.' : 'Sign in with your BYU account, or use a demo profile.';
  $('#authSubmit').textContent = signup ? 'Create account' : 'Sign in';
  $('#authToggle').textContent = signup ? 'Back to sign in' : 'Create a real account';
  $('#demoAccountArea').hidden = signup;
  $('#demoCreateForm').hidden = true;
  $('#createDemoAccountBtn').hidden = signup;
  document.querySelectorAll('.signup-only').forEach((node) => { node.hidden = !signup; });
  $('#authPassword').autocomplete = signup ? 'new-password' : 'current-password';
  $('#signInPage').hidden = false;
  $('#appShell').hidden = true;
}
async function loadSharedDemoAccounts() { if (!state.client) return; const {data,error}=await state.client.from('demo_accounts').select('*').order('created_at'); if(error){ console.warn('Shared demo accounts unavailable:',error.message); return; } state.customDemos=(data||[]).map(a=>({id:a.id,name:a.name,role:a.role,team:a.team,title:`${a.role} · ${a.team}`,initials:a.name.split(/\s+/).slice(0,2).map(p=>p[0]).join('').toUpperCase()})); }
async function submitAuth(event) {
  event.preventDefault();
  if (!state.client) return toast('The Supabase connection is unavailable. Try again when the database connection is restored.');
  const email = $('#authEmail').value.trim().toLowerCase();
  const password = $('#authPassword').value;
  const button = $('#authSubmit');
  button.disabled = true;
  try {
    if (state.mode === 'signup') {
      if (!email.endsWith('@byu.edu')) throw new Error('Please use your @byu.edu email address.');
      const fullName = $('#authName').value.trim();
      if (!fullName) throw new Error('Enter your full name.');
      const { data, error } = await state.client.auth.signUp({ email, password, options:{ data:{ full_name:fullName, team:$('#authTeam').value }, emailRedirectTo: `${window.location.origin}${window.location.pathname}` } });
      if (error) throw error;
      if (data.session) await activateSession(data.session);
      else { toast('Confirmation email sent. Open its link to return here, then sign in after confirming.'); }
    } else {
      const { data, error } = await state.client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await activateSession(data.session);
      toast('Signed in.');
    }
  } catch (error) { toast(error.message || 'Authentication failed.'); }
  finally { button.disabled = false; }
}
async function createDemoAccount(event) {
  event.preventDefault();
  const name = $('#demoName').value.trim();
  const role = $('#demoRole').value;
  const team = $('#demoTeam').value;
  if (!name) return toast('Enter a name for this demo profile.');
  const id = `demo-custom-${Date.now().toString(36)}`;
  const initials = name.split(/\s+/).slice(0,2).map((part) => part[0]).join('').toUpperCase();
  const account = {id, name, role, team, title:`${role} · ${team}`, initials};
  if (!state.client) return toast('Shared demo accounts need the Supabase connection.');
  const {error}=await state.client.from('demo_accounts').insert({id,name,role,team});
  if(error) return toast(`Could not save shared profile: ${error.message}`);
  await loadSharedDemoAccounts();
  renderDemoAccounts();
  $('#demoCreateForm').reset();
  $('#demoCreateForm').hidden = true;
  $('#createDemoAccountBtn').hidden = false;
  showDemoAccount(id, true);
}
async function handleDemoAccountList(event) {
  const deleteButton = event.target.closest('[data-delete-demo]');
  if (deleteButton) {
    const id = deleteButton.dataset.deleteDemo;
    if(!state.client) return toast('Shared demo accounts need the Supabase connection.');
    const {error}=await state.client.from('demo_accounts').delete().eq('id',id); if(error) return toast(error.message);
    await loadSharedDemoAccounts(); renderDemoAccounts();
    toast('Shared demo profile removed.');
    return;
  }
  const accountButton = event.target.closest('[data-demo-account]');
  if (accountButton) showDemoAccount(accountButton.dataset.demoAccount, true);
}
function collectNotifications() {
  const role = currentRole();
  const userId = currentUserId();
  const rows = authorizedDemoRows();
  const items = [];
  const add = (row, type, title, message) => {
    const statusKey = `${row.supervisor_status || row.status || ''}:${row.admin_status || row.adminStatus || ''}:${row.receipt_status || row.receipt || ''}`;
    const id = `${type}:${row.id || row.created_at || row.event_name || row.name}:${statusKey}`;
    const enabled = type === 'request' ? state.settings.notifyRequests
      : type === 'approval' ? state.settings.notifyApprovals
        : type === 'receipt' ? state.settings.notifyReceipts : state.settings.notifyReconciled;
    if (!enabled) return;
    items.push({id,rowId:row.id,title,message,type,date:row.created_at || row.date || '',read:readNotificationIds().has(id)});
  };
  for (const row of rows) {
    const status = row.supervisor_status || row.status || 'pending';
    const receipt = row.receipt_status || (row.receipt === 'Received' ? 'received' : 'not_received');
    const admin = row.admin_status || row.adminStatus || 'in_progress';
    const requester = row.requester || row.requester_name || row.profiles?.preferred_name || row.profiles?.full_name || 'A team member';
    const requestName = row.name || row.event_name || row.vendor || row.vendor_name || 'Purchase request';
    const own = (row.userId || row.user_id) === userId;
    if (role === 'Student Employee' && own) {
      if (['pending','approved','denied','requires_edits'].includes(status)) add(row,'approval',`Request ${statusLabel(status).toLowerCase()}`,`${requestName} · ${row.team || ''}`);
      if (status === 'approved' && receipt !== 'received') add(row,'receipt','Receipt needed',`Upload the receipt for ${requestName}.`);
      if (admin === 'reconciled') add(row,'reconciled','Expense reconciled',`${requestName} has been reconciled by Admin.`);
    } else if (role === 'Supervisor' && status === 'pending') {
      add(row,'request','New request needs review',`${requester} submitted ${requestName}.`);
    } else if (role === 'Admin Team') {
      if (status === 'pending') add(row,'request','New request submitted',`${requester} · ${row.team || ''} · ${requestName}`);
      if (status === 'approved' && admin !== 'reconciled') add(row,'receipt','Ready to reconcile',`${requestName} is approved and awaiting receipt review.`);
      if (admin === 'reconciled') add(row,'reconciled','Expense reconciled',`${requestName} was marked reconciled.`);
    }
  }
  return items.sort((a,b) => String(b.date).localeCompare(String(a.date)));
}
function renderNotifications() {
  const items = collectNotifications();
  const unread = items.filter((item) => !item.read).length;
  $('#notifBadge').textContent = String(unread);
  $('#notifBadge').hidden = unread === 0;
  $('#notifBtn').setAttribute('aria-label', unread ? `Notifications, ${unread} unread` : 'Notifications');
  $('#notificationCount').textContent = `${items.length} ${items.length === 1 ? 'notification' : 'notifications'}`;
  $('#notificationUnread').textContent = `${unread} unread`;
  $('#notificationList').innerHTML = items.map((item) => `<article class="notification-item${item.read ? ' read' : ' unread'}"><span class="notification-symbol" aria-hidden="true">${item.type === 'request' ? '↗' : item.type === 'receipt' ? '▧' : item.type === 'reconciled' ? '✓' : '◷'}</span><div class="notification-copy"><h2>${escapeHTML(item.title)}</h2><p>${escapeHTML(item.message)}</p><small>${formatDate(item.date)}</small></div><div class="notification-actions"><button type="button" class="secondary" data-open-notification="${escapeHTML(item.rowId || '')}">View report</button>${item.read ? '<span class="read-label">Read</span>' : `<button type="button" class="notification-read" data-mark-notification="${escapeHTML(item.id)}">Mark read</button>`}</div></article>`).join('') || '<div class="notification-empty"><h2>You are all caught up</h2><p>New approval and receipt updates will appear here.</p></div>';
}
async function saveReadNotifications(ids) { if(!state.client||!currentUserId()) return toast('Sign in to sync notification status.'); const demo=Boolean(state.demoAccount); const table=demo?'demo_preferences':'user_preferences'; const key=demo?'demo_user_id':'user_id'; const {data}=await state.client.from(table).select('settings').eq(key,currentUserId()).maybeSingle(); const settings={...(data?.settings||state.settings),readNotifications:[...ids]}; const {error}=await state.client.from(table).upsert({[key]:currentUserId(),settings},{onConflict:key}); if(error) return toast(error.message); state.readNotifications=ids; renderNotifications(); }
function markNotificationRead(id) { const read=readNotificationIds(); read.add(id); saveReadNotifications(read); }
function markAllNotificationsRead() { const read=readNotificationIds(); collectNotifications().forEach(item=>read.add(item.id)); saveReadNotifications(read); toast('Notifications marked as read.'); }
function fillDetail(row) {
  const status = row.supervisor_status || row.status || 'pending';
  const data = [
    ['Requester', row.requester || row.requester_name || row.profiles?.preferred_name || row.profiles?.full_name || '—'],
    ['Team', row.team || '—'], ['Vendor', row.vendor || row.vendor_name || '—'],
    ['Purchase type', row.expense_item || '—'], ['Description', row.description_items || row.description || '—', true],
    ['Quantity', row.quantity || '—'], ['Estimated total', formatMoney(row.estimated_cost ?? row.amount)],
    ['Class code', row.class_code || row.classCode || '—'], ['Event', row.name || row.event_name || '—'],
    ['Business justification', row.business_justification || '—', true], ['Event date', formatDate(row.event_date || row.eventDate)],
    ['Expected participants', row.expected_participants || row.participants || '—'],
    ['Meal recipients', row.recipient_names || row.recipients || '—', true], ['Submitted', formatDate(row.created_at || row.date)],
    ['Supervisor status', statusLabel(status)], ['Supervisor note', row.supervisor_note || '—', true],
    ['Admin use', (row.admin_status || row.adminStatus || 'in_progress').replaceAll('_',' ')],
    ['Receipt', row.receipt_status === 'received' || row.receipt === 'Received' ? 'Received' : 'Not received']
  ];
  $('#detailTitle').textContent = row.name || row.event_name || 'Financial approval report';
  $('#detailSubtitle').textContent = `${row.team || ''} · ${row.vendor || row.vendor_name || ''}`;
  $('#detailContent').innerHTML = data.map(([label, value, full]) => `<dl class="detail-field${full ? ' full' : ''}"><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></dl>`).join('');
  $('#reportDetailModal').classList.add('show');
}
function bindUI() {
  $('#search').addEventListener('input', renderOverview);
  $('#statusFilter').addEventListener('change', renderOverview);
  ['reportSearch','reportTeam','reportStatus','reportReceipt','reportScope','reportFrom','reportTo'].forEach((id) => $(`#${id}`).addEventListener(id === 'reportSearch' ? 'input' : 'change', renderReports));
  $('#clearReportFilters').addEventListener('click', () => { $('#reportSearch').value=''; $('#reportTeam').value='all'; $('#reportStatus').value='all'; $('#reportReceipt').value='all'; $('#reportFrom').value=''; $('#reportTo').value=''; $('#reportScope').value = currentRole() === 'Student Employee' ? 'mine' : currentRole() === 'Supervisor' ? 'team' : 'all'; renderReports(); });
  $('#accountBtn').addEventListener('click', async () => {
    if (state.demoAccount) return showSignInPage('signin');
    if (state.session && state.client) {
      if (state.channel) await state.client.removeChannel(state.channel);
      state.channel = null;
      await state.client.auth.signOut();
      await activateSession(null);
      toast('Signed out.');
    } else showSignInPage('signin');
  });
  $('#demoAccountList').addEventListener('click', handleDemoAccountList);
  $('#createDemoAccountBtn').addEventListener('click', () => { $('#demoCreateForm').hidden = false; $('#createDemoAccountBtn').hidden = true; $('#demoName').focus(); });
  $('#cancelDemoCreate').addEventListener('click', () => { $('#demoCreateForm').reset(); $('#demoCreateForm').hidden = true; $('#createDemoAccountBtn').hidden = false; });
  $('#demoCreateForm').addEventListener('submit', createDemoAccount);
  $('#authToggle').addEventListener('click', () => openAuth(state.mode === 'signin' ? 'signup' : 'signin'));
  $('#authForm').addEventListener('submit', submitAuth);
  $('#newRequest').addEventListener('click', () => { if (state.live && state.profile?.status !== 'approved') return toast('This account needs administrator approval first.'); $('#requestModal').classList.add('show'); });
  $('#reportNewRequest').addEventListener('click', () => $('#requestModal').classList.add('show'));
  $('#reqTeam').addEventListener('change', (event) => updateClassCodes(event.target.value));
  document.querySelectorAll('#requestModal [data-close]').forEach((button) => button.addEventListener('click', () => $('#requestModal').classList.remove('show')));
  $('#requestModal').addEventListener('click', (event) => { if (event.target === $('#requestModal')) $('#requestModal').classList.remove('show'); });
  $('#requestForm').addEventListener('submit', saveRequest);
  $('#requestForm').elements.expense_item.addEventListener('change', (event) => { const required = /host|event|meal|food|beverage/i.test(event.target.value); const input = $('#requestForm').elements.expected_participants; input.required = required; input.closest('.field').hidden = !required; if (!required) input.value = ''; });
  $('#reportRows').addEventListener('click', async (event) => { const review=event.target.closest('[data-review]'); const reconcile=event.target.closest('[data-reconcile]'); if (review) { const note=prompt('Optional note for the student:') || null; if (state.live) { const {error}=await state.client.rpc('review_financial_request',{request_id:review.dataset.id,decision:review.dataset.review,note}); if(error) return toast(error.message); await loadLiveRequests(); } else if (state.demoAccount && state.client) { const {error}=await state.client.from('demo_financial_requests').update({supervisor_status:review.dataset.review,supervisor_note:note}).eq('id',review.dataset.id); if(error) return toast(error.message); const {data}=await state.client.from('demo_financial_requests').select('*').order('created_at',{ascending:false}); state.rows=(data||[]).map(r=>({...r,userId:r.demo_user_id,name:r.event_name})); updateStats(); } toast('Request status updated.'); } if(reconcile) { if(state.live) { const {error}=await state.client.rpc('reconcile_financial_request',{request_id:reconcile.dataset.reconcile,new_admin_status:'reconciled',new_receipt_status:'received'}); if(error) return toast(error.message); await loadLiveRequests(); } else if (state.demoAccount && state.client) { const {error}=await state.client.from('demo_financial_requests').update({admin_status:'reconciled',receipt_status:'received'}).eq('id',reconcile.dataset.reconcile); if(error) return toast(error.message); const {data}=await state.client.from('demo_financial_requests').select('*').order('created_at',{ascending:false}); state.rows=(data||[]).map(r=>({...r,userId:r.demo_user_id,name:r.event_name})); updateStats(); } toast('Request reconciled.'); } });
  document.querySelectorAll('[data-detail-close]').forEach((button) => button.addEventListener('click', () => $('#reportDetailModal').classList.remove('show')));
  $('#reportDetailModal').addEventListener('click', (event) => { if (event.target === $('#reportDetailModal')) $('#reportDetailModal').classList.remove('show'); });
  $('#reportRows').addEventListener('click', (event) => {
    const button = event.target.closest('[data-report-id]');
    if (!button) return;
    const row = reportRowsFiltered().find((item) => String(item.id) === button.dataset.reportId);
    if (row) fillDetail(row);
  });
  $('#notificationList').addEventListener('click', (event) => {
    const mark = event.target.closest('[data-mark-notification]');
    if (mark) { markNotificationRead(mark.dataset.markNotification); return; }
    const open = event.target.closest('[data-open-notification]');
    if (open) {
      const row = authorizedDemoRows().find((item) => String(item.id) === open.dataset.openNotification);
      if (row) { showView('Reports'); fillDetail(row); }
    }
  });
  $('#markAllRead').addEventListener('click', markAllNotificationsRead);
  $('#settingsForm').addEventListener('submit', saveSettings);
  $('#notifBtn').addEventListener('click', () => showView('Notifications'));
  $('#settingsBtn').addEventListener('click', () => showView('Settings'));
  document.querySelectorAll('.nav button[data-view]').forEach((button) => button.addEventListener('click', () => {
    const view = button.dataset.view;
    if (view === 'New Request') { $('#requestModal').classList.add('show'); return; }
    if (['Overview','Reports','My Receipts','Notifications','Settings'].includes(view)) return showView(view);
    document.querySelectorAll('.nav button').forEach((node) => node.classList.remove('active'));
    button.classList.add('active');
    $('#crumb').textContent = view;
    toast(`${view} view selected.`);
  }));
  $('#seeAll').addEventListener('click', () => showView('Reports'));
}
async function saveRequest(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const values = Object.fromEntries(new FormData(form).entries());
  const amount = Number(values.estimated_cost);
  if (!Number.isFinite(amount) || amount <= 0) return toast('Enter an estimated cost greater than zero.');
  if (state.live) {
    if (!state.session || state.profile?.status !== 'approved') return toast('Sign in with an approved account before submitting.');
    const hosted = /host|event|meal|food|beverage/i.test(values.expense_item);
    const payload = { user_id:state.session.user.id, requester_name:values.requester_name, team:state.profile.team, vendor_name:values.vendor_name, description_items:values.description_items, quantity:Number(values.quantity), expense_item:values.expense_item, business_justification:values.business_justification, event_name:values.event_name, expected_participants:hosted ? (values.expected_participants || null) : null, event_date:values.event_date, estimated_cost:amount, class_code:values.class_code, recipient_names:values.recipient_names || null };
    const { error } = await state.client.from(TABLE).insert(payload);
    if (error) return toast(`Request not saved: ${error.message}`);
    $('#requestModal').classList.remove('show'); form.reset();
    $('#reqName').value = state.profile.preferred_name || state.profile.full_name || '';
    $('#reqTeam').value = state.profile.team; updateClassCodes(state.profile.team);
    await loadLiveRequests(); toast('Request saved to Supabase.');
  } else {
    const account = state.demoAccount || DEMO_ACCOUNTS.student;
    const item = { id:`local-${Date.now()}`, name:values.event_name, event_name:values.event_name, vendor:values.vendor_name, team:account.team, requester:values.requester_name, userId:account.id, date:new Date().toISOString().slice(0,10), eventDate:values.event_date, amount, estimated_cost:amount, status:'pending', supervisor_status:'pending', adminStatus:'in_progress', receipt:'Not received', description:values.description_items, description_items:values.description_items, quantity:Number(values.quantity), classCode:values.class_code, class_code:values.class_code, participants:values.expected_participants, expected_participants:values.expected_participants, expense_item:values.expense_item, business_justification:values.business_justification, recipients:values.recipient_names };
    if (state.client) { const {error}=await state.client.from('demo_financial_requests').insert({id:item.id, requester_name:item.requester, team:item.team, vendor_name:item.vendor, description_items:item.description_items, quantity:item.quantity, expense_item:item.expense_item, business_justification:item.business_justification, event_name:item.event_name, expected_participants:item.expected_participants || null, event_date:item.eventDate, estimated_cost:item.amount, class_code:item.class_code, demo_user_id:item.userId, supervisor_status:'pending', admin_status:'in_progress'}); if(error) return toast(`Demo request not saved: ${error.message}`); const {data}=await state.client.from('demo_financial_requests').select('*').order('created_at',{ascending:false}); state.rows=(data||[]).map(r=>({...r,id:r.id,userId:r.demo_user_id,name:r.event_name})); } else return toast('Cannot submit a demo request without the database connection.');
    $('#requestModal').classList.remove('show'); form.reset();
    setFace(account.role, account.name, account.team, account.initials);
    $('#reqTeam').value=account.team; updateClassCodes(account.team);
    updateStats(); toast('Request submitted. Awaiting supervisor approval.');
  }
}
async function init() {
  const today = new Date();
  $('#todayLabel').textContent = `${today.toLocaleDateString('en-US', {weekday:'long',month:'long',day:'numeric',year:'numeric'})} · SORENSEN CENTER`;
  state.settings = readSettings();
  bindUI();
  loadSettingsForm();
  showSignInPage('signin');
  if (!window.supabase?.createClient) {
    $('#authSubtitle').textContent = 'Live sign-in is unavailable right now. You can still create or choose a local demo profile.';
    return;
  }
  state.client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  await loadSharedDemoAccounts();
  renderDemoAccounts();
  state.client.auth.onAuthStateChange((_event, session) => { window.setTimeout(() => activateSession(session), 0); });
  const { data, error } = await state.client.auth.getSession();
  if (error) toast(`Supabase: ${error.message}`);
  await activateSession(data?.session || null);
}
init();
