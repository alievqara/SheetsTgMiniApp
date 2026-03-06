const SPREADSHEET_ID = "ТВОЙ_ID_ТАБЛИЦЫ";
const SHEET_NAME = "Objects"; // имя вкладки в таблице

const FOLDER_IMAGES_ID = "ТВОЙ_ID_ПАПКИ_ФОТО";
const FOLDER_PDF_ID    = "ТВОЙ_ID_ПАПКИ_PDF";
const SLIDES_TEMPLATE_ID = "ТВОЙ_ID_ШАБЛОНА_SLIDES";




// Columns
const SOFT_DELETE_COL = "Удален";

// ===== FRONT =====
function doGet() {

  meta_(); // ⭐ BU ÇOX VACİBDİR

  const t = HtmlService.createTemplateFromFile("index");
  t.appUrl = ScriptApp.getService().getUrl();

  return t.evaluate()
    .setTitle("Property Catalog")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}


function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

// ===== API ROUTER =====
function api(route, payload) {
  payload = payload || {};
  Logger.log("API CALL: " + route + " | payload: " + JSON.stringify(payload));

  try {
    let res;
    switch (route) {
      case "meta":        res = meta_(); break;
      case "list":        res = list_(payload); break;
      case "get":         res = get_(payload.id); break;
      case "create":      res = create_(payload.item || {}); break;
      case "update":      res = update_(payload.id, payload.patch || {}); break;
      case "delete":      res = softDelete_(payload.id); break;
      case "uploadPhoto": res = uploadPhoto_(payload); break;
      case "generatePdf": res = generatePdf_(payload.id); break;
      default: throw new Error("Unknown route: " + route);
    }

    // ✅ HƏR ZAMAN JSON-safe qaytar
    return sanitize_(res);

  } catch (e) {
    // ✅ Heç vaxt “undefined” qaytarmayaq
    Logger.log("API ERROR: " + (e && e.stack ? e.stack : e));
    return { ok:false, error: (e && e.message) ? e.message : String(e) };
  }
}

// ===== SHEET HELPERS =====
function ss_() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}
function sh_() {
  const sh = ss_().getSheetByName(SHEET_NAME);
  if (!sh) throw new Error("Sheet not found: " + SHEET_NAME);
  return sh;
}
function table_() {
  const sh = sh_();
  const values = sh.getDataRange().getValues();
  if (!values || values.length < 1) throw new Error("Sheet empty");
  const headers = values[0].map(h => String(h).trim());
  const rows = values.slice(1).map(r => Object.fromEntries(headers.map((h,i)=>[h, r[i]])));
  return { sh, values, headers, rows };
}
function ensureCol_(name) {
  const sh = sh_();
  const headers = sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0].map(x=>String(x).trim());
  if (headers.indexOf(name) !== -1) return;
  sh.getRange(1, headers.length + 1).setValue(name);
}
function uuid_(){ return Utilities.getUuid(); }
function now_(){ return new Date(); }
function num_(v){
  if (v === null || v === undefined || v === "") return 0;
  const s = String(v).replace(/\s/g,"").replace(",",".");
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}
function findRowById_(values, headers, id){
  const idCol = headers.indexOf("ID");
  if (idCol === -1) throw new Error("ID column missing");
  for (let r=1; r<values.length; r++){
    if (String(values[r][idCol]) === String(id)) return r; // index in values
  }
  return -1;
}
function rowObj_(headers, row){
  const o = {};
  for (let i=0;i<headers.length;i++) o[headers[i]] = row[i];
  return o;
}
function writeRow_(sh, rowIdx1Based, headers, obj){
  const row = headers.map(h => (obj[h] != null ? obj[h] : ""));
  sh.getRange(rowIdx1Based, 1, 1, headers.length).setValues([row]);
}

// ===== META =====
function meta_(){
  ensureCol_(SOFT_DELETE_COL);
  ensureCol_("Фото1_ID");
  ensureCol_("Фото2_ID");
  ensureCol_("Фото3_ID");
  ensureCol_("Фото4_ID");
  ensureCol_("UpdatedAt");
  ensureCol_("CreatedAt");
  return { ok:true };
}

// ===== LIST / GET =====
function list_(){
  const t = table_();
  ensureCol_(SOFT_DELETE_COL);

  const rows = t.rows.filter(x => String(x[SOFT_DELETE_COL] || "") !== "1");

  // preview (fast)
  return rows.map(x => ({
    ID: String(x["ID"]),
    "Название": x["Название"],
    "Адрес": x["Адрес"],
    "Цена": x["Цена"],
    "Площадь": x["Площадь"],
    "Фото1_ID": x["Фото1_ID"],
    "PDF_ID": x["PDF_ID"],
    "Назначение": x["Назначение"]
  }));
}

function removeDuplicates() {
  const sh = sh_();
  const values = sh.getDataRange().getValues();
  const headers = values[0].map(h => String(h).trim());
  const idCol = headers.indexOf("ID");
  
  const seen = new Set();
  const toDelete = [];
  
  for (let i = values.length - 1; i >= 1; i--) {
    const id = String(values[i][idCol]).trim();
    if (seen.has(id)) {
      toDelete.push(i + 1); // 1-based
    } else {
      seen.add(id);
    }
  }
  
  toDelete.forEach(row => sh.deleteRow(row));
  Logger.log("Silinen satır sayısı: " + toDelete.length);
}


function get_(id){
  id = String(id || "").trim();
  if (!id) throw new Error("Missing id");

  ensureCol_(SOFT_DELETE_COL);
  const t = table_();

  Logger.log("GET: aranan id=[" + id + "]");
  Logger.log("GET: toplam satır=" + t.rows.length);

  for (var i = 0; i < t.rows.length; i++) {
    var r = t.rows[i];
    var rowId = String(r["ID"] || "").trim();
    var deleted = String(r[SOFT_DELETE_COL] || "").trim();
    if (rowId === id) {
      Logger.log("GET: bulundu satır=" + i + " deleted=[" + deleted + "]");
      if (deleted === "1") throw new Error("Object deleted");
      return r;
    }
  }

  throw new Error("Object not found: " + id);
}

// ===== CREATE / UPDATE / DELETE =====
function create_(item){
  const t = table_();
  ensureCol_(SOFT_DELETE_COL);

  const existingId = item["ID"] ? String(item["ID"]).trim() : null;
  if (existingId) {
    const exists = t.rows.find(r => String(r["ID"]).trim() === existingId);
    if (exists) return { ok: true, id: existingId }; // sessizce dön
  }

  const obj = {};
  t.headers.forEach(h => { if (item.hasOwnProperty(h)) obj[h] = item[h]; });
  obj["ID"] = uuid_();

  // calc Цена, м2 if column exists
  if (t.headers.indexOf("Цена, м2") !== -1){
    const price = num_(obj["Цена"]);
    const area  = num_(obj["Площадь"]);
    obj["Цена, м2"] = area>0 ? Math.round(price/area) : "";
  }

  obj[SOFT_DELETE_COL] = "";
  if (t.headers.indexOf("CreatedAt")!==-1) obj["CreatedAt"] = now_();
  if (t.headers.indexOf("UpdatedAt")!==-1) obj["UpdatedAt"] = now_();

  const row = t.headers.map(h => obj[h] != null ? obj[h] : "");
  t.sh.appendRow(row);

  return { ok:true, id: obj["ID"] };
}

function update_(id, patch){
  id = String(id||"").trim();
  if(!id) throw new Error("Missing id");

  const sh = sh_();
  let values = sh.getDataRange().getValues();
  let headers = values[0].map(h=>String(h).trim());

  ensureCol_(SOFT_DELETE_COL);
  values = sh.getDataRange().getValues();
  headers = values[0].map(h=>String(h).trim());

  const rowIdx = findRowById_(values, headers, id);
  if(rowIdx === -1) throw new Error("Object not found");

  const current = rowObj_(headers, values[rowIdx]);

  // apply patch only for existing headers
  Object.keys(patch).forEach(k=>{
    if (headers.indexOf(k)!==-1) current[k] = patch[k];
  });

  // recompute
  if (headers.indexOf("Цена, м2") !== -1 && (patch.hasOwnProperty("Цена") || patch.hasOwnProperty("Площадь"))){
    const price = num_(current["Цена"]);
    const area  = num_(current["Площадь"]);
    current["Цена, м2"] = area>0 ? Math.round(price/area) : "";
  }

  if (headers.indexOf("UpdatedAt")!==-1) current["UpdatedAt"] = now_();

  writeRow_(sh, rowIdx+1, headers, current);
  return { ok:true, id };
}

function softDelete_(id){
  id = String(id||"").trim();
  if(!id) throw new Error("Missing id");

  const sh = sh_();
  let values = sh.getDataRange().getValues();
  let headers = values[0].map(h=>String(h).trim());

  ensureCol_(SOFT_DELETE_COL);
  values = sh.getDataRange().getValues();
  headers = values[0].map(h=>String(h).trim());

  const rowIdx = findRowById_(values, headers, id);
  if(rowIdx === -1) throw new Error("Object not found");

  const current = rowObj_(headers, values[rowIdx]);
  current[SOFT_DELETE_COL] = "1";
  if (headers.indexOf("UpdatedAt")!==-1) current["UpdatedAt"] = now_();

  writeRow_(sh, rowIdx+1, headers, current);
  return { ok:true, id };
}

// ===== DRIVE: PHOTO UPLOAD =====
function uploadPhoto_(p){
  const id = String(p.id||"").trim();
  const slot = Number(p.slot||0);
  if(!id) throw new Error("Missing id");
  if(!(slot>=1 && slot<=5)) throw new Error("slot must be 1..5");


  const mimeType = String(p.mimeType || "application/octet-stream");
  const fileName = uuid_() + "." + (mimeType.split("/")[1] || "jpg");
  const base64 = String(p.base64 || "");
  if(!base64) throw new Error("Missing base64");

  const bytes = Utilities.base64Decode(base64);
  const blob = Utilities.newBlob(bytes, mimeType, fileName);

  const folder = DriveApp.getFolderById(FOLDER_IMAGES_ID);
  const file = folder.createFile(blob);

  // make accessible by link (for thumbnails in webview)
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  // save fileId into Sheet
  const colName = "Фото"+slot+"_ID";
  update_(id, { [colName]: file.getId() });

  return {
    ok:true,
    fileId: file.getId(),
    url: file.getUrl(),
    thumb: driveThumbUrl_(file.getId(), 240)
  };
}

function driveThumbUrl_(fileId, size){
  const sz = size || 200;
  return "https://drive.google.com/thumbnail?id=" + encodeURIComponent(fileId) + "&sz=w" + sz;
}

function sanitize_(data){
  return JSON.parse(JSON.stringify(data, function(key, value){
    // Date → ISO string
    if (value instanceof Date) return value.toISOString();
    return value;
  }));
}

// ===== PDF: SLIDES TEMPLATE -> PDF =====
function generatePdf_(id){
  id = String(id||"").trim();
  if(!id) throw new Error("Missing id");

  cleanOldPdfs_(); // əvvəl təmizləyirik

  const obj = get_(id);

  const pdfFolder = DriveApp.getFolderById(FOLDER_PDF_ID);
  const templateFile = DriveApp.getFileById(SLIDES_TEMPLATE_ID);

  // 1️⃣ copy template
  const copy = templateFile.makeCopy(
    "PDF_" + (obj["Название"] || id) + "_" + Date.now(),
    pdfFolder
  );

  const presId = copy.getId();
  const pres = SlidesApp.openById(presId);

  // 2️⃣ replace placeholders
  pres.replaceAllText("{{Название}}", safe_(obj["Название"]));
  pres.replaceAllText("{{Адрес}}", safe_(obj["Адрес"]));
  pres.replaceAllText("{{Метро}}", safe_(obj["Метро"]));
  pres.replaceAllText("{{Назначение}}", safe_(obj["Назначение"]));
  pres.replaceAllText("{{Площадь}}", safe_(obj["Площадь"]));
  pres.replaceAllText("{{Этаж}}", safe_(obj["Этаж"]));
  pres.replaceAllText("{{Цена}}", safe_(obj["Цена"]));
  pres.replaceAllText("{{Цена_м2}}", safe_(obj["Цена, м2"]));
  pres.replaceAllText("{{Инвест_идея}}", safe_(obj["Инвест идея"]));
  pres.replaceAllText("{{Имя_брокера}}", safe_(obj["Имя брокера"]));
  pres.replaceAllText("{{Телефон_брокера}}", safe_(obj["Телефон брокера"]));
  pres.replaceAllText("{{ТГ_брокера}}", safe_(obj["ТГ брокера"]));
  insertImages_(pres, obj);

  pres.saveAndClose();
  Utilities.sleep(200);

  // 3️⃣ export to PDF
  const pdfBlob = exportSlidesToPdf_(presId)
    .setName((obj["Название"] || "property") + ".pdf");

  const pdfFile = pdfFolder.createFile(pdfBlob);
  pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);


  // 4️⃣ delete temporary slides copy
  copy.setTrashed(true);

  const viewUrl = "https://drive.google.com/file/d/" + pdfFile.getId() + "/view";


  return {
  ok:true,
  pdfId: pdfFile.getId(),
  pdfUrl: viewUrl
};
}

function cleanOldPdfs_(){
  const folder = DriveApp.getFolderById(FOLDER_PDF_ID);
  const files = folder.getFiles();
  const now = Date.now();
  const limit = 3 * 60 * 60 * 1000; // 3 saat

  while (files.hasNext()){
    const file = files.next();
    if (file.getMimeType() === "application/pdf"){
      const created = file.getDateCreated().getTime();
      if (now - created > limit){
        file.setTrashed(true);
      }
    }
  }
}

function insertImages_(pres, obj){

  const slides = pres.getSlides();

  slides.forEach(slide => {

    const shapes = slide.getShapes();

    shapes.forEach(shape => {

      const text = shape.getText().asString().trim();

      if(text === "{{PHOTO1}}"){
        placeImage_(slide, shape, obj["Фото1_ID"]);
      }

      if(text === "{{PHOTO2}}"){
        placeImage_(slide, shape, obj["Фото2_ID"]);
      }

      if(text === "{{PHOTO3}}"){
        placeImage_(slide, shape, obj["Фото3_ID"]);
      }

      if(text === "{{PHOTO4}}"){
        placeImage_(slide, shape, obj["Фото4_ID"]);
      }

    });

  });

}

function placeImage_(slide, shape, fileId){

  if(!fileId) return;

  try{

    const file = DriveApp.getFileById(fileId);
    const blob = file.getBlob();

    const left = shape.getLeft();
    const top = shape.getTop();
    const width = shape.getWidth();
    const height = shape.getHeight();

    slide.insertImage(blob, left, top, width, height);

    shape.remove();

  }catch(e){
    Logger.log("Image error: " + e);
  }

}

function exportSlidesToPdf_(fileId){
  const url = "https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(fileId) + "/export?mimeType=application/pdf";

  const attempts = 6;              // 6 dəfə yoxlayırıq
  let lastErr = null;

  for (let i = 0; i < attempts; i++){
    try{
      const res = UrlFetchApp.fetch(url, {
        headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() },
        muteHttpExceptions: true
      });

      const code = res.getResponseCode();

      if (code === 200){
        return res.getBlob();
      }

      // 403/404/500 bəzən export hələ hazır deyil — retry
      lastErr = new Error("PDF export failed: " + code + " " + res.getContentText());

    }catch(e){
      lastErr = e;
    }

  }

  throw lastErr || new Error("PDF export failed: unknown error");
}

function safe_(v){
  return (v===null || v===undefined) ? "" : String(v);
}





















function runAllTests() {
  const results = [];
  
  function test(name, fn) {
    try {
      const start = Date.now();
      const result = fn();
      const ms = Date.now() - start;
      Logger.log("✅ " + name + " (" + ms + "ms): " + JSON.stringify(result).substring(0, 200));
      results.push({ name, status: "OK", ms });
    } catch(e) {
      Logger.log("❌ " + name + ": " + e.message);
      results.push({ name, status: "FAIL", error: e.message });
    }
  }

  // 1. meta
  test("meta", () => meta_());

  // 2. list
  var items;
  test("list", () => {
    items = list_({});
    Logger.log("   → " + items.length + " объектов");
    return { count: items.length };
  });

  // 3. get (первый живой ID из list)
  var firstId = items && items[0] ? String(items[0].ID) : null;
  Logger.log("   → test ID: " + firstId);

  test("get", () => {
    if (!firstId) throw new Error("Нет ID из list");
    return get_(firstId);
  });

  // 4. create
  var newId;
  test("create", () => {
    const res = create_({
      "Название": "TEST объект",
      "Назначение": "Тест",
      "Адрес": "Тест, ул. Тестовая, 1",
      "Площадь": "50",
      "Цена": "100000"
    });
    newId = res.id;
    return res;
  });

  // 5. update
  test("update", () => {
    if (!newId) throw new Error("Нет ID из create");
    return update_(newId, { "Название": "TEST объект UPDATED" });
  });

  // 6. get после update
  test("get after update", () => {
    if (!newId) throw new Error("Нет ID");
    const obj = get_(newId);
    Logger.log("   → Название: " + obj["Название"]);
    return { название: obj["Название"] };
  });

  // 7. softDelete
  test("softDelete", () => {
    if (!newId) throw new Error("Нет ID");
    return softDelete_(newId);
  });

  // 8. get после delete (должен бросить ошибку)
  test("get after delete (должен упасть)", () => {
    if (!newId) throw new Error("Нет ID");
    const obj = get_(newId);
    if (obj) throw new Error("Объект НЕ удалён — это баг!");
    return { ok: true };
  });

  // 9. api router
  test("api router: list", () => api("list", {}));
  test("api router: get",  () => {
    if (!firstId) throw new Error("Нет ID");
    return api("get", { id: firstId });
  });

  // итог
  Logger.log("=== ИТОГ ===");
  results.forEach(r => {
    Logger.log((r.status === "OK" ? "✅" : "❌") + " " + r.name + (r.error ? " → " + r.error : " → OK"));
  });

  const failed = results.filter(r => r.status === "FAIL" && r.name !== "get after delete (должен упасть)");
  Logger.log("Провалено: " + failed.length + " / " + results.length);
  
  return results;
}