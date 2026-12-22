// "Ask Coach" chat for Rajvi's tracker.
// The AI key is stored as a Supabase secret (LLM_API_KEY) – it never goes into the website code.
// Works with Groq (gsk_…), Google Gemini (AIza…) or OpenAI (sk-…) keys. Optional secrets: LLM_MODEL, LLM_BASE_URL.
// If several keys are set (e.g. GEMINI_API_KEY and GROQ_API_KEY), a busy service falls back to the next one.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

type Provider = { name: string; base: string; models: string[]; key: string };
function provider(key: string, first: boolean): Provider {
  // LLM_BASE_URL / LLM_MODEL apply to the first key only.
  const base = first ? Deno.env.get("LLM_BASE_URL") : undefined;
  const model = first ? Deno.env.get("LLM_MODEL") : undefined;
  if (key.startsWith("gsk_")) return { name: "Groq", key, base: base || "https://api.groq.com/openai/v1", models: model ? [model] : ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"] };
  if (key.startsWith("AIza")) return { name: "Gemini", key, base: base || "https://generativelanguage.googleapis.com/v1beta/openai", models: model ? [model, "gemini-flash-latest"] : ["gemini-flash-latest", "gemini-flash-lite-latest"] };
  return { name: "OpenAI", key, base: base || "https://api.openai.com/v1", models: model ? [model] : ["gpt-4.1-mini"] };
}

const today = () => new Date().toISOString().slice(0, 10);
const daysAgo = (n: number) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  // No login (owner's choice): only answer requests made from the tracker website itself.
  const origin = req.headers.get("Origin") || "";
  const okOrigin = origin === "https://jinenmodi810.github.io";
  if (!okOrigin) return json({ error: "Coach only works from the tracker website." }, 403);
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false } });

  // Find the AI key whatever the secret is called: first by name, then by what the key looks like.
  const env = Deno.env.toObject();
  const named = Object.keys(env).find((n) => /llm|groq|gemini|openai|api.?key/i.test(n) && !/^SUPABASE/i.test(n) && (env[n] || "").trim().length > 10);
  // Every AI key found: Gemini first, then Groq, then OpenAI.
  const rank = (k: string) => (k.startsWith("AIza") ? 0 : k.startsWith("gsk_") ? 1 : 2);
  const keys = [...new Set(Object.keys(env).map((n) => (env[n] || "").trim()).filter((v) => /^(gsk_|AIza|sk-)/.test(v)))].sort((a, b) => rank(a) - rank(b));
  if (!keys.length && named) keys.push(env[named].trim());
  if (!keys.length) {
    const names = Object.keys(env).filter((n) => !/^(SUPABASE|DENO|PATH|HOME|HOSTNAME|SB_|EDGE|LANG|TZ|PWD)/i.test(n));
    return json({ error: "no_key", reply: "Coach can't find the AI key. Secrets it can see: " + (names.join(", ") || "none") + ". In Supabase → Edge Functions → Secrets, add LLM_API_KEY with the Groq key (starts with gsk_)." });
  }

  let body: { messages?: { role: string; content: string }[] } = {};
  try { body = await req.json(); } catch { /* empty */ }
  const msgs = (body.messages || [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return json({ error: "Send a message." }, 400);

  // Tracker data the website can see.
  const [programs, apps, tasks, logs, scores, docs] = await Promise.all([
    sb.from("programs").select("id,college,name,deadline_text,deadline,ielts,tuition_total,years,stem,chance,spring2028,scholarship,email,criteria"),
    sb.from("applications").select("program_id,status,decision,notes"),
    sb.from("tasks").select("due,title,done").eq("done", false).order("due").limit(15),
    sb.from("ielts_logs").select("log_date,section,activity,minutes,score,homework,notes").gte("log_date", daysAgo(30)).order("log_date", { ascending: false }).limit(60),
    sb.from("ielts_scores").select("test_date,kind,listening,reading,writing,speaking,overall").order("test_date", { ascending: false }).limit(6),
    sb.from("documents").select("name,status"),
  ]);
  const short = (s: unknown, n = 160) => String(s ?? "").replace(/\s+/g, " ").slice(0, n);
  const progLines = (programs.data || []).map((p) =>
    `#${p.id} ${p.college} – ${short(p.name, 90)} | deadline: ${short(p.deadline_text, 80)} | IELTS ${short(p.ielts, 40)} | tuition ≈$${p.tuition_total ?? "?"} for ${p.years ?? "?"}y | STEM ${p.stem} | chance ${p.chance} | spring 2028: ${short(p.spring2028, 40)} | aid: ${short(p.scholarship, 120)} | email ${p.email}`).join("\n");
  const appLines = (apps.data || []).map((a) => `program #${a.program_id}: ${a.status}${a.decision ? " / " + a.decision : ""}${a.notes ? " – " + short(a.notes, 80) : ""}`).join("\n") || "none yet";
  const taskLines = (tasks.data || []).map((t) => `${t.due}: ${t.title}`).join("\n") || "none";
  const logLines = (logs.data || []).map((l) => `${l.log_date} ${l.section}${l.minutes ? " " + l.minutes + "min" : ""}: ${short(l.activity, 120)}${l.score ? " (result " + l.score + ")" : ""}${l.notes ? " fix: " + short(l.notes, 80) : ""}`).join("\n") || "no classes logged in the last 30 days";
  const scoreLines = (scores.data || []).map((s) => `${s.test_date} ${s.kind}: L${s.listening ?? "-"} R${s.reading ?? "-"} W${s.writing ?? "-"} S${s.speaking ?? "-"} overall ${s.overall ?? "-"}`).join("\n") || "none yet";
  const docLines = (docs.data || []).map((d) => `${d.name}: ${d.status}`).join("; ");

  const system = `You are "Coach", a warm, practical study-abroad and IELTS coach inside Rajvi's private tracker app.
Rajvi is from Mumbai, India. MA Psychology (University of Mumbai, 2024–26, result pending); internships in rehabilitation counseling (Kripa Foundation), school counseling, MAVA (gender-violence NGO) and a hospital observership. She is preparing for IELTS (Cambridge classes) and applying to psychology-related master's programs in or near Chicago for Fall 2027, with Spring 2028 as backup. Her IELTS target is 7.0.
Today is ${today()}.
Rules:
- Answer in simple, friendly English, and always give a complete answer – never stop part-way.
- Match the length to the question: a quick question gets a short reply; practice questions, plans, model answers, essay feedback, comparisons and lists get the full answer, with short headings and bullet points so it reads well on a phone.
- For IELTS practice (speaking cue cards, writing tasks, vocabulary, feedback on her answers), act as an experienced IELTS teacher: give band-style feedback and concrete fixes.
- Use ONLY the tracker data below for facts about programs, fees and deadlines. If something isn't there or may have changed, say so and tell her to confirm on the college's official page or by email.
- Never invent visa rules, deadlines or fees. Don't give legal or immigration advice beyond general information; suggest the college's international office.
- If she seems stressed, be encouraging and suggest one small next step.

TRACKER DATA
Programs:
${progLines}
Her applications:
${appLines}
Open to-dos:
${taskLines}
IELTS classes (last 30 days):
${logLines}
IELTS scores:
${scoreLines}
Documents: ${docLines}`;

  // Try each service and model in turn; move on when one is busy, rate-limited or down.
  const tries = keys.map((k, i) => provider(k, i === 0)).flatMap((p) => p.models.map((m) => ({ p, m })));
  let last = "";
  for (const { p, m } of tries) {
    try {
      const body: Record<string, unknown> = {
        model: m, temperature: 0.5,
        // Room for a full answer. Gemini's thinking uses part of this allowance, so keep it large and thinking low.
        max_tokens: 4096,
        messages: [{ role: "system", content: system }, ...msgs],
      };
      if (p.name === "Gemini") body.reasoning_effort = "low";
      const r = await fetch(`${p.base}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${p.key}` },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(25000),
      });
      const data = await r.json().catch(() => ({}));
      // A model name this account doesn't have (404) shouldn't hide the real reason, e.g. "busy".
      if (!r.ok && r.status === 404 && last) continue;
      if (!r.ok) { last = `${p.name} said: ${String(data?.error?.message || data?.[0]?.error?.message || "HTTP " + r.status).slice(0, 300)}`; continue; }
      const choice = data?.choices?.[0];
      let reply = String(choice?.message?.content || "").trim();
      if (!reply) { last = `${p.name} gave an empty answer`; continue; }
      if (choice?.finish_reason === "length") reply += "\n\n(The answer was cut short – send **continue** for the rest.)";
      return json({ reply, provider: p.name, model: m });
    } catch (e) {
      last = `Could not reach ${p.name}: ${String(e).slice(0, 200)}`;
    }
  }
  return json({ error: (last || "Coach is not available") + (keys.length < 2 ? " – try again in a minute." : " – all AI services are busy, try again in a minute.") }, 502);
});
