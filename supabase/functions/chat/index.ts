// "Ask Coach" chat for Rajvi's tracker.
// The AI key is stored as a Supabase secret (LLM_API_KEY) – it never goes into the website code.
// Works with Groq (gsk_…), Google Gemini (AIza…) or OpenAI (sk-…) keys. Optional secrets: LLM_MODEL, LLM_BASE_URL.
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

function provider(key: string) {
  const base = Deno.env.get("LLM_BASE_URL");
  const model = Deno.env.get("LLM_MODEL");
  if (key.startsWith("gsk_")) return { name: "Groq", base: base || "https://api.groq.com/openai/v1", model: model || "llama-3.3-70b-versatile" };
  if (key.startsWith("AIza")) return { name: "Gemini", base: base || "https://generativelanguage.googleapis.com/v1beta/openai", model: model || "gemini-flash-latest" };
  return { name: "OpenAI", base: base || "https://api.openai.com/v1", model: model || "gpt-4.1-mini" };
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
  const byShape = Object.keys(env).find((n) => /^(gsk_|AIza|sk-)/.test((env[n] || "").trim()));
  const key = ((byShape && env[byShape]) || (named && env[named]) || "").trim();
  if (!key) {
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
- Answer in simple, friendly English. Keep replies short for a phone screen (under ~180 words) unless she asks for more. Use short bullet lists when helpful.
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

  const p = provider(key);
  try {
    const r = await fetch(`${p.base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: p.model, temperature: 0.5, max_tokens: 700, messages: [{ role: "system", content: system }, ...msgs] }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = data?.error?.message || data?.[0]?.error?.message || `HTTP ${r.status}`;
      return json({ error: `${p.name} said: ${String(msg).slice(0, 300)}` }, 502);
    }
    const reply = data?.choices?.[0]?.message?.content?.trim();
    return json({ reply: reply || "Sorry, I didn't get an answer. Please try again.", provider: p.name, model: p.model });
  } catch (e) {
    return json({ error: `Could not reach ${p.name}: ${String(e).slice(0, 200)}` }, 502);
  }
});
