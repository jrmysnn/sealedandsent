/**
 * RSVP → Google Sheets (for the STATIC version)
 *
 * 1. Create a new Google Sheet. Menu: Extensions → Apps Script.
 * 2. Delete the sample code, paste this whole file, click Save.
 * 3. Click Deploy → New deployment → type "Web app".
 *      Execute as: Me      Who has access: Anyone
 * 4. Click Deploy, allow access, and copy the Web app URL.
 * 5. In config.js set:   provider: 'google-sheets',  endpoint: '<that URL>'
 * Every RSVP now appears as a new row in the sheet.
 */
const FIELDS = ['submittedAt', 'name', 'email', 'attending', 'guests', 'meal', 'message'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(FIELDS);
    const p = e.parameter || {};
    if (p.website) return ok(); // spam honeypot
    const safe = (v) => { v = String(v || '').slice(0, 1000); return /^[=+\-@]/.test(v) ? "'" + v : v; };
    sheet.appendRow(FIELDS.map((f) => safe(p[f])));
    return ok();
  } finally {
    lock.releaseLock();
  }
}

function ok() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
