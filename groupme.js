// GroupMe team chat for the Showdown board.
// A listen-only GroupMe bot posts every message in the team chat to a secret callback URL.
// We keep the last few messages on disk and the Showdown board shows the newest ones.
// Safety: messages with bad language are blocked from the board automatically (an admin can allow one),
// photos can be held for approval, and the whole chat can be paused from the admin page.
const fs = require("fs");
const path = require("path");

module.exports = function ({ DATA_DIR, log }) {
  const FILE = path.join(DATA_DIR, "groupme.json"); // {messages:[...], lastAt, settings:{holdPhotos, paused}}
  const KEEP = 40, SHOW = 4;
  const str = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

  let data = { messages: [], lastAt: null, settings: { holdPhotos: false, paused: false } };
  try { const d = JSON.parse(fs.readFileSync(FILE, "utf8")); data = { ...data, ...d, settings: { ...data.settings, ...(d.settings || {}) } }; } catch {}
  function save() {
    const tmp = FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(data));
    fs.renameSync(tmp, FILE);
  }

  // ---------- bad-language filter ----------
  // Checked against the text and the sender's name. Catches look-alike characters (sh!t, @ss), spaced-out
  // letters (f u c k), and stretched letters (fuuuck). Blocked messages never reach the board.
  const WORDS = [
    "\\w*fuck\\w*", "\\w*fuk\\w*", "fck\\w*", "fk", "fkn", "fking", "phuck\\w*", "wtf", "stfu", "gtfo",
    "\\w*shit\\w*", "sh1t\\w*", "bs",
    "bitch\\w*", "biatch\\w*", "cunt\\w*", "twat\\w*", "bastard\\w*", "wanker\\w*", "prick\\w*",
    "dick", "dicks", "dickhead\\w*", "cock", "cocks", "cocksucker\\w*", "pussy", "pussies", "penis\\w*", "vagina\\w*",
    "boob\\w*", "tits", "titty", "titties", "nude\\w*", "porn\\w*", "dildo\\w*", "jizz\\w*", "cum", "cumming", "horny", "blowjob\\w*", "handjob\\w*",
    "whore\\w*", "slut\\w*", "hoe", "hoes", "thot\\w*",
    "piss\\w*", "damn\\w*", "goddamn\\w*",
    "nigg\\w*", "nigga\\w*", "negro\\w*", "fag\\w*", "faggot\\w*", "dyke\\w*", "tranny\\w*", "retard\\w*", "spic", "spics", "chink\\w*", "kike\\w*", "wetback\\w*", "beaner\\w*", "coon", "coons",
    "kys", "kill\\s*yourself"
  ];
  const ASS = /\b(ass|asses|asshole\w*|dumbass\w*|jackass\w*|smartass\w*|badass\w*|arse\w*)\b/; // checked before squeezing doubled letters
  const RX = new RegExp("\\b(" + WORDS.join("|") + ")\\b");
  const LEET = { "@": "a", "4": "a", "3": "e", "1": "i", "!": "i", "|": "i", "0": "o", "$": "s", "5": "s", "7": "t", "+": "t" };
  function variants(s) {
    let t = String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");
    t = t.replace(/[@4310$57+!|]/g, c => LEET[c]);
    t = t.replace(/[*#_~.\-'"]/g, "");                                          // f*ck -> fck, sh.i.t -> shit
    t = t.replace(/\b(?:[a-z][\s]+){2,}[a-z]\b/g, m => m.replace(/\s+/g, "")); // f u c k -> fuck
    const squeezed = t.replace(/([a-z])\1+/g, "$1");                            // fuuuck -> fuck, shiiit -> shit
    return [t, squeezed];
  }
  function badLanguage(...texts) {
    for (const x of texts) {
      const [t, sq] = variants(x);
      if (ASS.test(t) || RX.test(t) || RX.test(sq)) return true;
    }
    return false;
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
    const blocked = badLanguage(text, body.name);
    data.messages.push({ id, name: shortName(body.name), text, image: img ? String(img.url).slice(0, 300) : "", at, hidden: false, blocked, allowed: false, photoOk: false });
    data.messages = data.messages.slice(-KEEP);
    data.lastAt = new Date().toISOString();
    save();
    if (blocked) log("Team chat: a message was kept off the board (language filter)");
    return true;
  }

  const onBoard = m => !m.hidden && (!m.blocked || m.allowed);
  function publicView(n) {
    if (data.settings.paused) return { paused: true, messages: [] };
    const want = Math.max(1, Math.min(15, parseInt(n) || SHOW));
    return { messages: data.messages.filter(onBoard).slice(-want).map(m => {
      const held = m.image && data.settings.holdPhotos && !m.photoOk;
      return { name: m.name, text: m.text, image: held ? "" : m.image, pending: held || undefined, at: m.at };
    }) };
  }
  const adminView = () => ({ lastAt: data.lastAt, settings: data.settings, messages: [...data.messages].reverse() });
  function act(id, action) {
    const m = data.messages.find(x => x.id === id);
    if (m) {
      if (action === "hide") m.hidden = true;
      else if (action === "show") m.hidden = false;
      else if (action === "allow") { m.allowed = true; m.hidden = false; }
      else if (action === "block") m.allowed = false;
      else if (action === "approve") m.photoOk = true;
      else if (action === "unapprove") m.photoOk = false;
      save();
    }
    return adminView();
  }
  function setHidden(id, hidden) { return act(id, hidden ? "hide" : "show"); }
  function setSettings(s) {
    if (typeof s.holdPhotos === "boolean") data.settings.holdPhotos = s.holdPhotos;
    if (typeof s.paused === "boolean") { data.settings.paused = s.paused; log(`Team chat: ${s.paused ? "paused" : "resumed"} on the boards`); }
    save();
    return adminView();
  }
  function clear() { data.messages.forEach(m => { m.hidden = true; }); save(); log("Team chat: board cleared"); return adminView(); }

  return { receive, publicView, adminView, act, setHidden, setSettings, clear, badLanguage };
};
