// GroupMe team chat ticker.
// A listen-only GroupMe bot posts every message in the team chat to a secret callback URL.
// We keep the last few messages on disk and the Showdown board shows the newest ones in a ticker.
const fs = require("fs");
const path = require("path");

module.exports = function ({ DATA_DIR, log }) {
  const FILE = path.join(DATA_DIR, "groupme.json"); // {messages:[{id,name,text,image,at,hidden}], lastAt}
  const KEEP = 30, SHOW = 4;
  const str = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

  let data = { messages: [], lastAt: null };
  try { data = { ...data, ...JSON.parse(fs.readFileSync(FILE, "utf8")) }; } catch {}
  function save() {
    const tmp = FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(data));
    fs.renameSync(tmp, FILE);
  }

  // "Robert Turner" -> "Robert T."; one-word names stay as they are
  function shortName(n) {
    const parts = str(n, 60).split(" ").filter(Boolean);
    if (!parts.length) return "Team";
    return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.` : parts[0];
  }

  // body is GroupMe's callback JSON for one message
  function receive(body) {
    if (!body || typeof body !== "object") return false;
    if (body.system || body.sender_type === "bot" || body.sender_type === "system") return false;
    const id = str(body.id, 40);
    if (!id || data.messages.some(m => m.id === id)) return false;
    const text = str(body.text, 280);
    const img = (Array.isArray(body.attachments) ? body.attachments : []).find(a => a && a.type === "image" && /^https:\/\/i\.groupme\.com\//.test(String(a.url || "")));
    if (!text && !img) return false;
    const at = Number(body.created_at) > 0 ? new Date(Number(body.created_at) * 1000).toISOString() : new Date().toISOString();
    data.messages.push({ id, name: shortName(body.name), text, image: img ? String(img.url).slice(0, 300) : "", at, hidden: false });
    data.messages = data.messages.slice(-KEEP);
    data.lastAt = new Date().toISOString();
    save();
    return true;
  }

  const publicView = () => ({ messages: data.messages.filter(m => !m.hidden).slice(-SHOW).map(({ name, text, image, at }) => ({ name, text, image, at })) });
  const adminView = () => ({ lastAt: data.lastAt, messages: [...data.messages].reverse() });
  function setHidden(id, hidden) { const m = data.messages.find(x => x.id === id); if (m) { m.hidden = !!hidden; save(); } return adminView(); }
  function clear() { data.messages.forEach(m => { m.hidden = true; }); save(); log("Team chat: ticker cleared"); return adminView(); }

  return { receive, publicView, adminView, setHidden, clear };
};
