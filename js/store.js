// Data layer: Supabase when configured, otherwise browser-only demo mode.
window.Store = (() => {
  const cfg = window.APP_CONFIG || {};
  const live = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("YOUR-") && !cfg.SUPABASE_ANON_KEY.includes("YOUR-"));
  const sb = live ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;

  // ---- demo storage (localStorage with in-memory fallback) ----
  const mem = {};
  const key = (t) => "rajvi_demo_" + t;
  const clone = (x) => JSON.parse(JSON.stringify(x));
  function read(t) {
    try {
      const v = localStorage.getItem(key(t));
      if (v) return JSON.parse(v);
    } catch (e) { if (mem[t]) return clone(mem[t]); }
    const s = clone((window.SEED && window.SEED[t]) || []);
    write(t, s);
    return s;
  }
  function write(t, rows) {
    mem[t] = clone(rows);
    try { localStorage.setItem(key(t), JSON.stringify(rows)); } catch (e) { /* memory only */ }
  }
  // Demo mode: programs are read-only research, so always use the latest; add new checklist items and tasks once.
  if (!live && window.SEED) {
    try {
      localStorage.removeItem(key("programs"));
      if (Number(localStorage.getItem(key("seed_version")) || 1) < 2) {
        [["documents", 15], ["tasks", 16]].forEach(([t, lastOldId]) => {
          const saved = JSON.parse(localStorage.getItem(key(t)) || "null");
          if (!saved) return;
          let id = saved.reduce((m, r) => Math.max(m, r.id), 0);
          window.SEED[t].filter((r) => r.id > lastOldId).forEach((r) => saved.push({ ...clone(r), id: ++id }));
          localStorage.setItem(key(t), JSON.stringify(saved));
        });
        localStorage.setItem(key("seed_version"), "2");
      }
    } catch (e) { /* storage blocked: memory only */ }
  }
  const check = ({ data, error }) => { if (error) throw error; return data; };

  return {
    live,
    // No login (owner's choice): the app opens straight away; "who" is just a name picked on this phone.
    async session() {
      let who = ""; try { who = localStorage.getItem("rajvi_who") || ""; } catch (e) {}
      return { user: { email: who || (live ? "" : "demo mode") } };
    },
    async signIn(email) {
      return check(await sb.auth.signInWithOtp({
        email, options: { emailRedirectTo: location.origin + location.pathname }
      }));
    },
    async verifyCode(email, token) {
      return check(await sb.auth.verifyOtp({ email, token, type: "email" }));
    },
    // AI coach: calls the Supabase "chat" function with the signed-in user's token.
    async ask(messages) {
      if (!live) return { reply: "Coach works once the site is connected to Supabase." };
      // Give up after 60 seconds so a stuck request never freezes the chat.
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 60000);
      const r = await fetch(cfg.SUPABASE_URL + "/functions/v1/chat", {
        method: "POST", signal: ctl.signal,
        headers: { "Content-Type": "application/json", apikey: cfg.SUPABASE_ANON_KEY },
        body: JSON.stringify({ messages }),
      }).catch((e) => { throw new Error(e.name === "AbortError" ? "Coach took too long to answer. Please send it again." : "Can't reach Coach – check the internet and try again."); })
        .finally(() => clearTimeout(timer));
      const data = await r.json().catch(() => ({}));
      // Setup/limit messages are shown as errors and never saved as Coach replies.
      if (!r.ok || data.error) throw new Error(data.reply || data.error || "Coach is not available (" + r.status + ")");
      return data;
    },
    async accessToken() {
      if (!live) return null;
      const s = check(await sb.auth.getSession()).session;
      return s ? s.access_token : null;
    },
    async signOut() { if (live) await sb.auth.signOut(); },
    onAuth(cb) { if (live) sb.auth.onAuthStateChange((_e, s) => cb(s)); },

    async list(t) {
      if (!live) return read(t);
      return check(await sb.from(t).select("*").order("id"));
    },
    async insert(t, row) {
      if (!live) {
        const rows = read(t);
        row = { ...row, id: rows.reduce((m, r) => Math.max(m, r.id), 0) + 1 };
        rows.push(row); write(t, rows); return row;
      }
      return check(await sb.from(t).insert(row).select().single());
    },
    // Several rows in one request: all are saved, or none (so a day is never half-saved).
    async insertMany(t, rows) {
      if (!live) {
        const all = read(t); let id = all.reduce((m, r) => Math.max(m, r.id), 0);
        const out = rows.map((r) => ({ ...r, id: ++id })); write(t, all.concat(out)); return out;
      }
      return check(await sb.from(t).insert(rows).select());
    },
    async update(t, id, patch) {
      if (!live) {
        const rows = read(t); const r = rows.find((x) => x.id === id);
        Object.assign(r, patch); write(t, rows); return r;
      }
      return check(await sb.from(t).update(patch).eq("id", id).select().single());
    },
    async remove(t, id) {
      if (!live) { write(t, read(t).filter((x) => x.id !== id)); return; }
      check(await sb.from(t).delete().eq("id", id));
    },
    resetDemo() {
      Object.keys(window.SEED || {}).forEach((t) => {
        delete mem[t];
        try { localStorage.removeItem(key(t)); } catch (e) {}
      });
    }
  };
})();
