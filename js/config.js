// Fill these two values from Supabase: Project Settings → API.
// The "anon public" key is safe to publish: the database only lets in the emails listed in allowed_users.
// While these still say YOUR-..., the site runs in DEMO MODE (data saved only in this browser).
window.APP_CONFIG = {
  SUPABASE_URL: "https://YOUR-PROJECT-REF.supabase.co",
  SUPABASE_ANON_KEY: "YOUR-ANON-PUBLIC-KEY",
  LIVING_COST_PER_YEAR: 26000,
  // Google Apps Script web-app URL (ends in /exec) that saves uploads to the "USA goals" Drive folder. Leave empty to hide uploads.
  DRIVE_UPLOAD_URL: "" // USD estimate for living + insurance + books (change if needed)
};
