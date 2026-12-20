# Psychology Master's Tracker (Chicago, Fall 2027)

A private web app to plan and track Rajvi's applications to psychology master's programs in Chicago.

- **Programs**: 25 programs in Chicago with STEM status, IELTS/TOEFL minimums, deadlines, costs, scholarships, chances, admission criteria and admissions emails
- **STEM & Fees**: programs grouped by STEM status (yes / confirm / no) with tuition, application fee and estimated total cost
- **Best Options**: career paths that fit her background, plus Chicago courses that lead there
- **Scholarships**: grouped by when to apply (before admission, after an offer, with the application, next round)
- **Applications**: status, deadline countdown, letters/SOP/transcripts checkboxes, fees, decision, scholarship and net cost
- **Emails**: inquiry email template per program (copy or open in mail app), email log with follow-up reminders
- **Documents**: checklist with status, plus drag-and-drop upload straight into a private **USA goals** folder in Google Drive (details saved in the database)
- **IELTS**: mock/official scores with automatic overall band, 8-week plan
- **About Rajvi**: her education, experience and goals (public page; edit in `js/options.js`)
- **Timeline**: Fall 2027 plan with Spring 2028 backup, add your own tasks

Static site (HTML/CSS/JS, no build step) hosted on **GitHub Pages**, data in **Supabase** (free tier). Only emails you approve can sign in and see data.

## Files

```
index.html            page shell
css/style.css         styles
js/config.js          ← put your Supabase URL + anon key here
js/store.js           database layer (Supabase, or demo mode in the browser)
js/app.js             the app
js/options.js         Best Options and Scholarships content (edit here)
js/seed.js            program research data (used for demo mode)
supabase/schema.sql   tables + security rules
supabase/seed.sql     program data, document checklist, timeline
supabase/add_brochures.sql  adds missing courses + brochure links (run after seed.sql, and after every update)
apps-script/Code.gs   Google Drive upload endpoint (Google Apps Script)
```

## Try it first (demo mode, no setup)

Open the site with `js/config.js` unchanged. It runs in **demo mode**: everything works but data stays in that browser only.
Locally: `python3 -m http.server 8000` in this folder, then open http://localhost:8000.

## Set up (about 15 minutes)

### 1. Supabase database
1. Create a free account at https://supabase.com → **New project** (any name, e.g. `rajvi-tracker`; choose a region near Chicago or Mumbai; save the database password somewhere safe).
2. **SQL Editor → New query** → paste all of `supabase/schema.sql` → **Run**.
3. New query → paste all of `supabase/seed.sql` → **Run**.
   Then a new query → paste all of `supabase/add_brochures.sql` → **Run** (adds every course and its brochure links).
4. New query → add the two people allowed to sign in (use your real emails) → **Run**:
   ```sql
   insert into allowed_users (email) values ('you@example.com'), ('rajvi@example.com');
   ```
5. **Project Settings → API**: copy the **Project URL** and the **anon public** key into `js/config.js`.
   (The anon key is meant to be public. The security rules only let the allowed emails read or write data. Never put the `service_role` key in this repo.)

### 2. GitHub Pages
1. Create a repository on GitHub (e.g. `Rajvi_goals`) and push this folder:
   ```bash
   git remote add origin https://github.com/jinenmodi810/Rajvi_goals.git
   git push -u origin main
   ```
2. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)`** → Save.
3. After a minute the site is live at `https://jinenmodi810.github.io/Rajvi_goals/`.

### 3. Connect sign-in to your site address
In Supabase: **Authentication → URL Configuration**
- **Site URL**: `https://jinenmodi810.github.io/Rajvi_goals/`
- **Redirect URLs**: add the same address.

Open the site, enter your email, click the link you receive. Done.


### 4. Google Drive uploads (optional, about 5 minutes)
Files dropped on the **Documents** page are saved in a **USA goals** folder in the Google Drive of the Gmail account you use here.
1. Sign in to that Gmail account and open https://script.google.com → **New project**. Name it `USA goals uploader`.
2. Delete the sample code, paste all of `apps-script/Code.gs`, and fill in the 3 settings at the top:
   `SUPABASE_URL`, `SUPABASE_ANON_KEY` (same as `js/config.js`) and `ALLOWED_EMAILS` (your email and Rajvi's – the same ones as in `allowed_users`).
3. Choose the function **setup** in the toolbar → **Run** → **Review permissions** → pick the Gmail account → Advanced → *Go to USA goals uploader* → **Allow**. (It's your own script, so Google shows the "unverified app" screen.) This creates the **USA goals** folder.
4. **Deploy → New deployment →** type **Web app** · Execute as **Me** · Who has access **Anyone** → **Deploy**. Copy the **Web app URL** (ends in `/exec`).
5. Paste it into `js/config.js` as `DRIVE_UPLOAD_URL` and push.
6. In Google Drive, right-click the **USA goals** folder → **Share** → add Rajvi's Gmail (Editor), so she can open the files too.

"Anyone" here only means the address can be reached; the script refuses every upload that doesn't come with a valid sign-in from one of the allowed emails. If you change Code.gs later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

## Privacy

- A GitHub Pages site is **public**, and a free GitHub repo used for Pages must be public. Anyone can see the code and the program research. The research workbook (Excel) is kept out of the repo on purpose.
- The tracking data (applications, emails, scores, document links) lives in Supabase and is visible only after signing in with an approved email.
- **Never upload passport, bank statements, mark sheets or other personal files to GitHub.** Use the Documents page upload (Google Drive, private) instead.
- Uploaded files stay private in Google Drive. Only the file name, size, Drive link and uploader are stored in Supabase.

## Publishing changes

After editing any CSS or JS file, raise every `?v=` number in `index.html` (for example `?v=3` to `?v=4`). Otherwise browsers may keep using the old files for a while.

## Updating the program research

Program facts were collected in December 2026 from college websites. Deadlines and fees change every year – confirm on each official page. Edit rows in Supabase **Table Editor → programs**.
