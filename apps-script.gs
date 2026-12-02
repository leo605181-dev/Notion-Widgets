var FILE_NAME = 'notion-widgets-data.json';
var EVENT_MINUTES = 30;   // 每個代辦事項在日曆上的長度（分鐘）
var REMIND_MINUTES = 10;  // 事件開始前幾分鐘提醒

function file_() {
  var it = DriveApp.getFilesByName(FILE_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFile(FILE_NAME, '{}');
}
function load_() {
  try { return JSON.parse(file_().getBlob().getDataAsString() || '{}'); } catch (e) { return {}; }
}
function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function parse_(s, k, d) {
  try { return JSON.parse(s[k].v); } catch (e) { return d; }
}

function doGet() {
  var s = load_(); delete s._cal;
  return json_(s);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var s = load_(), inc = JSON.parse(e.postData.contents), touched = false;
    for (var k in inc) {
      if (!s[k] || inc[k].ts > s[k].ts) { s[k] = inc[k]; if (k === 'td:items' || k === 'td:archive') touched = true; }
    }
    if (touched) { try { reconcile_(s); } catch (err) { s._calError = String(err); } }
    file_().setContent(JSON.stringify(s));
    var out = JSON.parse(JSON.stringify(s)); delete out._cal; delete out._calError;
    return json_(out);
  } finally { lock.releaseLock(); }
}

// 把代辦事項同步到 Google 日曆（單向：代辦事項 → 日曆）
function reconcile_(s) {
  var cal = CalendarApp.getDefaultCalendar();
  var map = s._cal || {};
  var items = parse_(s, 'td:items', []) || [];
  var archived = parse_(s, 'td:archive', []) || [];
  var live = {}, keep = {};
  archived.forEach(function (a) { keep[a.id] = 1; });
  items.forEach(function (it) {
    if (!it.id) return;
    live[it.id] = 1;
    if (!it.t || !it.t.trim() || !it.w) return;
    var col = it.c ? String(it.c) : '', h = it.t + '|' + it.w + '|' + col, m = map[it.id];
    var start = new Date(it.w), end = new Date(it.w + EVENT_MINUTES * 60000);
    if (m && m.h === h) return;
    var ev = null;
    if (m) { try { ev = cal.getEventById(m.e); } catch (err) { ev = null; } }
    if (ev) { ev.setTitle(it.t); ev.setTime(start, end); }
    else { ev = cal.createEvent(it.t, start, end); ev.removeAllReminders(); ev.addPopupReminder(REMIND_MINUTES); }
    try { ev.setColor(col); } catch (err) {}
    map[it.id] = { e: ev.getId(), h: h };
  });
  // 被使用者刪除的任務（不在清單、也不在封存）→ 刪除日曆事件
  Object.keys(map).forEach(function (id) {
    if (live[id] || keep[id]) return;
    try { var ev = cal.getEventById(map[id].e); if (ev) ev.deleteEvent(); } catch (err) {}
    delete map[id];
  });
  // 清單中把內容清空的任務也移除事件
  items.forEach(function (it) {
    if (it.id && map[it.id] && (!it.t || !it.t.trim() || !it.w)) {
      try { var ev = cal.getEventById(map[it.id].e); if (ev) ev.deleteEvent(); } catch (err) {}
      delete map[it.id];
    }
  });
  s._cal = map;
}

// 第一次部署前，在編輯器選這個函式按「執行」：會要求日曆授權，並把現有任務一次寫進日曆
function authorize() {
  var s = load_();
  reconcile_(s);
  file_().setContent(JSON.stringify(s));
}
