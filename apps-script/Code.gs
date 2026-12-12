/* Staff Training – Page Edits  (Code.gs v1, Dec 2026)
   The Staff Training site (cap136.github.io/staff-training) loads its page edits from this sheet
   and saves them here, so your phone and computer match.
   Tabs (made automatically the first time):
     Pages    – one row per edited page: Page, Edits (data, don't type here), Updated
     Pictures – pictures added in Edit page: Picture id, Drive file, Link, Added
     Settings – Editor PIN (needed to save from the site; anyone can view the site)
   Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. */

const PIC_FOLDER = 'Staff Training – Page Pictures';

function doGet(e) {
  const act = (e && e.parameter && e.parameter.action) || 'all';
  if (act === 'all') return out_(readAll_());
  return out_({ ok: false, error: 'Unknown action' });
}

function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: 'Bad request' }); }
  if (String(b.key || '') !== pin_()) return out_({ ok: false, error: 'PIN', msg: 'That PIN doesn’t match the Editor PIN in the Settings tab.' });
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (b.action === 'check') return out_({ ok: true });
    if (b.action === 'savePage') return out_(savePage_(String(b.page || ''), String(b.data || '')));
    if (b.action === 'savePic') return out_(savePic_(String(b.id || ''), String(b.data || '')));
    return out_({ ok: false, error: 'Unknown action' });
  } finally { lock.releaseLock(); }
}

function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function tab_(name, head, widths) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#ffd60a');
    sh.setFrozenRows(1);
    (widths || []).forEach((w, i) => sh.setColumnWidth(i + 1, w));
  }
  return sh;
}
const pages_ = () => tab_('Pages', ['Page', 'Edits (saved by the site, don’t type here)', 'Updated'], [160, 520, 160]);
const pics_ = () => tab_('Pictures', ['Picture id', 'Drive file', 'Link', 'Added'], [170, 200, 360, 160]);
function settings_() {
  const sh = tab_('Settings', ['Setting', 'Value', 'Notes'], [160, 160, 520]);
  if (!sh.getRange('A2').getValue()) {
    sh.getRange('A2:C2').setValues([['Editor PIN', String(Math.floor(1000 + Math.random() * 9000)), 'Type this once on each phone or computer when you tap Edit page. Change it any time.']]);
    sh.getRange('B2').setNumberFormat('@');
  }
  return sh;
}
function pin_() { return String(settings_().getRange('B2').getValue()).trim(); }

function readAll_() {
  const pages = {}, pics = {};
  const pv = pages_().getDataRange().getValues();
  for (let i = 1; i < pv.length; i++) if (pv[i][0] && pv[i][1]) { try { pages[pv[i][0]] = JSON.parse(pv[i][1]); } catch (x) {} }
  const iv = pics_().getDataRange().getValues();
  for (let i = 1; i < iv.length; i++) if (iv[i][0] && iv[i][2]) pics[iv[i][0]] = iv[i][2];
  return { ok: true, pages: pages, pics: pics, at: new Date().toISOString() };
}

function savePage_(page, data) {
  if (!page) return { ok: false, error: 'No page' };
  const sh = pages_(), v = sh.getDataRange().getValues();
  let row = 0;
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === page) { row = i + 1; break; }
  if (!data) { if (row) sh.deleteRow(row); return { ok: true }; }
  if (data.length > 49000) return { ok: false, error: 'This page has too many edits to fit in one cell.' };
  const vals = [[page, data, new Date()]];
  if (row) sh.getRange(row, 1, 1, 3).setValues(vals); else sh.appendRow(vals[0]);
  return { ok: true };
}

function folder_() {
  const p = PropertiesService.getScriptProperties(); let id = p.getProperty('PIC_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (x) {} }
  const parent = DriveApp.getFileById(SpreadsheetApp.getActive().getId()).getParents();
  const f = (parent.hasNext() ? parent.next() : DriveApp.getRootFolder()).createFolder(PIC_FOLDER);
  p.setProperty('PIC_FOLDER', f.getId());
  return f;
}

function savePic_(id, dataUrl) {
  const m = /^data:(image\/[a-z+]+);base64,(.+)$/.exec(dataUrl);
  if (!id || !m) return { ok: false, error: 'Bad picture' };
  const sh = pics_(), v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) if (String(v[i][0]) === id) return { ok: true, url: v[i][2] };
  const ext = m[1].split('/')[1].replace('jpeg', 'jpg');
  const file = folder_().createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], id + '.' + ext));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  const url = 'https://lh3.googleusercontent.com/d/' + file.getId();
  sh.appendRow([id, file.getName(), url, new Date()]);
  return { ok: true, url: url };
}

/* Run once from the editor (Run > setup) to make the tabs and the PIN. */
function setup() { pages_(); pics_(); settings_(); folder_(); }
