/**
 * Drive upload endpoint for the Psychology Master's Tracker.
 * Paste this into a new Google Apps Script project (script.google.com) while signed in to the
 * Gmail account whose Google Drive should hold the files, fill in the 3 settings below, then
 * Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 *
 * Security: every upload must carry the uploader's Supabase sign-in token. The script asks
 * Supabase who the token belongs to and only accepts emails listed in ALLOWED_EMAILS.
 * Files are saved privately in the "USA goals" folder (one subfolder per checklist item).
 */
const SUPABASE_URL = 'https://jrtikbhvgjinnesjelza.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_NR4XtmbMxAwzmRHXxTP2rA_0BrZSKGQ';
const ALLOWED_EMAILS = ['you@example.com', 'rajvi@example.com'];

const ROOT_FOLDER_NAME = 'USA goals';
const MAX_BYTES = 25 * 1024 * 1024; // 25 MB per file

function doGet() {
  return json_({ ok: true, service: 'USA goals uploader', folder: ROOT_FOLDER_NAME });
}

function doPost(e) {
  try {
    const req = JSON.parse(e.postData.contents);
    const email = verifyUser_(req.token);
    if (!email) return json_({ ok: false, error: 'Not signed in, or this email is not allowed to upload.' });

    const bytes = Utilities.base64Decode(req.data || '');
    if (!bytes.length) return json_({ ok: false, error: 'Empty file.' });
    if (bytes.length > MAX_BYTES) return json_({ ok: false, error: 'File is larger than 25 MB.' });

    const root = getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_FOLDER_NAME);
    const sub = req.subfolder ? getOrCreateFolder_(root, cleanName_(req.subfolder)) : root;
    const blob = Utilities.newBlob(bytes, req.mimeType || 'application/octet-stream', cleanName_(req.fileName || 'upload'));
    const file = sub.createFile(blob);
    file.setDescription('Uploaded by ' + email + ' via the tracker on ' + new Date().toISOString());

    return json_({
      ok: true,
      id: file.getId(),
      name: file.getName(),
      url: file.getUrl(),
      folder: sub.getName(),
      folderUrl: sub.getUrl(),
      size: bytes.length,
      uploadedBy: email
    });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function verifyUser_(token) {
  if (!token) return null;
  const res = UrlFetchApp.fetch(SUPABASE_URL + '/auth/v1/user', {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token },
    muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) return null;
  const email = String(JSON.parse(res.getContentText()).email || '').toLowerCase();
  const allowed = ALLOWED_EMAILS.map(function (x) { return x.toLowerCase(); });
  return allowed.indexOf(email) >= 0 ? email : null;
}

function getOrCreateFolder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

function cleanName_(s) {
  return String(s).replace(/[\\/:*?"<>|]/g, '-').slice(0, 120);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run this once from the editor (select it, press Run) to grant Drive access and create the folder. */
function setup() {
  const f = getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_FOLDER_NAME);
  Logger.log('Folder ready: ' + f.getUrl());
}
