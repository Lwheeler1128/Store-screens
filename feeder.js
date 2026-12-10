// Store Screens live feeder
// Opens each store's Berry AI drive-thru dashboard in a hidden browser,
// reads the numbers every few seconds, and serves a live leaderboard at
// http://localhost:<port>. Close this window to stop it.

const fs = require("fs");
const path = require("path");
const http = require("http");
const os = require("os");

const ROOT = __dirname;
const CONFIG_PATH = path.join(ROOT, "config.json");
const DATA_DIR = path.join(ROOT, "data");
const PUBLIC_DIR = path.join(ROOT, "public");

function loadConfig() {
  const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  cfg.pollSeconds = Math.max(2, cfg.pollSeconds || 5);
  cfg.port = cfg.port || 8787;
  cfg.goalSeconds = cfg.goalSeconds || 240;
  if (!cfg.token || cfg.token.includes("PASTE")) throw new Error("Put your Berry board token in config.json (the long code after berry_board_token= in a dashboard link).");
  if (!Array.isArray(cfg.stores) || !cfg.stores.length) throw new Error("Add at least one store to config.json.");
  return cfg;
}

const cfg = loadConfig();
fs.mkdirSync(DATA_DIR, { recursive: true });

const log = (...a) => console.log(new Date().toLocaleTimeString(), "-", ...a);

// ---------- token expiry warning ----------
function tokenExpiry(token) {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return payload.exp ? new Date(payload.exp * 1000) : null;
  } catch { return null; }
}
// All Berry keys: the main one plus any extras ("tokens": [...]) for stores on other accounts.
const ALL_TOKENS = [cfg.token, ...(Array.isArray(cfg.tokens) ? cfg.tokens : [])].filter((t, i, a) => t && a.indexOf(t) === i);
const expiries = ALL_TOKENS.map(tokenExpiry).filter(Boolean).sort((a, b) => a - b);
const expires = expiries[0] || null; // the soonest one to expire

// ---------- the reader that runs inside each Berry dashboard ----------
// It reads the visible text of the page, the same numbers a person sees.
const READER = () => {
  const L = document.body.innerText.split("\n").map(s => s.trim()).filter(Boolean);
  const at = (k, from = 0) => L.indexOf(k, from);
  const toS = t => { const m = /^(\d+):(\d{2})$/.exec(t || ""); return m ? +m[1] * 60 + +m[2] : null; };
  if (at("Window Time") < 0) return { ready: false };
  const daypart = L.find(s => /^Daypart \d$/.test(s)) || "";
  const dpi = L.indexOf(daypart);
  const wi = at("Window Time");
  const mi = L.findIndex(s => /^Menu \(POD\)\d? Time/i.test(s));
  const th = at("Total Time(PF)");
  const end = at("Today's Drive-offs");
  let i = at("Cars", th) + 1, exp = 1; const rows = [];
  while (th >= 0 && i < end && exp <= 6) {
    if (L[i] === String(exp)) {
      const r = { dp: exp, t: null, cars: 0 };
      if (toS(L[i + 1]) != null) { r.t = toS(L[i + 1]); r.cars = +L[i + 2] || 0; i += 3; } else i += 1;
      rows.push(r); exp++;
    } else i++;
  }
  const done = rows.filter(r => r.t != null && r.cars > 0);
  const cars = done.reduce((a, r) => a + r.cars, 0);
  const ti = at("Total Time (PF)");
  return {
    ready: true,
    berryName: L[0],
    daypart: daypart ? daypart + " " + (L[dpi + 1] || "") : "",
    windowNow: toS(L[wi + 1]),
    windowAvg: toS(L[wi + 3]),
    windowGoal: toS(L[wi + 5]),
    queue: +L[at("Cars in Queue") + 1] || 0,
    menuAvg: mi >= 0 ? toS(L[mi + 3]) : null,
    driveOffs: end >= 0 ? (+L[end + 1] || 0) : 0,
    daypartAvg: ti >= 0 ? toS(L[ti + 2]) : null,
    // Today = Berry's own "Total Time (PF)" number on the screen, so the board matches Berry exactly;
    // if it isn't showing, fall back to the car-weighted average of Berry's daypart table
    todayAvg: (ti >= 0 && toS(L[ti + 1]) != null) ? toS(L[ti + 1]) : (cars ? Math.round(done.reduce((a, r) => a + r.t * r.cars, 0) / cars) : null),
    todayCars: cars,
    dayparts: rows.filter(r => r.t != null)
  };
};

// ---------- state ----------
const live = {}; // code -> latest reading + status

// ---------- pull-forward tracking (side test, from Berry's live car feed) ----------
// Berry's live feed lists each car in the lane with a serial number and the spot it's in (menu, lane, window, pull forward).
// A pull-forward is a car that came from the WINDOW and then sat in the pull-forward spot. Cars driving out past the
// pull-forward area, and parked or passing cars that never reached the window, don't count. If Berry gives the car a
// new serial when it moves, a car that shows up in the spot within 20 seconds of a window car disappearing is treated
// as that car. It's "flagged" if no other car was at the menu, in line or at the window when it pulled forward
// (checked for up to 15 seconds, to cover the gap between Berry updates). Each pull-forward's wait is saved, so the
// minimum wait that matches Berry's own report can be worked out; the default is cfg.pfMinSeconds (30).
// Car totals come from Berry's own count for the day. Per store per day (Eastern); saved so a restart doesn't lose them.
const PF_FILE = path.join(DATA_DIR, "pullforward.json");
const PF_STEPS = [15, 30, 45, 60, 90, 120];
const etDay = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
let pfData = { v: 2, date: etDay(), stores: {} }; // stores[code] = { win: {serial: lastSeenAtWindow}, open: {serial: {...}}, events: [[enteredAt, waitSec, flagged]], since }
try { const d = JSON.parse(fs.readFileSync(PF_FILE, "utf8")); if (d.date === pfData.date && d.v === 2) pfData = d; } catch {}
let pfDirty = false;
function pfStore(code) {
  const today = etDay();
  if (pfData.date !== today) pfData = { v: 2, date: today, stores: {} };
  return pfData.stores[code] = pfData.stores[code] || { win: {}, open: {}, events: [], since: new Date().toISOString() };
}
function trackPullForward(code, cars) {
  if (!Array.isArray(cars)) return;
  const st = pfStore(code), now = Date.now();
  const roi = c => Array.isArray(c.in_roi_usage) ? c.in_roi_usage : [];
  const list = cars.filter(c => c && c.serial_number != null).map(c => ({ id: String(c.serial_number), r: roi(c) }));
  const present = new Set(list.map(c => c.id));
  const inPF = c => c.r.includes("pull_forward");
  for (const c of list) if (c.r.includes("pickup_window")) st.win[c.id] = now;
  const lane = list.filter(c => !inPF(c)).map(c => c.id); // cars at the menu, in line or at the window
  const linked = new Set(Object.values(st.open).map(o => o.from));
  for (const c of list.filter(inPF)) {
    let o = st.open[c.id];
    if (!o) {
      let from = st.win[c.id] ? c.id : null;
      if (!from) { // same car under a new serial: a window car that just disappeared
        const cand = Object.entries(st.win).filter(([id, t]) => !present.has(id) && !linked.has(id) && now - t <= 20000).sort((a, b) => b[1] - a[1])[0];
        if (cand) from = cand[0];
      }
      o = st.open[c.id] = { in: now, last: now, from, behind: lane.some(x => x !== c.id && x !== from) ? 1 : 0 };
      if (from) linked.add(from);
      pfDirty = true;
    }
    o.last = now;
    if (!o.behind && now - o.in <= 15000 && lane.some(x => x !== c.id && x !== o.from)) o.behind = 1;
  }
  for (const [id, o] of Object.entries(st.open)) { // car left the spot: record it if it came from the window
    if (present.has(id) && now - o.last < 20000) continue;
    if (now - o.last < 20000) continue;
    if (o.from) st.events.push([o.in, Math.round((o.last - o.in) / 1000), o.behind ? 0 : 1]);
    delete st.open[id]; pfDirty = true;
  }
  for (const [id, t] of Object.entries(st.win)) if (now - t > 15 * 60000) delete st.win[id];
}
function pfSummary(code) {
  const st = pfData.date === etDay() ? pfData.stores[code] : null;
  if (!st) return null;
  const min = cfg.pfMinSeconds || 30, now = Date.now();
  const ev = st.events.concat(Object.values(st.open).filter(o => o.from).map(o => [o.in, Math.round((o.last - o.in) / 1000), o.behind ? 0 : 1]));
  const byWait = {};
  for (const s of PF_STEPS) { const e = ev.filter(x => x[1] >= s); byWait[s] = [e.length, e.filter(x => x[2]).length]; }
  const e = ev.filter(x => x[1] >= min);
  return { cars: (live[code] && live[code].todayCars) || 0, pulled: e.length, flagged: e.filter(x => x[2]).length, minWait: min, byWait, since: st.since };
}
// Each minute: save the counts, and keep one copy per day (with Berry's car count and daypart times) for the admin
// "Pull-forward check" and the nightly comparison against Berry's report. Nothing here changes the boards.
const PF_HIST = path.join(DATA_DIR, "pullforward-history.json");
let pfHist = { days: {} };
try { pfHist = JSON.parse(fs.readFileSync(PF_HIST, "utf8")); pfHist.days = pfHist.days || {}; } catch {}
function pfSnapshot() {
  const date = etDay(); if (pfData.date !== date) return;
  const stores = {};
  for (const s of cfg.stores) {
    const p = pfSummary(s.code), r = live[s.code] || {};
    if (!p && !r.todayCars) continue;
    if (r.updatedAt && new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date(r.updatedAt)) !== date) continue; // yesterday's reading
    stores[s.code] = { name: s.name, num: s.num || "", ...(p || {}), todayCars: r.todayCars || 0, todayAvg: r.todayAvg || null, dayparts: r.dayparts || [] };
  }
  if (!Object.keys(stores).length) return;
  // version 1 days (the first, overcounting test) are dropped so they can't be mistaken for real numbers
  for (const k of Object.keys(pfHist.days)) if (!pfHist.days[k].v) delete pfHist.days[k];
  pfHist.days[date] = { v: 2, updatedAt: new Date().toISOString(), stores };
  const keep = Object.keys(pfHist.days).sort().slice(-60);
  pfHist.days = Object.fromEntries(keep.map(k => [k, pfHist.days[k]]));
  try { fs.writeFileSync(PF_HIST + ".tmp", JSON.stringify(pfHist)); fs.renameSync(PF_HIST + ".tmp", PF_HIST); } catch (e) { log("Couldn't save pull-forward history: " + e.message); }
}
setInterval(() => {
  try { pfSnapshot(); } catch (e) { log("Pull-forward snapshot failed: " + e.message); }
  if (!pfDirty) return; pfDirty = false;
  try { fs.writeFileSync(PF_FILE + ".tmp", JSON.stringify(pfData)); fs.renameSync(PF_FILE + ".tmp", PF_FILE); } catch (e) { log("Couldn't save pull-forward counts: " + e.message); }
}, 60000);
cfg.stores.forEach(s => { live[s.code] = { status: "starting" }; });

function storeTokens(s) {
  if (s.token) return [s.token];
  return ALL_TOKENS;
}
function storeUrl(s, token) {
  if (s.url) return s.url; // lets you override per store
  const base = cfg.dashboardUrl || "https://drivethru-remote.berry-ai.com/";
  return `${base}?branch_alias=${encodeURIComponent(s.code)}&crop=${encodeURIComponent(cfg.crop || "bec_group")}&berry_board_token=${encodeURIComponent(token || cfg.token)}`;
}

// ---------- history log (one line per store per reading) ----------
const HIST = path.join(DATA_DIR, "history.csv");
if (!fs.existsSync(HIST)) fs.writeFileSync(HIST, "time,code,store,daypart,today_avg_sec,daypart_avg_sec,cars_today,window_avg_sec,menu_avg_sec,queue,drive_offs\n");
const lastLogged = {};
function logHistory(s, r) {
  const key = [r.todayAvg, r.daypartAvg, r.todayCars, r.queue].join("|");
  if (lastLogged[s.code] === key) return; // only log changes
  lastLogged[s.code] = key;
  const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  fs.appendFile(HIST, [new Date().toISOString(), s.code, q(s.name), q(r.daypart), r.todayAvg ?? "", r.daypartAvg ?? "", r.todayCars ?? "", r.windowAvg ?? "", r.menuAvg ?? "", r.queue ?? "", r.driveOffs ?? ""].join(",") + "\n", () => {});
}

// ---------- browser ----------
async function launchBrowser() {
  let pw;
  try { pw = require("playwright-core"); }
  catch { throw new Error("Missing parts. Close this window and double-click START.bat again so it can finish installing."); }
  const args = ["--disable-dev-shm-usage", "--disable-gpu", "--mute-audio"];
  const watch = b => { b.on("disconnected", () => { log("The hidden browser stopped unexpectedly. Restarting the feeder..."); process.exit(1); }); return b; };
  if (cfg.browserPath) {
    const b = watch(await pw.chromium.launch({ executablePath: cfg.browserPath, headless: !cfg.showBrowser, args }));
    log(`Using browser at ${cfg.browserPath}`);
    return b;
  }
  const tries = cfg.browser ? [cfg.browser] : ["msedge", "chrome"];
  for (const channel of tries) {
    try {
      const b = watch(await pw.chromium.launch({ channel, headless: !cfg.showBrowser, args }));
      log(`Using ${channel === "msedge" ? "Microsoft Edge" : "Google Chrome"} in the background.`);
      return b;
    } catch (e) { /* try the next one */ }
  }
  try {
    const b = watch(await pw.chromium.launch({ headless: !cfg.showBrowser, args }));
    log("Using the built-in Chromium browser.");
    return b;
  } catch (e) { /* fall through */ }
  throw new Error("Couldn't start Microsoft Edge, Google Chrome or Chromium. Make sure one of them is installed.");
}

async function runStore(browser, s) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 840 } });
  // We only read the numbers, so skip the camera snapshots, video and fonts (saves most of the memory).
  await ctx.route("**/*", route => {
    const req = route.request(), t = req.resourceType();
    if (t === "image" || t === "media" || t === "font" || /sentry\.io|\/streamings\//.test(req.url())) return route.abort();
    return route.continue();
  });
  const page = await ctx.newPage();
  page.on("response", async resp => { // Berry's live car feed, used to count pull-forwards
    if (!/\/drive_thru\/now/.test(resp.url())) return;
    try { const j = await resp.json(); trackPullForward(s.code, j && j.results); } catch {}
  });
  page.on("crash", () => { log(`${s.name}: dashboard tab crashed, reopening`); loadedAt = 0; });
  let loadedAt = 0, lastGood = 0, stuck = 0;
  const tokens = storeTokens(s);
  let ti = 0; // which Berry key this store is using; switches automatically if one doesn't work
  const open = async () => {
    live[s.code].status = live[s.code].updatedAt ? "stale" : "loading";
    try { await page.goto(storeUrl(s, tokens[ti]), { waitUntil: "domcontentloaded", timeout: 45000 }); }
    catch (e) { log(`${s.name}: couldn't open dashboard (${e.message.split("\n")[0]})`); }
    loadedAt = Date.now();
  };
  await open();
  const reloadEveryMs = (cfg.reloadMinutes || 30) * 60000;
  for (;;) {
    let r = null;
    try { r = await page.evaluate(READER); }
    catch (e) {
      r = null;
      if (/closed|crash/i.test(String(e && e.message))) { log(`${s.name}: tab closed (${String(e.message).split("\n")[0]}), restarting feeder`); process.exit(1); }
    }
    const now = Date.now();
    // Berry's dashboard blanks its totals for a moment about every 15 minutes while it refreshes.
    // Ignore a blank read (no cars) for up to 10 minutes after a good one the same day, so stores don't drop off the board.
    const pv = live[s.code];
    if (r && r.ready && !(r.todayCars > 0) && pv && pv.todayCars > 0 && pv.updatedAt && now - Date.parse(pv.updatedAt) < 10 * 60000 && new Date(pv.updatedAt).toDateString() === new Date().toDateString()) {
      lastGood = now; stuck = 0;
    } else if (r && r.ready) {
      if (!lastGood && tokens.length > 1) log(`${s.name}: connected using Berry key #${ti + 1}`);
      lastGood = now; stuck = 0;
      live[s.code] = { ...r, status: "ok", updatedAt: new Date().toISOString() };
      logHistory(s, r);
    } else {
      const prev = live[s.code];
      live[s.code] = { ...prev, status: prev && prev.updatedAt ? "stale" : "loading" };
      // Berry's page sometimes sticks on "Active Loading"; a reload fixes it.
      if (now - loadedAt > 25000) {
        stuck++;
        // After two tries with one key, try the next key (the store may belong to another Berry account).
        if (stuck % 2 === 0 && tokens.length > 1) ti = (ti + 1) % tokens.length;
        if (stuck <= 6 || stuck % 10 === 0) log(`${s.name}: dashboard not loading (store closed or wrong key?), retrying`);
        await open();
      }
    }
    if (now - loadedAt > reloadEveryMs && lastGood) { await open(); }
    await new Promise(res => setTimeout(res, cfg.pollSeconds * 1000));
  }
}

// ---------- content (playlist) storage ----------
const crypto = require("crypto");
const MEDIA_DIR = path.join(DATA_DIR, "media");
const CONTENT_PATH = path.join(DATA_DIR, "content.json");
fs.mkdirSync(MEDIA_DIR, { recursive: true });
let content = { items: [] };
try { content = JSON.parse(fs.readFileSync(CONTENT_PATH, "utf8")); } catch {
  content = { items: [
    { id: "leaderboard", type: "leaderboard", name: "Drive-Thru Leaderboard", duration: 20, active: true, stores: "all", order: 1, createdAt: new Date().toISOString() },
    { id: newId(), type: "announcement", name: "Welcome", title: "Let's Get Fast!", body: "Every car counts. Check the leaderboard to see where your store ranks today.", color: "red", duration: 10, active: true, stores: "all", order: 2, createdAt: new Date().toISOString() }
  ] };
  saveContent();
}
function newId() { return crypto.randomBytes(6).toString("hex"); }
function saveContent() {
  const tmp = CONTENT_PATH + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(content, null, 1));
  fs.renameSync(tmp, CONTENT_PATH);
}
function saveConfig() {
  const onDisk = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  onDisk.goalSeconds = cfg.goalSeconds;
  if (cfg.adminPassword) onDisk.adminPassword = cfg.adminPassword;
  if (cfg.groupmeSecret) onDisk.groupmeSecret = cfg.groupmeSecret;
  if (cfg.pfCheckSecret) onDisk.pfCheckSecret = cfg.pfCheckSecret;
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(onDisk, null, 2));
}
if (!cfg.adminPassword) { cfg.adminPassword = "zax-" + crypto.randomBytes(3).toString("hex"); saveConfig(); }
if (!cfg.groupmeSecret) { cfg.groupmeSecret = crypto.randomBytes(12).toString("hex"); saveConfig(); }
if (!cfg.pfCheckSecret) { cfg.pfCheckSecret = crypto.randomBytes(12).toString("hex"); saveConfig(); }

const ITEM_FIELDS = ["type", "name", "title", "body", "color", "duration", "active", "stores", "file", "mime", "url", "zoom"];
function cleanItem(src, base = {}) {
  const it = { ...base };
  for (const k of ITEM_FIELDS) if (k in src) it[k] = src[k];
  it.duration = Math.max(3, Math.min(600, +it.duration || 10));
  it.active = it.active !== false;
  if (it.stores !== "all" && !Array.isArray(it.stores)) it.stores = "all";
  ["name", "title", "body"].forEach(k => { if (it[k] != null) it[k] = String(it[k]).slice(0, 400); });
  if (it.zoom != null) it.zoom = Math.max(25, Math.min(100, Math.round(+it.zoom) || 67));
  if (it.url != null) { it.url = String(it.url).trim().slice(0, 1000); if (!/^https?:\/\//i.test(it.url)) it.url = ""; }
  return it;
}

// ---------- Google reviews ----------
const reviews = require("./reviews")({ DATA_DIR, cfg, log });

// ---------- SC Celebration Cup data (downloaded each morning from the OneDrive share link) ----------
const celebrations = require("./celebrations")({ DATA_DIR, log });

// ---------- GroupMe team chat ticker (listen-only bot posts each message to a secret URL) ----------
const teamChat = require("./groupme")({ DATA_DIR, log });
function sameSecret(given) {
  const a = Buffer.from(String(given || "")), b = Buffer.from(String(cfg.groupmeSecret));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------- web server ----------
function payload() {
  return {
    generatedAt: new Date().toISOString(),
    goalSeconds: cfg.goalSeconds,
    title: cfg.boardTitle || "Drive-Thru Showdown",
    tokenExpires: expires ? expires.toISOString() : null,
    stores: cfg.stores.map(s => ({ code: s.code, name: s.name, num: s.num || "", ...live[s.code] }))
  };
}
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".webm": "video/webm" };
const EXT_FOR = { "image/png": ".png", "image/jpeg": ".jpg", "image/gif": ".gif", "image/webp": ".webp", "video/mp4": ".mp4", "video/webm": ".webm" };
const MAX_UPLOAD = (cfg.maxUploadMB || 300) * 1024 * 1024;

function sendJson(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    req.on("data", c => { n += c.length; if (n > limit) { reject(Object.assign(new Error("too_large"), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}
function isAdmin(req) {
  const given = String(req.headers["x-admin-password"] || "");
  const a = Buffer.from(given), b = Buffer.from(String(cfg.adminPassword));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function serveFile(req, res, file) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end("Not found"); }
    const type = TYPES[path.extname(file).toLowerCase()] || "application/octet-stream";
    const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || "");
    if (range) { // videos need this to play smoothly
      const startB = range[1] ? +range[1] : 0, endB = range[2] ? +range[2] : st.size - 1;
      if (startB >= st.size) { res.writeHead(416, { "Content-Range": `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${startB}-${endB}/${st.size}`, "Accept-Ranges": "bytes", "Content-Length": endB - startB + 1 });
      return fs.createReadStream(file, { start: startB, end: endB }).pipe(res);
    }
    res.writeHead(200, { "Content-Type": type, "Content-Length": st.size, "Accept-Ranges": "bytes", "Cache-Control": file.startsWith(MEDIA_DIR) ? "public, max-age=86400" : "no-cache" });
    fs.createReadStream(file).pipe(res);
  });
}

async function api(req, res, url) {
  const p = url.pathname, m = req.method;
  if (p === "/api/live") { res.setHeader("Access-Control-Allow-Origin", "*"); return sendJson(res, 200, payload()); }
  if (p === "/api/content" && m === "GET") {
    return sendJson(res, 200, { items: [...content.items].sort((a, b) => a.order - b.order), stores: cfg.stores.map(s => ({ code: s.code, name: s.name, num: s.num || "" })), goalSeconds: cfg.goalSeconds });
  }
  if (p === "/api/reviews" && m === "GET") return sendJson(res, 200, reviews.publicView(url.searchParams.get("store")));
  if (p === "/api/celebrations" && m === "GET") return sendJson(res, 200, celebrations.apiView());
  const pfc = /^\/api\/pf-check\/([a-f0-9]+)$/.exec(p);
  if (pfc && m === "GET") { // read-only pull-forward counts for the nightly check against Berry's report
    const a = Buffer.from(pfc[1]), b = Buffer.from(String(cfg.pfCheckSecret));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return sendJson(res, 404, { error: "Not found" });
    pfSnapshot();
    const days = Object.fromEntries(Object.entries(pfHist.days).slice(-7).map(([d, x]) => [d, { updatedAt: x.updatedAt, stores: Object.fromEntries(Object.entries(x.stores).map(([c, v]) => [c, { name: v.name, num: v.num, berryCars: v.todayCars, pulled: v.pulled, flagged: v.flagged, minWait: v.minWait, byWait: v.byWait, since: v.since }])) }]));
    return sendJson(res, 200, { today: etDay(), limits: { pullForward: 10, flagged: 2 }, days });
  }
  if (p === "/api/chat" && m === "GET") return sendJson(res, 200, teamChat.publicView(url.searchParams.get("n")));
  const gm = /^\/api\/groupme\/([a-f0-9]+)$/.exec(p);
  if (gm && m === "POST") { // GroupMe bot callback
    if (!sameSecret(gm[1])) return sendJson(res, 404, { error: "Not found" });
    let body = {}; try { body = JSON.parse((await readBody(req, 1e5)).toString() || "{}"); } catch {}
    teamChat.receive(body);
    return sendJson(res, 200, { ok: true });
  }
  if (p === "/api/info" && m === "GET") {
    return sendJson(res, 200, { port: cfg.port, lan: cfg.publicUrl ? [] : lanAddresses(), publicUrl: cfg.publicUrl || null, tokenExpires: expires ? expires.toISOString() : null });
  }
  // everything below changes things, so it needs the dashboard password
  if (!isAdmin(req)) return sendJson(res, 401, { error: "Wrong or missing dashboard password." });
  if (p === "/api/login") return sendJson(res, 200, { ok: true });
  if (p === "/api/reviews/admin" && m === "GET") return sendJson(res, 200, reviews.adminView());
  if (p.startsWith("/api/reviews/") && m === "POST") {
    const body = JSON.parse((await readBody(req, 1e5)).toString() || "{}");
    try { const out = await reviews.adminAction(p, body); if (out) return sendJson(res, 200, out); }
    catch (e) { return sendJson(res, 400, { error: e.message }); }
  }
  if (p === "/api/celebrations" && m === "POST") { // upload a celebrations.json by hand
    const body = JSON.parse((await readBody(req, 3e6)).toString() || "{}");
    try { const count = celebrations.upload(body); return sendJson(res, 200, { ok: true, count, ...celebrations.adminView() }); }
    catch (e) { return sendJson(res, 400, { error: e.message }); }
  }
  if (p === "/api/pullforward" && m === "GET") { pfSnapshot(); return sendJson(res, 200, { limits: { pullForward: 10, flagged: 2 }, today: etDay(), days: pfHist.days, checkPath: "/api/pf-check/" + cfg.pfCheckSecret }); }
  if (p === "/api/chat/admin" && m === "GET") return sendJson(res, 200, { ...teamChat.adminView(), callbackPath: "/api/groupme/" + cfg.groupmeSecret });
  if (p === "/api/chat/hide" && m === "POST") {
    const body = JSON.parse((await readBody(req, 1e4)).toString() || "{}");
    return sendJson(res, 200, teamChat.setHidden(String(body.id || ""), body.hidden !== false));
  }
  if (p === "/api/chat/clear" && m === "POST") return sendJson(res, 200, teamChat.clear());
  if (p === "/api/chat/act" && m === "POST") {
    const body = JSON.parse((await readBody(req, 1e4)).toString() || "{}");
    return sendJson(res, 200, teamChat.act(String(body.id || ""), String(body.action || "")));
  }
  if (p === "/api/chat/settings" && m === "POST") {
    const body = JSON.parse((await readBody(req, 1e4)).toString() || "{}");
    return sendJson(res, 200, teamChat.setSettings(body));
  }
  if (p === "/api/celebrations/admin" && m === "GET") return sendJson(res, 200, celebrations.adminView());
  if (p === "/api/celebrations/source" && m === "POST") {
    const body = JSON.parse((await readBody(req, 1e5)).toString() || "{}");
    try { await celebrations.setUrl(body.url); return sendJson(res, 200, celebrations.adminView()); }
    catch (e) { return sendJson(res, 400, { error: e.message }); }
  }
  if (p === "/api/celebrations/check" && m === "POST") { await celebrations.check(); return sendJson(res, 200, celebrations.adminView()); }
  if (p === "/api/upload" && m === "PUT") {
    const mime = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
    const ext = EXT_FOR[mime];
    if (!ext) return sendJson(res, 415, { error: "Use a JPG, PNG, WEBP, GIF, MP4 or WEBM file." });
    let buf; try { buf = await readBody(req, MAX_UPLOAD); } catch (e) { return sendJson(res, 413, { error: `That file is over ${cfg.maxUploadMB || 300} MB.` }); }
    if (!buf.length) return sendJson(res, 400, { error: "The file is empty." });
    const file = newId() + ext;
    fs.writeFileSync(path.join(MEDIA_DIR, file), buf);
    return sendJson(res, 200, { file, mime, url: "/media/" + file });
  }
  if (p === "/api/content" && m === "POST") {
    const body = JSON.parse((await readBody(req, 1e6)).toString() || "{}");
    const it = cleanItem(body, { id: newId(), createdAt: new Date().toISOString(), order: Math.max(0, ...content.items.map(i => i.order || 0)) + 1 });
    if (!["image", "video", "announcement", "webpage", "reviews"].includes(it.type)) return sendJson(res, 400, { error: "Unknown item type." });
    if (it.type === "webpage" && !it.url) return sendJson(res, 400, { error: "Enter a web address that starts with https://" });
    content.items.push(it); saveContent();
    log(`Dashboard: added "${it.name}"`);
    return sendJson(res, 200, it);
  }
  const one = /^\/api\/content\/([a-z0-9]+)$/.exec(p);
  if (one) {
    const idx = content.items.findIndex(i => i.id === one[1]);
    if (idx < 0) return sendJson(res, 404, { error: "That item no longer exists." });
    if (m === "PATCH") {
      const body = JSON.parse((await readBody(req, 1e6)).toString() || "{}");
      delete body.type; delete body.file;
      content.items[idx] = cleanItem(body, content.items[idx]); saveContent();
      return sendJson(res, 200, content.items[idx]);
    }
    if (m === "DELETE") {
      const [gone] = content.items.splice(idx, 1);
      if (gone.type === "leaderboard") { content.items.splice(idx, 0, gone); return sendJson(res, 400, { error: "The leaderboard can be paused but not removed." }); }
      if (gone.file && !content.items.some(i => i.file === gone.file)) fs.unlink(path.join(MEDIA_DIR, path.basename(gone.file)), () => {});
      saveContent(); log(`Dashboard: removed "${gone.name}"`);
      return sendJson(res, 200, { ok: true });
    }
  }
  if (p === "/api/order" && m === "POST") {
    const { ids } = JSON.parse((await readBody(req, 1e6)).toString() || "{}");
    if (Array.isArray(ids)) { ids.forEach((id, i) => { const it = content.items.find(x => x.id === id); if (it) it.order = i + 1; }); saveContent(); }
    return sendJson(res, 200, { ok: true });
  }
  if (p === "/api/settings" && m === "POST") {
    const body = JSON.parse((await readBody(req, 1e5)).toString() || "{}");
    if (body.goalSeconds) cfg.goalSeconds = Math.max(60, Math.min(900, +body.goalSeconds));
    saveConfig(); log(`Dashboard: goal set to ${fmt(cfg.goalSeconds)}`);
    return sendJson(res, 200, { goalSeconds: cfg.goalSeconds });
  }
  return sendJson(res, 404, { error: "Not found" });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  try {
    if (url.pathname.startsWith("/api/")) return await api(req, res, url);
    if (url.pathname === "/celebrations.json") return sendJson(res, 200, celebrations.file());
    if (url.pathname.startsWith("/media/")) return serveFile(req, res, path.join(MEDIA_DIR, path.basename(decodeURIComponent(url.pathname))));
    const routes = { "/": "/board.html", "/board": "/board.html", "/admin": "/admin.html", "/tv": "/tv.html" };
    const p = routes[url.pathname] || url.pathname;
    const file = path.normalize(path.join(PUBLIC_DIR, p));
    if (!file.startsWith(PUBLIC_DIR)) { res.writeHead(403); return res.end(); }
    serveFile(req, res, file);
  } catch (e) {
    log("Server error: " + e.message);
    if (!res.headersSent) sendJson(res, 500, { error: "Something went wrong: " + e.message });
  }
});

function lanAddresses() {
  return Object.values(os.networkInterfaces()).flat().filter(a => a && a.family === "IPv4" && !a.internal).map(a => a.address);
}

// ---------- console summary ----------
const fmt = s => s == null ? " -- " : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
function printSummary() {
  const rows = cfg.stores.map(s => ({ s, r: live[s.code] })).sort((a, b) => (a.r.todayAvg ?? 9e9) - (b.r.todayAvg ?? 9e9));
  console.log(`\n${new Date().toLocaleTimeString()}  Today avg  Daypart  Cars  Status`);
  rows.forEach(({ s, r }, i) => console.log(`  ${i + 1}. ${s.name.padEnd(22).slice(0, 22)} ${fmt(r.todayAvg).padStart(5)}    ${fmt(r.daypartAvg).padStart(5)}  ${String(r.todayCars ?? "--").padStart(4)}  ${r.status}`));
}

(async () => {
  console.log("\n  STORE SCREENS LIVE FEEDER\n  -------------------------");
  if (expires) {
    expiries.forEach((d, i) => { const dd = Math.round((d - Date.now()) / 86400000); console.log(`  Berry key ${i + 1} expires ${d.toLocaleDateString()} (${dd} days).${dd < 7 ? "  ASK BERRY FOR A NEW ONE SOON." : ""}`); });
  }
  server.listen(cfg.port, cfg.host || undefined, () => {
    if (cfg.publicUrl) console.log(`\n  Dashboard: ${cfg.publicUrl}/admin   TV: ${cfg.publicUrl}/tv?store=CODE`);
    console.log(`\n  Content dashboard:   http://localhost:${cfg.port}/admin    (password: ${cfg.adminPassword})`);
    console.log(`  Leaderboard only:    http://localhost:${cfg.port}`);
    console.log(`  Store TV player:     http://localhost:${cfg.port}/tv?store=ZBBG10   (store code)`);
    lanAddresses().forEach(ip => console.log(`  From a TV on the same Wi-Fi, use http://${ip}:${cfg.port} in place of http://localhost:${cfg.port}`));
    console.log(`\n  Keep this window open. Close it to stop.\n`);
  });
  server.on("error", e => { console.error(e.code === "EADDRINUSE" ? `Port ${cfg.port} is busy. Is the feeder already running in another window?` : e.message); process.exit(1); });

  const browser = await launchBrowser();
  cfg.stores.forEach((s, i) => setTimeout(() => runStore(browser, s).catch(e => log(`${s.name}: ${e.message}`)), i * 3000));
  setInterval(printSummary, 60000);
  setTimeout(printSummary, 30000);
})().catch(e => { console.error("\n  PROBLEM: " + e.message + "\n"); process.exit(1); });
