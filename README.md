# Psychology Master's Tracker (Chicago, Fall 2027)

A private web app to plan and track Rajvi's applications to psychology master's programs in Chicago.

- **Programs**: 22 programs at 9 colleges with STEM status, IELTS/TOEFL minimums, deadlines, costs, scholarships, chances, admission criteria and admissions emails
- **Applications**: status, deadline countdown, letters/SOP/transcripts checkboxes, fees, decision, scholarship and net cost
- **Emails**: inquiry email template per program (copy or open in mail app), email log with follow-up reminders
- **Documents**: checklist with status and a link to where each file is kept
- **IELTS**: mock/official scores with automatic overall band, 8-week plan
- **Timeline**: Fall 2027 plan with Spring 2028 backup, add your own tasks

Static site (HTML/CSS/JS, no build step) hosted on **GitHub Pages**, data in **Supabase** (free tier). Only emails you approve can sign in and see data.

## Files

```
index.html            page shell
css/style.css         styles
js/config.js          ← put your Supabase URL + anon key here
js/store.js           database layer (Supabase, or demo mode in the browser)
js/app.js             the app
js/seed.js            program research data (used for demo mode)
supabase/schema.sql   tables + security rules
supabase/seed.sql     program data, document checklist, timeline
```

## Try it first (demo mode, no setup)

Open the site with `js/config.js` unchanged. It runs in **demo mode**: everything works but data stays in that browser only.
Locally: `python3 -m http.server 8000` in this folder, then open http://localhost:8000.

## Set up (about 15 minutes)

### 1. Supabase database
1. Create a free account at https://supabase.com → **New project** (any name, e.g. `rajvi-tracker`; choose a region near Chicago or Mumbai; save the database password somewhere safe).
2. **SQL Editor → New query** → paste all of `supabase/schema.sql` → **Run**.
3. New query → paste all of `supabase/seed.sql` → **Run**.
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

## Privacy

- A GitHub Pages site is **public**, and a free GitHub repo used for Pages must be public. Anyone can see the code and the program research. The research workbook (Excel) is kept out of the repo on purpose.
- The tracking data (applications, emails, scores, document links) lives in Supabase and is visible only after signing in with an approved email.
- **Never upload passport, bank statements, mark sheets or other personal files to GitHub.** Keep them in a private place (e.g. Google Drive) and paste only the link in the Documents tab.

## Updating the program research

Program facts were collected in December 2026 from college websites. Deadlines and fees change every year – confirm on each official page. Edit rows in Supabase **Table Editor → programs**.
