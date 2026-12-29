// Rajvi – Psychology Master's Tracker (vanilla JS, no build step)
(() => {
  const S = window.Store;
  const LIVING = (window.APP_CONFIG && window.APP_CONFIG.LIVING_COST_PER_YEAR) || 26000;
  const TABLES = ["programs", "applications", "emails", "documents", "ielts_scores", "ielts_logs", "tasks", "files"];
  const DRIVE_URL = (window.APP_CONFIG && window.APP_CONFIG.DRIVE_UPLOAD_URL) || "";
  const MAX_MB = 25;
  const state = {};
  TABLES.forEach((t) => (state[t] = []));
  const ui = { q: "", college: "", stem: "", chance: "", track: "" };

  const STATUSES = ["Not started", "Researching", "Inquiry sent", "In progress", "Submitted", "Interview", "Admitted", "Waitlisted", "Rejected", "Accepted offer"];
  const DECISIONS = ["", "Pending", "Admitted", "Admitted + scholarship", "Waitlisted", "Rejected"];
  const DOC_STATUS = ["Not started", "In progress", "Ready", "Sent"];

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => (n || n === 0) && !isNaN(n) ? "$" + Math.round(Number(n)).toLocaleString("en-US") : "—";
  const fmtSize = (b) => !b ? "—" : b < 1048576 ? Math.max(1, Math.round(b / 1024)) + " KB" : (b / 1048576).toFixed(1) + " MB";
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const parseD = (s) => { if (!s) return null; const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const daysLeft = (s) => { const d = parseD(s); return d ? Math.round((d - today()) / 864e5) : null; };
  const fmtD = (s) => { const d = parseD(s); return d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"; };
  const addDays = (s, n) => { const d = parseD(s) || today(); d.setDate(d.getDate() + n); return iso(d); };
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  // Dashboard daily card: plan progress, next step, IELTS word and study tip (change every day).
  const dailyCard = () => {
    const D = window.DAILY; if (!D) return "";
    const now = new Date(), day = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5) + now.getFullYear() * 366;
    const [w, mean, ex] = D.words[day % D.words.length], [tipT, tip] = D.tips[day % D.tips.length];
    const done = state.tasks.filter((t) => t.done).length, all = state.tasks.length, pct = all ? Math.round(done / all * 100) : 0;
    const next = state.tasks.filter((t) => !t.done).sort((a, b) => (a.due || "9").localeCompare(b.due || "9"))[0];
    return `<section class="daily">
      <div class="box"><div class="lbl">Plan progress</div><div class="word">${pct}%</div><div class="prog"><span style="width:${pct}%"></span></div><div class="small">${done} of ${all} tasks done</div>
        ${next ? `<p class="small" style="margin:10px 0 0"><b>Today's small step:</b> ${esc(next.title)} <a href="#timeline">→</a></p>` : "<p>All tasks done 🎉</p>"}</div>
      <div class="box"><div class="lbl">IELTS word of the day</div><div class="word">${esc(w)}</div><div>${esc(mean)}</div><div class="ex">“${esc(ex)}”</div></div>
      <div class="box"><div class="lbl">Psychology study tip</div><div class="word">${esc(tipT)}</div><div>${esc(tip)}</div></div>
    </section><p class="swipe-hint">Swipe for today's word and tip →</p>`;
  };
  const prog = (id) => state.programs.find((p) => p.id === Number(id));
  // Minutes as a whole number ("45 min" -> 45, "47.5" -> 48); empty -> null.
  const toMin = (v) => { const n = parseFloat(String(v ?? "").replace(/[^\d.]/g, "")); return Number.isFinite(n) ? Math.round(n) : null; };
  // Disable a form's buttons while it saves, so a double tap does not save twice.
  async function busy(form, fn) {
    if (form._busy) return null;
    form._busy = true;
    const bs = [...form.querySelectorAll("button")]; bs.forEach((x) => (x.disabled = true));
    const old = bs.map((x) => x.textContent); if (bs[bs.length - 1]) bs[bs.length - 1].textContent = "Saving…";
    try { return await fn(); } finally { form._busy = false; bs.forEach((x, i) => { x.disabled = false; x.textContent = old[i]; }); }
  }
  const appFor = (pid) => state.applications.find((a) => a.program_id === pid);
  const opts = (list, cur) => list.map((v) => `<option ${v === cur ? "selected" : ""}>${esc(v)}</option>`).join("");
  const dayBadge = (s) => {
    const n = daysLeft(s);
    if (n === null) return `<span class="pill grey">Rolling / check</span>`;
    if (n < 0) return `<span class="pill grey">Passed ${-n}d ago</span>`;
    return `<span class="pill ${n <= 30 ? "red" : n <= 60 ? "amber" : "green"}">${n} days left</span>`;
  };
  const stemPill = (s) => `<span class="pill ${String(s).startsWith("YES") ? "green" : ["Likely", "Possibly", "Ask", "No (confirm)"].includes(s) ? "amber" : "grey"}">STEM: ${esc(s)}</span>`;
  const chancePill = (c) => `<span class="pill ${c === "Likely" ? "green" : c === "Target" ? "blue" : "amber"}">${esc(c)}</span>`;
  const remindBtn = (due, title, track) => !due ? "" : state.tasks.some((t) => t.title === title)
    ? `<a class="btn ghost" href="#timeline">In timeline</a>`
    : `<button class="ghost" data-remind="${esc(title)}" data-due="${esc(due)}" data-group="${esc(track)}">+ Add to timeline</button>`;
  function toast(msg, bad) {
    const t = $("#toast"); t.textContent = msg; t.className = "toast" + (bad ? " bad" : "");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add("hidden"), 2600);
  }
  async function act(fn, ok) {
    try { const r = await fn(); if (ok) toast(ok); return r; }
    catch (e) { console.error(e); toast("Error: " + (e.message || e), true); }
  }

  // ---------- data ----------
  async function loadAll() {
    const res = await Promise.all(TABLES.map((t) => S.list(t)));
    TABLES.forEach((t, i) => (state[t] = res[i] || []));
  }
  async function save(t, id, patch) {
    const r = await act(() => S.update(t, id, patch), "Saved");
    const row = state[t].find((x) => x.id === id);
    if (r && row) Object.assign(row, r);
    return r;
  }
  async function add(t, row, msg) {
    const r = await act(() => S.insert(t, row), msg || "Added");
    if (r) state[t].push(r);
    return r;
  }
  async function del(t, id) {
    if (!confirm("Delete this item?")) return;
    const ok = await act(() => S.remove(t, id).then(() => true), "Deleted");
    if (ok) state[t] = state[t].filter((x) => x.id !== id);
  }

  // ---------- views ----------

  // Brochure / official course document links for a course.
  function brochureLinks(list) {
    if (!list || !list.length) return "";
    return `<div class="brochures"><b>Brochure & course details:</b> ${list.map((b) => `<a class="chip" href="${esc(b.url)}" target="_blank" rel="noopener">${/pdf|word/i.test(b.label) ? "📄 " : "🔗 "}${esc(b.label)}</a>`).join(" ")}</div>`;
  }


  // ---------- app-like extras ----------
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  let me = "";
  const firstName = () => (/^(mrajvi|rajvi)/i.test(me) ? "Rajvi" : /^jinen/i.test(me) ? "Jinen" : "");
  function ieltsStreak() {
    const days = new Set(state.ielts_logs.map((l) => l.log_date));
    const d = new Date(); let n = 0;
    if (!days.has(iso(d))) d.setDate(d.getDate() - 1);
    while (days.has(iso(d))) { n++; d.setDate(d.getDate() - 1); }
    return { n, today: days.has(iso(new Date())) };
  }
  // Chat history: Supabase table "chat_messages" when it exists, otherwise kept on this phone.
  const chat = { msgs: [], local: true, busy: false, queue: [], err: "" };
  const chatKey = () => "rajvi_chat_" + (me || "demo");
  async function loadChat() {
    try {
      if (!S.live) throw new Error("demo");
      chat.msgs = await S.list("chat_messages"); chat.local = false;
    } catch (e) {
      chat.local = true;
      try { chat.msgs = JSON.parse(localStorage.getItem(chatKey()) || "[]"); } catch (x) { chat.msgs = []; }
    }
  }
  async function saveChat(role, content) {
    const m = { role, content, created_at: new Date().toISOString() };
    if (!chat.local) {
      try { const r = await S.insert("chat_messages", { role, content }); chat.msgs.push(r); return; }
      catch (e) { chat.local = true; }
    }
    m.id = Date.now(); chat.msgs.push(m);
    try { localStorage.setItem(chatKey(), JSON.stringify(chat.msgs.slice(-200))); } catch (e) { /* full */ }
  }
  // Tiny, safe formatter for Coach replies: **bold**, bullet lines, line breaks.
  // Headings (#), **bold**, *italic*, bullet and numbered lines, line breaks.
  function fmtChat(t) {
    return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*(?!\s)([^*\n]+?)\*(?!\*)/g, "$1<i>$2</i>")
      .split("\n").map((l) => /^\s*#{1,6}\s+/.test(l) ? `<span class="h">${l.replace(/^\s*#{1,6}\s+/, "")}</span>`
        : /^\s*([-*•]|\d+[.)])\s+/.test(l) ? `<span class="li">${l.replace(/^\s*([-*•])\s+/, "• ").replace(/^\s+/, "")}</span>` : l).join("<br>")
      .replace(/(<\/span>)<br>/g, "$1");
  }
  const QUICK = [
    "What should I study today?",
    "Give me an IELTS Speaking Part 2 cue card",
    "Give me a Writing Task 2 question and check my answer",
    "Which application deadline is next?",
    "Compare Roosevelt I/O and Elmhurst I/O for me",
    "Draft an inquiry email to Elmhurst admissions",
    "5 advanced words for IELTS with examples",
    "Am I on track for Fall 2027?",
  ];
  function bubble(m) {
    return `<div class="msg ${m.role === "user" ? "me" : "bot"}">${m.role === "user" ? "" : '<span class="av">ψ</span>'}<div class="b">${m.role === "user" ? esc(m.content).replace(/\n/g, "<br>") : fmtChat(m.content)}</div></div>`;
  }
  // Everything inside the chat list: saved messages, questions waiting their turn, the last error, typing dots.
  function chatListHTML() {
    if (!chat.msgs.length && !chat.queue.length && !chat.busy && !chat.err) return `<div id="chat-empty" class="chat-empty"><p>Hi${firstName() ? " " + esc(firstName()) : ""}! Ask me anything – or tap one to start:</p></div>`;
    return chat.msgs.map(bubble).join("")
      + chat.queue.map((t) => bubble({ role: "user", content: t }).replace('class="msg me"', 'class="msg me waiting"')).join("")
      + (chat.err ? `<div class="msg bot err"><span class="av">!</span><div class="b">${esc(chat.err)}</div></div>` : "")
      + (chat.busy ? `<div class="msg bot typing"><span class="av">ψ</span><div class="b"><i></i><i></i><i></i></div></div>` : "");
  }
  function paintChat() { const box = $("#chat-list"); if (box) { box.innerHTML = chatListHTML(); scrollChat(); } }
  // Questions can be sent at any time: while Coach is answering, new ones wait and are answered in order.
  async function sendChat(text) {
    text = (text || "").trim();
    if (!text) return;
    const input = $("#chat-input");
    if (input) { input.value = ""; input.style.height = ""; }
    chat.err = "";
    chat.queue.push(text);
    paintChat();
    if (chat.busy) return;
    chat.busy = true;
    try {
      while (chat.queue.length) {
        await saveChat("user", chat.queue.shift());
        paintChat();
        const hist = chat.msgs.slice(-12).map((m) => ({ role: m.role, content: m.content }));
        const r = await S.ask(hist);
        await saveChat("assistant", (r && r.reply) || "Sorry, I didn't get an answer. Please try again.");
        paintChat();
      }
    } catch (e) {
      chat.err = (e && e.message) || String(e);
      // Questions still waiting go back into the box so nothing typed is lost.
      if (chat.queue.length) { const i = $("#chat-input"); if (i) i.value = chat.queue.join("\n"); chat.queue = []; }
    } finally {
      chat.busy = false;
      paintChat();
    }
  }
  function scrollChat() { const b = $("#chat-list"); if (b) b.scrollTop = b.scrollHeight; window.scrollTo(0, document.body.scrollHeight); }

  // ---------- Free IELTS practice tests + raw score → band ----------
  // Approximate conversion tables used by IELTS prep materials (Academic). Official tests vary slightly per paper.
  const LIST_BANDS = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]];
  const READ_BANDS = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]];
  // Up to 9 = already a band; 10–40 = number of correct answers out of 40.
  function toBand(v, table) {
    if (v === "" || v === null || v === undefined || isNaN(Number(v))) return null;
    const n = Number(v);
    if (n <= 9) return n;
    const raw = Math.min(40, Math.round(n));
    return table.find(([min]) => raw >= min)[1];
  }
  const PRACTICE = [
    { name: "British Council – IELTS Ready", tag: "Best free mock", what: "Free sign-up. 50-min mini mock with AI feedback and an estimated band, plus 2 full mock tests with feedback and model answers.", url: "https://takeielts.britishcouncil.org/prepare/ielts-ready" },
    { name: "IELTS on computer – full familiarisation test", tag: "Feels like test day", what: "British Council. Full Listening, Reading and Writing on the real computer screens (2 h 30). Listening and Reading results emailed to you.", url: "https://takeielts.britishcouncil.org/take-ielts/prepare/computer-delivered-ielts/familiarisation-test" },
    { name: "British Council – free practice tests", tag: "All 4 skills", what: "Practice questions from past papers for Listening, Reading, Writing and Speaking, with answers.", url: "https://takeielts.britishcouncil.org/prepare/free-practice-tests" },
    { name: "IDP – computer practice tests", tag: "Answer keys", what: "IDP's computer-screen practice tests for Listening, Academic Reading and Writing. Check answers at the bottom of the page.", url: "https://ielts.com.au/prepare/ielts-familiarisation-tests" },
    { name: "IELTS by IDP app (iPhone)", tag: "India extras", what: "Free app. In India it includes Cambridge sample Listening and Reading tests with instant marking, plus booking and results.", url: "https://apps.apple.com/in/app/ielts-by-idp/id1623340137" },
  ];
  function practiceCard() {
    return `<section class="card"><h2>Free practice tests</h2>
      <p class="muted small">Take a test in one of these, then log the score below – type the band, or for Listening/Reading the number correct out of 40 and it's turned into a band for you.</p>
      <div class="prac">${PRACTICE.map((r) => `<a class="prac-item" href="${esc(r.url)}" target="_blank" rel="noopener">
        <div><b>${esc(r.name)}</b> <span class="pill">${esc(r.tag)}</span><div class="small muted">${esc(r.what)}</div></div><span class="go">›</span></a>`).join("")}</div>
    </section>`;
  }
  // ---------- IELTS daily class log ----------
  const SECTIONS = ["Listening", "Reading", "Writing", "Speaking", "Vocabulary", "Grammar", "Full mock"];
  const SEC_COLOR = { Listening: "#3b82c4", Reading: "#2f8f6b", Writing: "#b7791f", Speaking: "#9b4dca", Vocabulary: "#c2410c", Grammar: "#0f766e", "Full mock": "#be123c" };
  function dailyLog() {
    const logs = [...state.ielts_logs].sort((a, b) => (b.log_date || "").localeCompare(a.log_date || "") || b.id - a.id);
    const today = iso(new Date());
    const dayStr = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
    const days = new Set(logs.map((l) => l.log_date));
    let streak = 0; for (let i = days.has(today) ? 0 : 1; days.has(dayStr(i)); i++) streak++;
    const since = (n) => logs.filter((l) => l.log_date >= dayStr(n - 1));
    const mins = (arr) => arr.reduce((m, l) => m + (Number(l.minutes) || 0), 0);
    const hrs = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60 ? (m % 60) + "m" : ""}` : `${m}m`);
    const last30 = since(30);
    const perSec = SECTIONS.map((sec) => { const a = last30.filter((l) => l.section === sec); const last = logs.find((l) => l.section === sec); return { sec, n: a.length, m: mins(a), last: last && last.log_date }; });
    const maxN = Math.max(1, ...perSec.map((x) => x.n));
    const scored = (sec) => logs.filter((l) => l.section === sec && l.score);
    const scoreCards = SECTIONS.map((sec) => ({ sec, list: scored(sec) })).filter((x) => x.list.length);
    // 5-week calendar, Monday first
    const start = new Date(); start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - 28);
    const cells = []; for (let i = 0; i < 35; i++) { const d = new Date(start); d.setDate(start.getDate() + i); cells.push(iso(d)); }
    const byDay = {}; logs.forEach((l) => (byDay[l.log_date] = byDay[l.log_date] || []).push(l));
    const filt = ui.logSec || "";
    const shown = logs.filter((l) => !filt || l.section === filt);
    const groups = []; shown.forEach((l) => { const g = groups[groups.length - 1]; if (g && g.date === l.log_date) g.items.push(l); else groups.push({ date: l.log_date, items: [l] }); });
    return `<section class="card"><h2>IELTS daily class log</h2>
      <p class="muted small">Tick every section she did, one or several. Each section gets its own score, minutes and remarks. Save a class and a mock test separately: both stay on the same date.</p>
      <form id="ielts-log-form" class="form">
        <div class="row"><label>Date<input type="date" name="log_date" value="${esc(ui.logDate || today)}"></label>
        <label>Where<select name="kind">${opts(["Class", "Self-study", "Mock test", "Tutor / 1-to-1"], ui.logKind || "Class")}</select></label></div>
        <div class="sec-pick">${SECTIONS.map((sec) => `<label class="sec-chip" style="--c:${SEC_COLOR[sec]}"><input type="checkbox" name="section" value="${sec}"><span>${sec}</span></label>`).join("")}</div>
        <div id="sec-scores" class="sec-scores"><p class="muted small">Tick a section above to add its score.</p></div>
        <label>Homework<input name="homework" placeholder="e.g. 2 essays"></label>
        <label>General note for the day (optional)<input name="notes" placeholder="e.g. felt tired, short class"></label>
        <button>Save today's class</button>
      </form>
    </section>
    <section class="card"><h2>IELTS dashboard</h2>
      <div class="stats">
        <div class="stat"><b>${streak}</b><span>day streak</span></div>
        <div class="stat"><b>${new Set(since(7).map((l) => l.log_date)).size}/7</b><span>days studied this week</span></div>
        <div class="stat"><b>${hrs(mins(since(7)))}</b><span>study time, last 7 days</span></div>
        <div class="stat"><b>${days.size}</b><span>days logged in total</span></div>
        <div class="stat"><b>${logs[0] ? fmtD(logs[0].log_date).replace(/, \d{4}$/, "") : "—"}</b><span>last class</span></div>
      </div>
      <div class="grid2 ielts-dash">
        <div><h3>Last 5 weeks</h3>
          <div class="cal"><div class="cal-h">${["M", "T", "W", "T", "F", "S", "S"].map((x) => `<span>${x}</span>`).join("")}</div>
          <div class="cal-g">${cells.map((c) => { const it = byDay[c] || []; const secs = [...new Set(it.map((l) => l.section))]; return `<span class="cal-d ${c === today ? "today" : ""} ${c > today ? "future" : ""}" title="${fmtD(c)}${secs.length ? ": " + esc(secs.join(", ")) : ""}"><i>${Number(c.slice(8))}</i><em>${secs.map((x) => `<b style="background:${SEC_COLOR[x] || "#888"}"></b>`).join("")}</em></span>`; }).join("")}</div></div>
          <p class="muted small">Each coloured dot is a section done that day.</p></div>
        <div><h3>Sections, last 30 days</h3>
          <table class="sec-table"><tbody>${perSec.map((x) => `<tr><td><span class="dot" style="background:${SEC_COLOR[x.sec]}"></span>${x.sec}</td>
            <td class="wide"><div class="sbar"><span style="width:${(x.n / maxN) * 100}%;background:${SEC_COLOR[x.sec]}"></span></div></td>
            <td class="nowrap small">${x.n}× · ${hrs(x.m)}</td><td class="nowrap small muted">${x.last ? (x.last === today ? "today" : `${Math.round((parseD(today) - parseD(x.last)) / 864e5)}d ago`) : "not yet"}</td></tr>`).join("")}</tbody></table>
          ${(() => { const gap = perSec.filter((x) => ["Listening", "Reading", "Writing", "Speaking"].includes(x.sec)).sort((a, b) => (a.last || "").localeCompare(b.last || ""))[0]; return gap && logs.length ? `<p class="hint">Next focus: <b>${gap.sec}</b> – ${gap.last ? "last done " + fmtD(gap.last) : "not practised yet"}.</p>` : ""; })()}
        </div>
      </div>
    </section>
    <section class="card"><h2>Scores by section</h2>
      ${scoreCards.length ? `<div class="score-grid">${scoreCards.map(({ sec, list }) => `<div class="score-card" style="--c:${SEC_COLOR[sec]}">
        <div class="small"><span class="dot" style="background:${SEC_COLOR[sec]}"></span><b>${sec}</b></div>
        <div class="score-big">${esc(list[0].score)}</div><div class="muted small">latest · ${fmtD(list[0].log_date).replace(/, \d{4}$/, "")}${/mock/i.test(list[0].kind || "") ? " · mock" : ""}</div>
        <div class="score-hist">${list.slice(0, 8).reverse().map((l) => `<span class="${/mock/i.test(l.kind || "") ? "m" : ""}" title="${fmtD(l.log_date)} · ${esc(l.kind || "")}">${esc(l.score)}</span>`).join("")}</div></div>`).join("")}</div>
        <p class="muted small">The small numbers are her last 8 scores in that section, oldest first. Red outline = mock test.</p>`
      : `<p class="muted">No scores yet. Tick a section in the daily log and fill in its score.</p>`}
    </section>
    <section class="card"><h2>Class history</h2>
      <div class="inline"><select id="log-filter"><option value="">All sections</option>${SECTIONS.map((x) => `<option ${x === filt ? "selected" : ""}>${x}</option>`).join("")}</select><span class="muted small">${shown.length} entries</span></div>
      ${groups.length ? groups.map((g) => `<div class="log-day"><h3>${parseD(g.date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}<span class="muted small"> · ${hrs(mins(g.items))}</span></h3>
        ${[...new Set(g.items.map((l) => l.kind || "Class"))].map((k) => `<div class="log-kind ${/mock/i.test(k) ? "mock" : ""}">${esc(k)}</div>${g.items.filter((l) => (l.kind || "Class") === k).map((l) => `<div class="log-item"><span class="pill" style="background:${SEC_COLOR[l.section] || "#888"};color:#fff">${esc(l.section)}</span> <span class="muted small">${l.minutes ? l.minutes + " min" : ""}${l.score ? `${l.minutes ? " · " : ""}score <b>${esc(l.score)}</b>` : ""}</span>
          <span class="right log-btns"><button class="ghost small" data-editlog="${l.id}" title="Edit">${ui.editLog === l.id ? "Done" : "✎ Edit"}</button> <button class="ghost small" data-del="ielts_logs" data-id="${l.id}" title="Delete">✕</button></span>
          ${ui.editLog === l.id ? `<div class="log-edit">
            <label>Section<select data-t="ielts_logs" data-id="${l.id}" data-f="section" data-type="text">${opts(SECTIONS, l.section)}</select></label>
            <label>Type<select data-t="ielts_logs" data-id="${l.id}" data-f="kind" data-type="text">${opts(["Class", "Self-study", "Mock test", "Tutor / 1-to-1"], l.kind || "Class")}</select></label>
            <label>Date<input type="date" value="${esc(l.log_date)}" data-t="ielts_logs" data-id="${l.id}" data-f="log_date" data-type="date"></label>
            <label>Score<input value="${esc(l.score || "")}" data-t="ielts_logs" data-id="${l.id}" data-f="score" data-type="text"></label>
            <label>Minutes<input inputmode="decimal" value="${esc(l.minutes ?? "")}" data-t="ielts_logs" data-id="${l.id}" data-f="minutes" data-type="min"></label>
            <label class="full">Remarks<textarea rows="2" data-t="ielts_logs" data-id="${l.id}" data-f="activity" data-type="text">${esc(l.activity || "")}</textarea></label>
            <label class="full">Homework<input value="${esc(l.homework || "")}" data-t="ielts_logs" data-id="${l.id}" data-f="homework" data-type="text"></label>
            <p class="muted small full">Each change saves when you leave the box. Press Done when finished.</p></div>`
          : l.activity ? `<div>${esc(l.activity)}</div>` : ""}${l.homework ? `<div class="small"><b>Homework:</b> ${esc(l.homework)}</div>` : ""}${l.notes ? `<div class="small muted"><b>Note:</b> ${esc(l.notes)}</div>` : ""}</div>`).join("")}`).join("")}</div>`).join("")
      : `<p class="muted">Nothing logged yet. Save today's class above.</p>`}
    </section>`;
  }
  // Score + minutes boxes for each ticked section in the daily log form.
  function secScores() {
    const box = $("#sec-scores"); if (!box) return;
    const keep = {}; box.querySelectorAll("input, textarea").forEach((i) => (keep[i.name] = i.value));
    const secs = [...document.querySelectorAll('#ielts-log-form input[name="section"]:checked')].map((x) => x.value);
    const hint = { Listening: "e.g. 7.0 or 32/40", Reading: "e.g. 6.5 or 30/40", Writing: "e.g. 6.5", Speaking: "e.g. 7.0", Vocabulary: "e.g. 18/20", Grammar: "e.g. 15/20", "Full mock": "e.g. 6.5 overall" };
    box.innerHTML = secs.length ? secs.map((sec) => `<div class="sec-row" style="--c:${SEC_COLOR[sec]}"><b>${sec}</b>
      <label>Score<input name="score_${sec}" value="${esc(keep["score_" + sec] || "")}" placeholder="${hint[sec]}"></label>
      <label>Minutes<input inputmode="decimal" name="min_${sec}" value="${esc(keep["min_" + sec] || "")}" placeholder="30"></label>
      <label class="rem">Remarks for ${sec}<textarea name="rem_${sec}" rows="2" placeholder="What was done, feedback, mistakes to fix">${esc(keep["rem_" + sec] || "")}</textarea></label></div>`).join("")
      : '<p class="muted small">Tick a section above to add its score.</p>';
  }
  const views = {
    dashboard() {
      const apps = state.applications;
      const sub = apps.filter((a) => ["Submitted", "Interview", "Admitted", "Waitlisted", "Rejected", "Accepted offer"].includes(a.status)).length;
      const adm = apps.filter((a) => ["Admitted", "Accepted offer"].includes(a.status) || String(a.decision || "").startsWith("Admitted")).length;
      const docsReady = state.documents.filter((d) => ["Ready", "Sent"].includes(d.status)).length;
      const ielts = [...state.ielts_scores].sort((a, b) => (a.test_date || "").localeCompare(b.test_date || "")).pop();
      const tracked = new Set(apps.map((a) => a.program_id));
      const upcoming = state.programs.filter((p) => p.deadline && daysLeft(p.deadline) >= 0)
        .sort((a, b) => (tracked.has(b.id) - tracked.has(a.id)) || a.deadline.localeCompare(b.deadline)).slice(0, 7);
      const tasks = state.tasks.filter((t) => !t.done).sort((a, b) => (a.due || "9").localeCompare(b.due || "9")).slice(0, 6);
      const follow = state.emails.filter((e) => !e.reply_received && e.follow_up_on && daysLeft(e.follow_up_on) <= 0);
      const hr = new Date().getHours();
      const hello = (hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening") + (firstName() ? ", " + firstName() : "");
      const nextP = state.programs.filter((p) => p.deadline && daysLeft(p.deadline) >= 0).sort((a, b) => (tracked.has(b.id) - tracked.has(a.id)) || a.deadline.localeCompare(b.deadline))[0];
      const fall = daysLeft("2027-08-23");
      const st = ieltsStreak();
      return `
      <section class="hero">
        <div class="hero-top"><div><p class="hello">${esc(hello)} 👋</p><h2>${fall} days to Chicago</h2><p class="hero-sub">Fall 2027 classes start late August</p></div><span class="hero-logo">ψ</span></div>
        <div class="hero-tiles">
          <a class="tile" href="#ielts"><b>${st.n}🔥</b><span>${st.today ? "IELTS logged today" : st.n ? "day streak – log today" : "Log today's class"}</span></a>
          <a class="tile" href="#programs"><b>${nextP ? daysLeft(nextP.deadline) + "d" : "—"}</b><span>${nextP ? "next deadline: " + esc(nextP.college) : "no dated deadline"}</span></a>
          <a class="tile" href="#chat"><b>✨</b><span>Ask Coach anything</span></a>
        </div>
      </section>
      ${isIOS && !standalone ? `<section class="card install"><b>📲 Install as an app</b><p class="small">In Safari tap <b>Share</b> <span class="shr">⬆︎</span> then <b>Add to Home Screen</b>. It opens full-screen like a real app.</p></section>` : ""}
      ${dailyCard()}
      <section class="stats">
        <div class="stat"><b>${apps.length}</b><span>programs tracked</span></div>
        <div class="stat"><b>${sub}</b><span>submitted</span></div>
        <div class="stat"><b>${adm}</b><span>admits</span></div>
        <div class="stat"><b>${docsReady}/${state.documents.length}</b><span>documents ready</span></div>
        <div class="stat"><b>${ielts && ielts.overall ? ielts.overall : "—"}</b><span>latest IELTS (target 7.0)</span></div>
      </section>
      ${follow.length ? `<div class="banner warn">${follow.length} email${follow.length > 1 ? "s" : ""} waiting for a reply – time to follow up (see Emails).</div>` : ""}
      <div class="grid2">
        <section class="card">
          <h2>Next deadlines</h2>
          <p class="muted small">Tracked programs first. Deadlines are from the latest cycle – confirm on each college's page.</p>
          <ul class="list">${upcoming.map((p) => `
            <li><div><b>${esc(p.college)}</b> – ${esc(p.name)}<div class="muted small">${esc(p.deadline_text)}</div></div>
            <div class="right">${fmtD(p.deadline)}<br>${dayBadge(p.deadline)}${tracked.has(p.id) ? ' <span class="pill blue">tracking</span>' : ""}</div></li>`).join("") || "<li>No upcoming dated deadlines.</li>"}
          </ul>
        </section>
        <section class="card">
          <h2>To-do</h2>
          <ul class="list">${tasks.map((t) => `
            <li><label class="check"><input type="checkbox" data-t="tasks" data-id="${t.id}" data-f="done" data-type="bool"> ${esc(t.title)}</label>
            <div class="right small">${fmtD(t.due)}<br><span class="muted">${esc(t.track)}</span></div></li>`).join("") || "<li>All done 🎉</li>"}
          </ul>
          <a href="#timeline" class="small">Full timeline →</a>
        </section>
      </div>`;
    },

    chat() {
      return `<section class="chat">
        <div class="chat-head"><span class="av big">ψ</span><div><b>Coach</b><div class="small muted">IELTS practice, applications, deadlines – knows your tracker</div></div>
          ${chat.msgs.length ? '<button class="ghost small" id="chat-clear">Clear</button>' : ""}</div>
        <div id="chat-list" class="chat-list">${chatListHTML()}</div>
        <div class="chips">${QUICK.map((q) => `<button class="chip-q" data-ask="${esc(q)}">${esc(q)}</button>`).join("")}</div>
        <form id="chat-form" class="chat-bar"><textarea id="chat-input" rows="1" placeholder="Message Coach…" enterkeyhint="send"></textarea><button aria-label="Send">➤</button></form>
        ${chat.local && S.live ? '<p class="tiny muted c">Chat history is saved on this phone.</p>' : ""}
        <p class="tiny muted c">Coach can make mistakes – confirm fees and deadlines with each college.</p>
      </section>`;
    },

    programs() {
      const colleges = [...new Set(state.programs.map((p) => p.college))];
      const tracks = [...new Set(state.programs.map((p) => p.track))];
      const q = ui.q.toLowerCase();
      const list = state.programs.filter((p) =>
        (!q || JSON.stringify(p).toLowerCase().includes(q)) &&
        (!ui.college || p.college === ui.college) &&
        (!ui.track || p.track === ui.track) &&
        (!ui.chance || String(p.chance).includes(ui.chance)) &&
        (!ui.stem || (ui.stem === "YES" ? String(p.stem).startsWith("YES") : ui.stem === "MAYBE" ? ["Likely", "Possibly", "Ask", "No (confirm)"].includes(p.stem) : p.stem === "No")));
      return `
      <section class="filters card">
        <input id="f-q" placeholder="Search programs, colleges, notes…" value="${esc(ui.q)}">
        <select id="f-college"><option value="">All colleges</option>${colleges.map((c) => `<option ${c === ui.college ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
        <select id="f-track"><option value="">All tracks</option>${tracks.map((c) => `<option ${c === ui.track ? "selected" : ""}>${esc(c)}</option>`).join("")}</select>
        <select id="f-stem"><option value="">STEM: any</option><option value="YES" ${ui.stem === "YES" ? "selected" : ""}>STEM: yes</option><option value="MAYBE" ${ui.stem === "MAYBE" ? "selected" : ""}>STEM: maybe / ask</option><option value="NO" ${ui.stem === "NO" ? "selected" : ""}>STEM: no</option></select>
        <select id="f-chance"><option value="">Any chance</option>${["Likely", "Target", "Reach"].map((c) => `<option ${c === ui.chance ? "selected" : ""}>${c}</option>`).join("")}</select>
        <span class="muted small">${list.length} of ${state.programs.length}</span>
      </section>
      <section class="cards">${list.map((p) => {
        const a = appFor(p.id);
        return `<article class="card prog">
          <div class="prog-head"><span class="college">${esc(p.college)}</span>${chancePill(p.chance)}</div>
          <h3>${esc(p.name)}</h3>
          <div class="pills">${stemPill(p.stem)}<span class="pill grey">${esc(p.track)}</span>${String(p.spring2028).toUpperCase().startsWith("YES") ? '<span class="pill blue">Spring start</span>' : ""}</div>
          <dl class="kv">
            <dt>Deadline</dt><dd>${esc(p.deadline_text)} ${dayBadge(p.deadline)}</dd>
            <dt>IELTS</dt><dd>${esc(p.ielts)}</dd>
            <dt>Tuition (est.)</dt><dd>${p.tuition_total ? money(p.tuition_total) : esc(p.tuition_basis)}</dd>
            <dt>Email</dt><dd>${String(p.email).includes("@") ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : esc(p.email)}</dd>
          </dl>
          ${brochureLinks(p.brochures)}
          <details><summary>All details</summary>
            <dl class="kv">
              <dt>Degree / length</dt><dd>${esc(p.degree)} · ${esc(p.length)}</dd>
              <dt>TOEFL</dt><dd>${esc(p.toefl)}</dd>
              <dt>Other tests</dt><dd>${esc(p.other_tests)}</dd>
              <dt>GRE</dt><dd>${esc(p.gre)}</dd>
              <dt>Visa</dt><dd>${esc(p.visa)}</dd>
              <dt>STEM note</dt><dd>${esc(p.stem_note)}</dd>
              <dt>Licensure</dt><dd>${esc(p.licensure)}</dd>
              <dt>Criteria</dt><dd>${esc(p.criteria)}</dd>
              <dt>Cost basis</dt><dd>${esc(p.tuition_basis)} · App fee: ${esc(p.app_fee)}</dd>
              <dt>Scholarships</dt><dd>${esc(p.scholarship)}</dd>
              <dt>Spring 2028</dt><dd>${esc(p.spring2028)}</dd>
              <dt>Why this chance</dt><dd>${esc(p.fit)}</dd>
              <dt>Other contacts</dt><dd>${esc(p.other_contacts)}</dd>
              <dt>Notes</dt><dd>${esc(p.notes)}</dd>
              <dt>Source</dt><dd>${String(p.url).split(" | ").map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, "").slice(0, 60))}</a>`).join("<br>")}</dd>
            </dl>
          </details>
          <div class="actions">${a ? `<a class="btn ghost" href="#applications">Tracking · ${esc(a.status)}</a>` : `<button data-track="${p.id}">+ Track application</button>`}
            <button class="ghost" data-compose="${p.id}">Inquiry email</button></div>
        </article>`;
      }).join("")}</section>`;
    },

    stem() {
      const isYes = (p) => String(p.stem).startsWith("YES");
      const isNo = (p) => ["No", "n/a"].includes(p.stem);
      const groups = [
        ["STEM courses", "The college says these are STEM. STEM graduates on an F-1 visa can apply for 24 extra months of work (OPT) after the usual 12.", state.programs.filter(isYes)],
        ["Maybe STEM – ask the college", "Not confirmed. Ask admissions for the CIP code before relying on it.", state.programs.filter((p) => !isYes(p) && !isNo(p))],
        ["Not STEM", "Mostly counseling and therapy courses.", state.programs.filter(isNo)]
      ];
      const cost = (p) => Number(p.tuition_total) || Infinity;
      return `<section class="card"><h2>STEM courses and fees</h2>
        <p class="muted small">Cheapest first; courses without a tuition total are last. Total = tuition + living ($${LIVING.toLocaleString("en-US")}/yr × years), before scholarships. All fees are estimates – confirm with each college.</p>
        <div class="pills">${groups.map(([h, , l], i) => `<span class="pill ${["green", "amber", "grey"][i]}">${h}: ${l.length}</span>`).join("")}</div></section>
      ${groups.map(([h, note, l]) => `<section class="card"><h2>${h} (${l.length})</h2><p class="muted small">${note}</p>
        <div class="table-wrap"><table><thead><tr><th>Course</th><th>STEM</th><th>Tuition (est.)</th><th>Years</th><th>Total with living</th><th>Application fee</th></tr></thead><tbody>
        ${[...l].sort((a, b) => (cost(a) === cost(b) ? 0 : cost(a) - cost(b))).map((p) => { const t = Number(p.tuition_total); return `<tr>
          <td><b>${esc(p.college)}</b><br><span class="small">${esc(p.name)}</span></td>
          <td>${stemPill(p.stem)}<div class="muted small">${esc(p.stem_note)}</div></td>
          <td>${t ? `<b>${money(t)}</b>` : ""}<div class="muted small">${esc(p.tuition_basis)}</div></td>
          <td>${esc(p.years)}</td>
          <td>${t ? money(t + LIVING * Number(p.years || 0)) : '<span class="muted small">Ask college</span>'}</td>
          <td>${esc(p.app_fee)}</td></tr>`; }).join("")}
        </tbody></table></div></section>`).join("")}
      <section class="card"><h2>Before paying any deposit</h2><p class="muted small">A STEM label on a website is not enough. Ask each college's international office:</p>
        <ol class="plan">${window.OPTIONS.stemCheck.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>
        <p class="muted small">For the 24-month extension, the employer must use E-Verify, the job must relate to the degree, and a training plan (Form I-983) is needed.</p></section>`;
    },

    options() {
      const O = window.OPTIONS;
      const group = (g, i) => `<h2 class="sec" id="o-c${i}">${esc(g.group)}</h2><p class="muted sec-note">${esc(g.note)}</p>
      <div class="cards">${g.items.map((c) => `<article class="card opt ${g.tone}">
        <div class="prog-head"><span class="college">${esc(c.college)}</span>${stemPill(c.stem)}</div>
        <h3>${esc(c.name)}</h3><div class="muted small">${esc(c.place)}</div>
        <div class="price">${esc(c.price)}</div><div class="muted small">${esc(c.priceNote)}</div>
        <p class="why"><b>Why it fits:</b> ${esc(c.fit)}</p>
        <dl class="kv"><dt>Jobs after</dt><dd>${esc(c.jobs)}</dd><dt>Apply by</dt><dd><b>${esc(c.deadline)}</b></dd><dt>Length</dt><dd>${esc(c.length)}</dd><dt>You need</dt><dd>${esc(c.need)}</dd><dt>Tip</dt><dd>${esc(c.tip)}</dd></dl>
        ${brochureLinks((O.brochureFor || {})[`${c.college}|${c.name}`])}
        <div class="actions"><a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener">College page</a>${remindBtn(c.due, `Apply: ${c.college} – ${c.name}`, "Fall 2027")}</div></article>`).join("")}</div>`;
      return `<section class="hero"><h2>Her best options in Chicago</h2>
        <p>The final shortlist, the jobs it leads to, and other Chicago routes.</p>
        <div class="hero-links">${O.courses.map((g, i) => `<button data-jump="o-c${i}">${esc(g.group)}</button>${i ? "" : '<button data-jump="o-pay">Starting pay</button><button data-jump="o-jobs">Target jobs</button><button data-jump="o-paths">Psychology careers</button>'}`).join("")}</div></section>
      ${group(O.courses[0], 0)}
      <h2 class="sec" id="o-pay">Starting pay in Chicago: three paths</h2><p class="muted sec-note">${esc(O.starting.note)}</p>
      ${O.starting.routes.map((r) => `<section class="card opt ${r.tone} pay-path"><h3>${esc(r.name)}</h3><div class="price">${esc(r.summary)}</div><p class="why">${esc(r.need)}</p>
        <div class="table-wrap"><table><thead><tr><th>Job</th><th>Starting pay</th><th>Middle pay</th><th>Source</th></tr></thead><tbody>${r.jobs.map(([j, s, m, c]) => `<tr><td>${esc(j)}</td><td><b>${esc(s)}</b></td><td>${esc(m)}</td><td><a href="https://www.onetonline.org/link/localwages/${c}?st=IL" target="_blank" rel="noopener">Official data</a></td></tr>`).join("")}</tbody></table></div></section>`).join("")}
      <h2 class="sec" id="o-jobs">Target jobs after the shortlist</h2><p class="muted sec-note">${esc(O.targets.note)}</p>
      <section class="card"><div class="table-wrap"><table><thead><tr><th>Job</th><th>Yearly pay (planning range)</th></tr></thead><tbody>${O.targets.jobs.map(([j, p]) => `<tr><td>${esc(j)}</td><td>${esc(p)}</td></tr>`).join("")}</tbody></table></div></section>
      <h2 class="sec">Portfolio projects to build first</h2><div class="cards sp">${O.targets.projects.map(([n, w, j]) => `<article class="card opt blue"><h3>${esc(n)}</h3><p class="why">${esc(w)}</p><div class="muted small">For: ${esc(j)}</div></article>`).join("")}</div>
      <h2 class="sec" id="o-paths">Psychology careers</h2>
      <p class="muted sec-note">Pay is the US middle salary for the job (US Bureau of Labor Statistics), not a starting salary.</p>
      <div class="cards">${O.paths.map((p) => `<article class="card opt blue">
        <h3>${esc(p.name)}</h3>
        <div class="price">${p.pay ? `${esc(p.pay)}<small> / year</small>` : esc(p.growth)}</div>
        ${p.pay ? `<div class="pills"><span class="pill ${/1[0-9]%/.test(p.growth) ? "green" : "grey"}">${esc(p.growth)}</span></div>` : ""}
        <p class="why">${esc(p.fit)}</p>
        <dl class="kv"><dt>What it needs</dt><dd>${esc(p.need)}</dd><dt>Study</dt><dd>${esc(p.study)}</dd></dl>
        <div class="actions"><a class="btn ghost" href="${esc(p.src)}" target="_blank" rel="noopener">Source</a></div></article>`).join("")}</div>
      ${O.courses.slice(1).map((g, i) => group(g, i + 1)).join("")}
      <p class="muted small">Checked December 2026. Fees and dates can change, so confirm with each college. A course does not guarantee a job or a work visa; ask the international office about current rules.</p>`;
    },

    scholarships() {
      const O = window.OPTIONS;
      return `<section class="hero"><h2>Scholarships</h2>
        <p>Grouped by when she can apply. Start with the first group: no college admission is needed yet.</p>
        <div class="hero-links">${O.scholarships.map((g, i) => `<button data-jump="s-${i}">${esc(g.group)} (${g.items.length})</button>`).join("")}</div></section>
      ${O.scholarships.map((g, i) => `<h2 class="sec" id="s-${i}">${esc(g.group)}</h2><p class="muted sec-note">${esc(g.note)}</p>
      <div class="cards">${g.items.map((s) => `<article class="card opt ${g.tone}">
        <div class="pills"><span class="pill ${g.tone}">${esc(s.type)}</span></div>
        <h3>${esc(s.name)}</h3><div class="price">${esc(s.amount)}</div>
        <dl class="kv"><dt>When</dt><dd><b>${esc(s.when)}</b></dd><dt>Who</dt><dd>${esc(s.who)}</dd><dt>How</dt><dd>${esc(s.how)}</dd><dt>Check</dt><dd>${esc(s.check)}</dd></dl>
        <div class="actions"><a class="btn" href="${esc(s.url)}" target="_blank" rel="noopener">Official page</a>${remindBtn(s.due, s.dueText || `Scholarship: ${s.name}`, "Scholarship")}</div></article>`).join("")}</div>`).join("")}
      <section class="card"><h2>Not for her</h2><p class="muted">${esc(O.skip)}</p></section>
      <p class="muted small">Checked December 2026. Confirm dates and rules on each official page before applying.</p>`;
    },

    about() {
      const A = window.ABOUT;
      const cards = (list, tone, label) => `<div class="cards">${list.map(([t, where, note]) => `<article class="card opt ${tone}">
        <h3>${esc(t)}</h3><div class="college">${esc(where)}</div><p class="why">${label}${esc(note)}</p></article>`).join("")}</div>`;
      return `<section class="hero"><h2>About ${esc(A.name)}</h2><p>${esc(A.line)}</p></section>
      <h2 class="sec">Education</h2>${cards(A.education, "blue", "")}
      <h2 class="sec">Subjects in her MA</h2><div class="cards">${A.coursework.map(([s, list]) => `<article class="card opt blue"><h3>${esc(s)}</h3><ul class="plan">${list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></article>`).join("")}</div>
      <h2 class="sec">How her subjects help</h2>${cards(A.links.map(([t, n]) => [t, "", n]), "green", "")}
      <h2 class="sec">Experience</h2>${cards(A.experience, "green", "")}
      <h2 class="sec">Skills</h2><section class="card"><div class="pills">${A.skills.map((s) => `<span class="pill green">${esc(s)}</span>`).join("")}</div><p>${esc(A.strengths)}</p></section>
      <h2 class="sec">Her goals</h2><section class="card"><ul class="plan">${A.goals.map((g) => `<li>${esc(g)}</li>`).join("")}</ul></section>`;
    },

    applications() {
      const rows = state.applications.map((a) => ({ a, p: prog(a.program_id) })).filter((r) => r.p)
        .sort((x, y) => (x.p.deadline || "9").localeCompare(y.p.deadline || "9"));
      if (!rows.length) return `<section class="card"><h2>No applications tracked yet</h2><p>Open <a href="#programs">Programs</a> and press <b>+ Track application</b> on the ones Rajvi will apply to.</p></section>`;
      const totalFees = rows.reduce((s, r) => s + (Number(r.a.fee_paid) || 0), 0);
      return `<section class="card">
        <h2>Applications</h2>
        <p class="muted small">Changes save automatically. Net cost = estimated tuition + living ($${LIVING.toLocaleString()}/yr × years) − scholarship.</p>
        <div class="table-wrap"><table>
        <thead><tr><th>Program</th><th>Deadline</th><th>Status</th><th>Applied on</th><th>SOP</th><th>Letters</th><th>Transcripts</th><th>IELTS sent</th><th>Fee paid $</th><th>Decision</th><th>Scholarship $</th><th>Net cost</th><th>Notes</th><th></th></tr></thead>
        <tbody>${rows.map(({ a, p }) => {
          const net = p.tuition_total != null ? Number(p.tuition_total) + LIVING * Number(p.years || 0) - Number(a.scholarship_amount || 0) : null;
          const f = (fld, type, extra = "") => `data-t="applications" data-id="${a.id}" data-f="${fld}" data-type="${type}" ${extra}`;
          return `<tr>
            <td><b>${esc(p.college)}</b><br><span class="small">${esc(p.name)}</span></td>
            <td class="nowrap">${fmtD(p.deadline)}<br>${dayBadge(p.deadline)}</td>
            <td><select ${f("status", "text")}>${opts(STATUSES, a.status)}</select></td>
            <td><input type="date" value="${esc(a.applied_on || "")}" ${f("applied_on", "date")}></td>
            <td class="c"><input type="checkbox" ${a.sop_done ? "checked" : ""} ${f("sop_done", "bool")}></td>
            <td><input type="number" min="0" max="3" class="num" value="${esc(a.lors_received ?? 0)}" ${f("lors_received", "int")}></td>
            <td class="c"><input type="checkbox" ${a.transcripts_sent ? "checked" : ""} ${f("transcripts_sent", "bool")}></td>
            <td class="c"><input type="checkbox" ${a.ielts_sent ? "checked" : ""} ${f("ielts_sent", "bool")}></td>
            <td><input type="number" min="0" class="num" value="${esc(a.fee_paid ?? "")}" ${f("fee_paid", "num")}></td>
            <td><select ${f("decision", "text")}>${opts(DECISIONS, a.decision || "")}</select></td>
            <td><input type="number" min="0" class="num w" value="${esc(a.scholarship_amount ?? "")}" ${f("scholarship_amount", "num")}></td>
            <td class="nowrap">${net != null ? money(net) : '<span class="muted small">ask credits</span>'}</td>
            <td><textarea rows="2" ${f("notes", "text")}>${esc(a.notes || "")}</textarea></td>
            <td><button class="ghost small" data-del="applications" data-id="${a.id}">✕</button></td></tr>`;
        }).join("")}</tbody>
        <tfoot><tr><td colspan="8" class="right"><b>Total application fees paid</b></td><td><b>${money(totalFees)}</b></td><td colspan="5"></td></tr></tfoot>
        </table></div></section>`;
    },

    emails() {
      const progOpts = `<option value="">— General / no program —</option>` + state.programs.map((p) => `<option value="${p.id}">${esc(p.college)} – ${esc(p.name)}</option>`).join("");
      const list = [...state.emails].sort((a, b) => (b.sent_on || "").localeCompare(a.sent_on || ""));
      return `<div class="grid2">
      <section class="card">
        <h2>Log an email</h2>
        <form id="email-form" class="form">
          <label>Program<select name="program_id" id="em-prog">${progOpts}</select></label>
          <label>To<input name="to_address" id="em-to" placeholder="admissions email"></label>
          <label>Subject<input name="subject" id="em-subj" required></label>
          <div class="row"><label>Sent on<input type="date" name="sent_on" value="${iso(new Date())}"></label>
          <label>Follow up on<input type="date" name="follow_up_on" value="${addDays(iso(new Date()), 10)}"></label></div>
          <label>Summary / questions asked<textarea name="summary" rows="3"></textarea></label>
          <button type="submit">Save email</button>
        </form>
      </section>
      <section class="card">
        <h2>Inquiry email template</h2>
        <p class="muted small">Pick a program in the Log an email form, then copy or open in your mail app. Fill in the [brackets] first.</p>
        <textarea id="tmpl" rows="16" class="mono">${esc(template(null))}</textarea>
        <div class="actions"><button id="copy-tmpl">Copy</button><a id="mail-tmpl" class="btn ghost" href="#">Open in mail app</a></div>
      </section></div>
      <section class="card">
        <h2>Email log</h2>
        ${list.length ? `<div class="table-wrap"><table><thead><tr><th>Sent</th><th>Program</th><th>To</th><th>Subject</th><th>Summary</th><th>Reply?</th><th>Reply date</th><th>Follow up</th><th></th></tr></thead><tbody>
        ${list.map((e) => { const p = prog(e.program_id); const f = (fld, type) => `data-t="emails" data-id="${e.id}" data-f="${fld}" data-type="${type}"`;
          const due = !e.reply_received && e.follow_up_on && daysLeft(e.follow_up_on) <= 0;
          return `<tr class="${due ? "due" : ""}"><td class="nowrap">${fmtD(e.sent_on)}</td><td>${p ? esc(p.college) + "<br><span class='small'>" + esc(p.name) + "</span>" : "—"}</td>
          <td>${esc(e.to_address)}</td><td>${esc(e.subject)}</td><td><textarea rows="2" ${f("summary", "text")}>${esc(e.summary || "")}</textarea></td>
          <td class="c"><input type="checkbox" ${e.reply_received ? "checked" : ""} ${f("reply_received", "bool")}></td>
          <td><input type="date" value="${esc(e.reply_on || "")}" ${f("reply_on", "date")}></td>
          <td class="nowrap">${fmtD(e.follow_up_on)}${due ? '<br><span class="pill red">follow up</span>' : ""}</td>
          <td><button class="ghost small" data-del="emails" data-id="${e.id}">✕</button></td></tr>`; }).join("")}
        </tbody></table></div>` : `<p class="muted">No emails logged yet.</p>`}
      </section>`;
    },

    documents() {
      const files = [...state.files].sort((a, b) => String(b.uploaded_at || "").localeCompare(String(a.uploaded_at || "")));
      const docName = (id) => (state.documents.find((d) => d.id === id) || {}).name || "—";
      const canUpload = S.live && DRIVE_URL;
      const fileCount = (id) => state.files.filter((f) => f.document_id === id).length;
      return `
      <section class="card">
        <h2>Upload documents to Google Drive</h2>
        ${canUpload ? `<p class="muted small">Files go privately into the <b>USA goals</b> folder in Google Drive (one subfolder per checklist item). Up to ${MAX_MB} MB each. Details are saved in the database.</p>
        <div class="row-inline"><label class="small muted">Attach to checklist item
          <select id="up-doc"><option value="">— General (no item) —</option>${state.documents.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join("")}</select></label></div>
        <div id="dropzone" class="dropzone" tabindex="0">
          <b>Drag & drop files here</b><span class="muted small">or click to choose · PDF, images, Word, etc.</span>
          <input type="file" id="file-input" multiple hidden>
        </div>
        <ul id="upload-list" class="list small"></ul>`
        : `<div class="banner warn">${!S.live ? "Uploads work after the Supabase database is connected (sign-in is needed so only you and Rajvi can upload)." : "Add the Google Drive upload address (DRIVE_UPLOAD_URL) in js/config.js to switch on uploads – see the README."}</div>`}
      </section>
      <section class="card"><h2>Documents checklist</h2>
      <div class="table-wrap"><table><thead><tr><th>Document</th><th>Status</th><th>Due</th><th>Files</th><th>Link (Drive folder or file)</th><th>Notes</th><th></th></tr></thead><tbody>
      ${state.documents.map((d) => { const f = (fld, type) => `data-t="documents" data-id="${d.id}" data-f="${fld}" data-type="${type}"`;
        return `<tr><td>${esc(d.name)}</td><td><select ${f("status", "text")}>${opts(DOC_STATUS, d.status)}</select></td>
        <td><input type="date" value="${esc(d.due || "")}" ${f("due", "date")}></td>
        <td class="c">${fileCount(d.id) ? `<span class="pill green">${fileCount(d.id)}</span>` : '<span class="muted">0</span>'}</td>
        <td><input type="url" placeholder="https://drive.google.com/…" value="${esc(d.location_link || "")}" ${f("location_link", "text")}>${d.location_link ? ` <a href="${esc(d.location_link)}" target="_blank" rel="noopener">open</a>` : ""}</td>
        <td><input value="${esc(d.notes || "")}" ${f("notes", "text")}></td>
        <td><button class="ghost small" data-del="documents" data-id="${d.id}">✕</button></td></tr>`; }).join("")}
      </tbody></table></div>
      <form id="doc-form" class="inline"><input name="name" placeholder="Add another document…" required><button>Add</button></form>
      </section>
      <section class="card"><h2>Uploaded files</h2>
      ${files.length ? `<div class="table-wrap"><table><thead><tr><th>File</th><th>Checklist item</th><th>Size</th><th>Uploaded by</th><th>When</th><th></th></tr></thead><tbody>
      ${files.map((x) => `<tr><td><a href="${esc(x.drive_url)}" target="_blank" rel="noopener">${esc(x.name)}</a><div class="muted small">Drive folder: ${esc(x.folder || "USA goals")}</div></td>
        <td>${esc(x.document_id ? docName(x.document_id) : "General")}</td><td class="nowrap">${fmtSize(x.size_bytes)}</td><td>${esc(x.uploaded_by || "")}</td>
        <td class="nowrap">${x.uploaded_at ? new Date(x.uploaded_at).toLocaleString() : "—"}</td>
        <td><button class="ghost small" data-del="files" data-id="${x.id}" title="Removes the record here; delete the file itself in Google Drive">✕</button></td></tr>`).join("")}
      </tbody></table></div><p class="muted small">✕ removes the record from this list only. To delete the actual file, delete it in Google Drive.</p>`
      : `<p class="muted">No files uploaded yet.</p>`}
      </section>`;
    },

    ielts() {
      const sc = [...state.ielts_scores].sort((a, b) => (a.test_date || "").localeCompare(b.test_date || ""));
      const daily = dailyLog();
      const bar = (v) => `<div class="bar"><span style="width:${Math.min(100, (Number(v) || 0) / 9 * 100)}%"></span><i style="left:${7 / 9 * 100}%"></i></div>`;
      const plan = [["Week 1", "Diagnostic: one full Cambridge IELTS Academic test, timed. Start an error log."], ["Week 2", "Listening: a section daily + all Section 4 lectures; spelling practice."], ["Week 3", "Reading: 2 passages/day, 20 min each; True/False/Not Given, matching headings."], ["Week 4", "Writing Task 1: one chart report/day (150+ words, 20 min)."], ["Week 5", "Writing Task 2: one essay/day (250+ words, 40 min); rewrite after feedback."], ["Week 6", "Speaking: daily Part 2 cue cards recorded; Part 3 practice with a partner."], ["Week 7", "2–3 full timed mocks; fix the weakest band."], ["Week 8", "Light practice, sleep, check test-centre rules; bring passport."]];
      return `${daily}${practiceCard()}<div class="grid2">
      <section class="card"><h2>Add a score</h2>
        <form id="ielts-form" class="form">
          <div class="row"><label>Date<input type="date" name="test_date" value="${iso(new Date())}" required></label>
          <label>Type / where<select name="kind">${["Mock – Cambridge class", "Practice – BC IELTS Ready", "Practice – BC computer test", "Practice – BC practice tests", "Practice – IDP practice tests", "Practice – IELTS by IDP app", "Mock – other", "Official"].map((o) => `<option>${o}</option>`).join("")}</select></label></div>
          <div class="row4">${["listening", "reading", "writing", "speaking"].map((k) => `<label>${k[0].toUpperCase() + k.slice(1)}<input type="number" step="any" inputmode="decimal" name="${k}" placeholder="${k === "listening" || k === "reading" ? "band or /40" : "band"}" data-band="${k}"><span class="conv small muted" id="conv-${k}"></span></label>`).join("")}</div>
          <label>Notes<input name="notes"></label>
          <button>Save score</button>
        </form>
        <p class="muted small">Fill only the sections she was tested on. Listening/Reading: a number above 9 is read as correct answers out of 40 and converted to a band (approximate Academic table). Overall is shown only when all four are filled: it is the average of the four bands, rounded to the nearest 0.5 (IELTS rule). Target: 7.0 overall and 7.0 in each band.</p>
      </section>
      <section class="card"><h2>8-week plan</h2><ol class="plan">${plan.map(([w, t]) => `<li><b>${w}</b> ${t}</li>`).join("")}</ol></section></div>
      <section class="card"><h2>Scores</h2>
      ${sc.length ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>L</th><th>R</th><th>W</th><th>S</th><th>Overall</th><th class="wide">Progress to 9 (line = 7.0)</th><th>Notes</th><th></th></tr></thead><tbody>
      ${sc.map((s) => `<tr><td class="nowrap">${fmtD(s.test_date)}</td><td>${esc(s.kind)}</td>${["listening", "reading", "writing", "speaking"].map((k) => `<td class="${s[k] !== null && s[k] !== "" && Number(s[k]) < 7 ? "low" : ""}">${s[k] === null || s[k] === "" ? "—" : esc(s[k])}</td>`).join("")}
        <td><b>${s.overall === null || s.overall === "" ? "—" : esc(s.overall)}</b></td><td>${s.overall ? bar(s.overall) : '<span class="muted small">partial test</span>'}</td><td>${esc(s.notes || "")}</td><td><button class="ghost small" data-del="ielts_scores" data-id="${s.id}">✕</button></td></tr>`).join("")}
      </tbody></table></div>` : `<p class="muted">No scores yet. Add her first mock test result above.</p>`}
      </section>`;
    },

    timeline() {
      const groups = {};
      [...state.tasks].sort((a, b) => (a.due || "9").localeCompare(b.due || "9")).forEach((t) => (groups[t.track || "Other"] = groups[t.track || "Other"] || []).push(t));
      return `<section class="card"><h2>Timeline</h2>
      <form id="task-form" class="inline"><input type="date" name="due" required><input name="track" placeholder="Track (e.g. Fall 2027)" value="Fall 2027"><input name="title" placeholder="Task" required><button>Add task</button></form>
      ${Object.entries(groups).map(([g, ts]) => `<h3>${esc(g)}</h3><ul class="list">${ts.map((t) => `
        <li class="${t.done ? "done" : ""}"><label class="check"><input type="checkbox" ${t.done ? "checked" : ""} data-t="tasks" data-id="${t.id}" data-f="done" data-type="bool"> ${esc(t.title)}</label>
        <div class="right small nowrap">${fmtD(t.due)} ${!t.done && daysLeft(t.due) !== null && daysLeft(t.due) < 0 ? '<span class="pill red">overdue</span>' : ""} <button class="ghost small" data-del="tasks" data-id="${t.id}">✕</button></div></li>`).join("")}</ul>`).join("")}
      </section>`;
    }
  };

  function template(p) {
    const name = p ? p.name : "[Program name]";
    return `Subject: Prospective international applicant – ${name}, Fall 2027

Dear Admissions Team,

My name is Rajvi [Surname]. I am completing my Master's in Psychology at the University of Mumbai (2024–2026) and plan to apply to the ${name}${p ? " at " + p.college : ""} for Fall 2027.

My clinical experience includes rehabilitation counseling at The Kripa Foundation, school counseling at St. Catherine of Siena School and Orphanage, an internship at Men Against Violence & Abuse (MAVA), and a psychotherapy observership at KD Hospital.

Could you please help me with the following:
1. Is this program eligible for an F-1 student visa (I-20), and is it STEM-designated (what CIP code)?
2. My final MA results are pending. Can I apply with my semester mark sheets and submit the final transcript later?
3. Do you accept an Indian 3-year bachelor's + 2-year master's, and which credential evaluation (WES/ECE) do you prefer?
4. Is the English test waived for degrees taught in English? If not, what is the minimum IELTS Academic score?
5. What merit scholarships or graduate assistantships are available to international students?
6. Is a Spring 2028 start possible if I cannot join in Fall 2027?

Thank you for your time.

Kind regards,
Rajvi [Surname]
[Phone with country code] | [Email]`;
  }
  function syncTemplate() {
    const p = prog($("#em-prog")?.value);
    const txt = template(p);
    $("#tmpl").value = txt;
    if (p && String(p.email).includes("@")) $("#em-to").value = p.email;
    $("#em-subj").value = txt.split("\n")[0].replace("Subject: ", "");
    updateMailto();
  }
  function updateMailto() {
    const txt = $("#tmpl").value; const [first, ...rest] = txt.split("\n");
    const subj = first.replace(/^Subject:\s*/, "");
    $("#mail-tmpl").href = `mailto:${encodeURIComponent($("#em-to").value || "")}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(rest.join("\n").trim())}`;
  }

  // ---------- uploads (Google Drive via Apps Script) ----------
  const readB64 = (file) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1] || "");
    r.onerror = () => rej(r.error); r.readAsDataURL(file);
  });
  async function uploadFiles(fileList) {
    const listEl = $("#upload-list");
    const docId = $("#up-doc") && $("#up-doc").value ? Number($("#up-doc").value) : null;
    const doc = docId ? state.documents.find((d) => d.id === docId) : null;
    let token;
    try { token = await S.accessToken(); } catch (e) { token = null; }
    if (!token) { toast("Please sign in again before uploading", true); return; }
    for (const file of [...fileList]) {
      const li = document.createElement("li");
      li.innerHTML = `<span>${esc(file.name)} <span class="muted">(${fmtSize(file.size)})</span></span><span class="right">Uploading…</span>`;
      listEl && listEl.prepend(li);
      const status = (t, cls) => { li.lastElementChild.innerHTML = `<span class="pill ${cls}">${esc(t)}</span>`; };
      if (file.size > MAX_MB * 1048576) { status(`Too big (max ${MAX_MB} MB)`, "red"); continue; }
      try {
        const data = await readB64(file);
        const resp = await fetch(DRIVE_URL, { method: "POST", body: JSON.stringify({ token, fileName: file.name, mimeType: file.type, data, subfolder: doc ? doc.name.split(" (")[0] : "General" }) });
        const out = await resp.json();
        if (!out.ok) throw new Error(out.error || "Upload failed");
        const rec = await add("files", { document_id: docId, name: out.name, mime_type: file.type, size_bytes: out.size, drive_file_id: out.id, drive_url: out.url, folder: out.folder, uploaded_by: out.uploadedBy, uploaded_at: new Date().toISOString() }, "Uploaded to Drive");
        if (doc) {
          const patch = { location_link: out.folderUrl || out.url };
          if (["Not started", "In progress"].includes(doc.status)) patch.status = "Ready";
          await save("documents", doc.id, patch);
        }
        status(rec ? "Saved to Drive" : "In Drive, but not listed here – see the error", rec ? "green" : "amber");
      } catch (e) {
        console.error(e); status("Failed: " + (e.message || e), "red");
      }
    }
    const keep = $("#upload-list") && $("#upload-list").innerHTML;
    const sel = $("#up-doc") && $("#up-doc").value;
    render();
    if ($("#upload-list")) $("#upload-list").innerHTML = keep || "";
    if ($("#up-doc")) $("#up-doc").value = sel || "";
  }
  document.addEventListener("dragover", (e) => { const z = e.target.closest && e.target.closest("#dropzone"); if (z) { e.preventDefault(); z.classList.add("over"); } });
  document.addEventListener("dragleave", (e) => { const z = e.target.closest && e.target.closest("#dropzone"); if (z) z.classList.remove("over"); });
  // A file dropped anywhere else must not open in the browser and leave the app.
  const hasFiles = (e) => e.dataTransfer && [...(e.dataTransfer.types || [])].includes("Files");
  window.addEventListener("dragover", (e) => { if (hasFiles(e)) e.preventDefault(); });
  document.addEventListener("drop", (e) => {
    const z = e.target.closest && e.target.closest("#dropzone");
    if (!z) { if (hasFiles(e)) { e.preventDefault(); if ($("#dropzone")) toast("Drop files on the upload box"); } return; }
    e.preventDefault(); z.classList.remove("over");
    if (e.dataTransfer.files.length) uploadFiles([...e.dataTransfer.files]);
  });

  // ---------- render & events ----------
  function current() { const t = (location.hash || "#dashboard").slice(1); return views[t] ? t : "dashboard"; }
  // Redraws keep anything half-typed in the page's forms (except the form just submitted).
  let lastView = "";
  const TITLES = { dashboard: "Home", programs: "Courses", stem: "STEM & fees", options: "Best options", scholarships: "Scholarships", applications: "Applications", emails: "Emails", documents: "Documents", ielts: "IELTS", chat: "Coach", timeline: "Timeline", about: "About Rajvi" };
  function snapForms() {
    return [...document.querySelectorAll("#app form[id]")].map((f) => ({ id: f.id,
      v: [...f.elements].filter((e) => e.name && !e.dataset.t && e.type !== "submit").map((e) => ({ n: e.name, val: e.value, c: e.checked, box: e.type === "checkbox" || e.type === "radio" })) }));
  }
  function restoreForms(snap, skip) {
    snap.forEach(({ id, v }) => {
      const f = document.getElementById(id); if (!f || id === skip) return;
      const put = () => v.forEach((x) => {
        if (x.box) { const el = [...f.querySelectorAll(`[name="${CSS.escape(x.n)}"]`)].find((e) => e.value === x.val); if (el) el.checked = x.c; }
        else { const el = f.querySelector(`[name="${CSS.escape(x.n)}"]`); if (el) el.value = x.val; }
      });
      put(); if (id === "ielts-log-form") { secScores(); put(); }
    });
  }
  function render(skipForm) {
    const t = current();
    const snap = t === lastView ? snapForms() : [];
    lastView = t;
    document.querySelectorAll("#tabs a, #bottombar a, #sheet a").forEach((a) => a.classList.toggle("active", a.dataset.tab === t));
    const inMore = !["dashboard", "programs", "ielts", "chat"].includes(t);
    $("#more-btn").classList.toggle("active", inMore);
    document.body.dataset.view = t;
    $("#app").innerHTML = views[t]();
    const pt = $("#page-title"); if (pt) pt.textContent = TITLES[t] || "";
    if (!snap.length && !skipForm) { const a = $("#app"); a.classList.remove("enter"); void a.offsetWidth; a.classList.add("enter"); }
    labelCells();
    restoreForms(snap, skipForm);
    if (t === "emails") { syncTemplate(); restoreForms(snap, skipForm); updateMailto(); }
    if (t === "chat") setTimeout(scrollChat, 30);
  }
  // On phones table rows are shown as cards, so each cell needs its column name.
  function labelCells() {
    document.querySelectorAll("#app table").forEach((tb) => {
      const heads = [...tb.querySelectorAll("thead th")].map((h) => h.textContent);
      tb.querySelectorAll("tbody tr").forEach((tr) => [...tr.cells].forEach((td, i) => { if (i && heads[i]) td.dataset.label = heads[i]; }));
    });
  }
  // Update only the results while typing, so the phone keyboard stays open.
  function renderResults() {
    const tmp = document.createElement("div"); tmp.innerHTML = views.programs();
    [".cards", ".filters .muted"].forEach((s) => $("#app " + s).replaceWith(tmp.querySelector(s)));
  }
  window.addEventListener("hashchange", () => {
    $("#sheet").classList.add("hidden");
    render(); if (current() !== "chat") window.scrollTo(0, 0);
    const tab = $("#tabs a.active"), bar = $("#tabs");
    bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2;
  });

  document.addEventListener("change", async (e) => {
    const el = e.target;
    if (el.id && el.id.startsWith("f-")) { ui[el.id.slice(2)] = el.value; if (el.id !== "f-q") render(); return; }
    if (el.id === "em-prog") { syncTemplate(); return; }
    if (el.id === "log-filter") { ui.logSec = el.value; render(); return; }
    if (el.name === "section" && el.closest("#ielts-log-form")) { secScores(); return; }
    if (el.id === "file-input") { if (el.files.length) uploadFiles([...el.files]); el.value = ""; return; }
    if (el.id === "up-doc") return;
    if (el.id === "em-to") { updateMailto(); return; }
    const { t, id, f, type } = el.dataset;
    if (!t || !f) return;
    let v = type === "bool" ? el.checked : el.value;
    if (type === "int") v = v === "" ? 0 : parseInt(v, 10);
    if (type === "num") v = v === "" ? null : Number(v);
    if (type === "date" && v === "") v = null;
    if (type === "min") v = toMin(v);
    if (t === "ielts_logs" && f === "log_date" && !v) { el.value = (state.ielts_logs.find((x) => x.id === Number(id)) || {}).log_date || ""; return; }
    if (t === "ielts_logs" && type === "text" && typeof v === "string") v = v.trim() || null;
    const patch = { [f]: v };
    if (t === "applications") patch.updated_at = new Date().toISOString();
    await save(t, Number(id), patch);
    // No redraw for text or dates: it would close the iPhone keyboard / date picker.
    if (!(type === "date" || type === "min" || (type === "text" && el.tagName !== "SELECT"))) render();
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "f-q") { ui.q = e.target.value; renderResults(); }
    if (e.target.id === "tmpl") updateMailto();
  });
  document.addEventListener("click", async (e) => {
    if (e.target.closest && e.target.closest("#dropzone") && e.target.id !== "file-input") { $("#file-input").click(); return; }
    if (e.target.id === "sheet") { $("#sheet").classList.add("hidden"); return; }
    const b = e.target.closest("button, a");
    if (!b) return;
    if (b.dataset.track) {
      const pid = Number(b.dataset.track);
      if (!appFor(pid)) await add("applications", { program_id: pid, status: "Researching", lors_received: 0, sop_done: false, transcripts_sent: false, ielts_sent: false }, "Now tracking");
      render();
    } else if (b.dataset.jump) {
      document.getElementById(b.dataset.jump).scrollIntoView({ behavior: "smooth" });
    } else if (b.dataset.remind) {
      b.disabled = true;
      await add("tasks", { due: b.dataset.due, track: b.dataset.group, title: b.dataset.remind, done: false }, "Added to timeline");
      render();
    } else if (b.dataset.compose) {
      location.hash = "#emails"; setTimeout(() => { $("#em-prog").value = b.dataset.compose; syncTemplate(); }, 0);
    } else if (b.dataset.editlog) {
      const id = Number(b.dataset.editlog); ui.editLog = ui.editLog === id ? null : id; render();
    } else if (b.dataset.del) {
      await del(b.dataset.del, Number(b.dataset.id)); render();
    } else if (b.id === "copy-tmpl") {
      try { await navigator.clipboard.writeText($("#tmpl").value); toast("Copied"); } catch { $("#tmpl").select(); toast("Press Ctrl/Cmd+C to copy"); }
    } else if (b.id === "reset-demo") {
      if (confirm("Reset all demo data in this browser?")) { S.resetDemo(); await loadAll(); render(); }
    } else if (b.dataset.who) {
      try { localStorage.setItem("rajvi_who", b.dataset.who); } catch (x) {}
      location.reload();
    } else if (b.id === "switch-who") {
      try { localStorage.removeItem("rajvi_who"); } catch (x) {}
      location.reload();
    } else if (b.dataset.ask) {
      sendChat(b.dataset.ask);
    } else if (b.id === "more-btn") {
      $("#sheet").classList.toggle("hidden");
    } else if (b.id === "sheet-close") {
      $("#sheet").classList.add("hidden");
    } else if (b.id === "chat-clear") {
      if (!confirm("Clear this chat?")) return;
      if (!chat.local) { for (const m of chat.msgs) { try { await S.remove("chat_messages", m.id); } catch (x) { /* ignore */ } } }
      chat.msgs = []; chat.err = ""; try { localStorage.removeItem(chatKey()); } catch (x) {}
      render();
    } else if (b.id === "signout") {
      await S.signOut(); location.reload();
    }
  });
  document.addEventListener("submit", async (e) => {
    const form = e.target; if (!form.id) return;
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form).entries());
    if (form.id === "email-form") {
      await add("emails", { program_id: d.program_id ? Number(d.program_id) : null, to_address: d.to_address, subject: d.subject, sent_on: d.sent_on || null, follow_up_on: d.follow_up_on || null, summary: d.summary, reply_received: false }, "Email logged");
      const p = d.program_id && appFor(Number(d.program_id));
      if (p && ["Not started", "Researching"].includes(p.status)) await save("applications", p.id, { status: "Inquiry sent" });
    } else if (form.id === "doc-form") {
      await add("documents", { name: d.name, status: "Not started" });
    } else if (form.id === "ielts-form") {
      const raw = [];
      const b = ["listening", "reading", "writing", "speaking"].map((k) => {
        if (d[k] === "" || d[k] === undefined) return null;
        const n = Number(d[k]);
        if ((k === "listening" || k === "reading") && n > 9) { raw.push(`${k[0].toUpperCase()} ${Math.round(n)}/40`); return toBand(n, k === "listening" ? LIST_BANDS : READ_BANDS); }
        return n;
      });
      if (raw.length) d.notes = [d.notes, "raw " + raw.join(", ")].filter(Boolean).join(" · ");
      if (b.every((x) => x === null)) { toast("Enter at least one section score"); return; }
      const overall = b.every((x) => x !== null) ? Math.round((b.reduce((s, x) => s + x, 0) / 4) * 2) / 2 : null;
      const r = await busy(form, () => add("ielts_scores", { test_date: d.test_date || iso(new Date()), kind: d.kind, listening: b[0], reading: b[1], writing: b[2], speaking: b[3], overall, notes: d.notes || null }, overall !== null ? `Saved – overall ${overall}` : "Saved"));
      if (!r) return;
    } else if (form.id === "ielts-log-form") {
      const secs = [...form.querySelectorAll('input[name="section"]:checked')].map((x) => x.value);
      if (!secs.length) { toast("Pick at least one section (e.g. Speaking)"); return; }
      // One row per section, each with its own score, minutes and remarks. Saved in one request:
      // if it fails nothing is saved and everything typed stays in the form.
      const date = d.log_date || iso(new Date());
      const rows = secs.map((sec) => ({ log_date: date, section: sec, kind: d.kind, activity: String(d["rem_" + sec] || "").trim() || null, minutes: toMin(d["min_" + sec]), score: String(d["score_" + sec] || "").trim() || null, homework: (d.homework || "").trim() || null, notes: (d.notes || "").trim() || null }));
      const saved = await busy(form, () => act(() => S.insertMany("ielts_logs", rows)));
      if (!saved) return;
      state.ielts_logs.push(...saved);
      ui.logDate = date === iso(new Date()) ? "" : date; ui.logKind = d.kind;
      toast(`Saved ${d.kind}: ${secs.join(", ")} for ${fmtD(date)}`);
    } else if (form.id === "task-form") {
      await add("tasks", { due: d.due, track: d.track, title: d.title, done: false });
    } else if (form.id === "login-form") {
      const email = $("#login-email").value.trim();
      const ok = await act(() => S.signIn(email).then(() => true));
      if (!ok) return;
      try { localStorage.setItem("rajvi_login_email", email); } catch (x) {}
      $("#code-form").classList.remove("hidden");
      $("#login-msg").textContent = "Email sent! Type the 6-digit code from it above (or open the link on this device). It can take a minute.";
      setTimeout(() => $("#login-code").focus(), 100);
      return;
    } else if (form.id === "code-form") {
      const email = $("#login-email").value.trim() || (localStorage.getItem("rajvi_login_email") || "");
      const ok = await act(() => S.verifyCode(email, $("#login-code").value.replace(/\s/g, "")).then(() => true));
      if (ok) location.reload();
      return;
    } else if (form.id === "chat-form") {
      sendChat($("#chat-input").value);
      return;
    }
    render(form.id);
  });

  // IELTS score form: show the band for a raw Listening/Reading score while typing.
  document.addEventListener("input", (e) => {
    const k = e.target.dataset && e.target.dataset.band;
    if (!k || (k !== "listening" && k !== "reading")) return;
    const v = e.target.value, el = $("#conv-" + k);
    if (!el) return;
    el.textContent = v !== "" && Number(v) > 9 ? `≈ band ${toBand(v, k === "listening" ? LIST_BANDS : READ_BANDS)}` : "";
  });

  // Chat box: grow while typing; Enter sends (Shift+Enter = new line).
  document.addEventListener("input", (e) => {
    if (e.target.id === "chat-input") { const t = e.target; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 140) + "px"; }
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.id === "chat-input" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendChat(e.target.value); }
    if (e.key === "Escape") $("#sheet").classList.add("hidden");
  });

  // ---------- iPhone niceties ----------
  // Fresh data when she comes back to the app (not while she is typing).
  let loadedAt = Date.now();
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState !== "visible" || !S.live || !me || Date.now() - loadedAt < 60000) return;
    const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    try { await loadAll(); loadedAt = Date.now(); if (current() !== "chat") render(); } catch (e) { /* offline: keep what is shown */ }
  });
  // Hide the tab bar while the keyboard is up, so there is more room to type.
  const typing = (el) => el && (el.tagName === "TEXTAREA" || el.tagName === "SELECT" || (el.tagName === "INPUT" && !/checkbox|radio|button|submit|file/.test(el.type)));
  document.addEventListener("focusin", (e) => { if (typing(e.target)) document.body.classList.add("kb"); });
  document.addEventListener("focusout", () => setTimeout(() => { if (!typing(document.activeElement)) document.body.classList.remove("kb"); }, 80));
  // Swipe the More sheet down to close it.
  (() => {
    const panel = $(".sheet-panel"); if (!panel) return; let y0 = null, dy = 0;
    panel.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; dy = 0; panel.style.transition = "none"; }, { passive: true });
    panel.addEventListener("touchmove", (e) => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); panel.style.transform = `translateY(${dy}px)`; }, { passive: true });
    panel.addEventListener("touchend", () => { panel.style.transition = ""; panel.style.transform = ""; if (dy > 80) $("#sheet").classList.add("hidden"); y0 = null; });
  })();

  // ---------- start ----------
  async function start() {
    if (!S.live) $("#demo-banner").classList.remove("hidden");
    const session = await act(() => S.session());
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
    if (S.live && !session.user.email) {
      // First open on this phone: pick who is using it (no password).
      $("#tabs").classList.add("hidden");
      $("#app").innerHTML = `<section class="card narrow who-pick"><span class="av big">ψ</span><h2>Who's using this phone?</h2>
        <p class="muted">Just so the app can greet you and keep your Coach chat separate.</p>
        <div class="who-btns"><button data-who="Rajvi">🙋‍♀️ Rajvi</button><button class="ghost" data-who="Jinen">🙋‍♂️ Jinen</button></div></section>`;
      return;
    }
    me = session.user.email || "";
    $("#who").textContent = session.user.email;
    $("#bottombar").classList.remove("hidden");
    if (S.live) { const so = $("#signout"); so.id = "switch-who"; so.innerHTML = `<span class="av-s">${esc((me || "?")[0].toUpperCase())}</span><span class="lbl">Switch person</span>`; so.setAttribute("aria-label", "Switch person"); so.classList.remove("hidden"); }
    await act(() => loadAll()); loadedAt = Date.now();
    await loadChat();
    if (S.live && !state.programs.length) {
      $("#app").innerHTML = `<section class="card narrow"><h2>Couldn't load your data</h2><p>${navigator.onLine === false ? "This phone is offline." : "The database didn't answer."} Check the internet connection, then try again.</p><button onclick="location.reload()">Try again</button></section>`;
      return;
    }
    render();
  }
  start();
})();
