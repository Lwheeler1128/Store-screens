// Drive-Thru Speed Contest, PERIOD 12 (Nov 23 – Dec 27, 2026 · report weeks 48–52)
// Add the next week's object to WEEKS when the SOS reports come in. /contest and the TV slide read this one file.
// Qualifying: credited dayparts (Lunch, Afternoon, Dinner, Late; Open and Late Night don't count) — at least 8 every week,
// or 6 in a holiday week with a closed day (set "min" on that week).
window.CONTEST = {
  title: "Drive-Thru Speed Contest",
  period: "Period 12",
  range: "Nov 23 – Dec 27",
  totalWeeks: 5,
  minDays: 8,
  unit: "dayparts",
  // Last period's winner gets a GOAT badge
  lastWinner: { name: "Caylee Thomas", board: "Thomas C.", store: "University #35401", time: "4:12", period: "P11" },
  WEEKS: [
    { label: "Week 1", dates: "Nov 23 – Nov 29", min: 6, note: "Thanksgiving week (closed Thu 11/26): 6-daypart minimum",
      stores: [
        ["Moncks Corner #25901", 323, 2020],
        ["Dorchester #35403", 394, 1623],
        ["Shelby Ray #35402", 265, 1237],
        ["Tanger #55801", 320, 1108],
        ["University #35401", 266, 1498]],
      // [name, store, credited dayparts (Lunch–Late), cars (credited dayparts ex-Late Night), weekly Col O seconds from the scorecard]
      managers: [
        ["Nolan J.", "Moncks Corner", 6, 582, 254], ["Martin D.", "Moncks Corner", 12, 1162, 262],
        ["Chisom T.", "Moncks Corner", 11, 966, 304], ["Galloway C.", "Moncks Corner", 14, 1357, 314],
        ["Dunn C.", "Moncks Corner", 10, 990, 329], ["Schmidt C.", "Moncks Corner", 4, 261, 335],
        ["Cooper D.", "Moncks Corner", 12, 909, 370],
        ["Thomas C.", "University", 6, 344, 214], ["Wall M.", "University", 10, 570, 250],
        ["Lashway Z.", "University", 10, 637, 270], ["Wright Q.", "University", 4, 292, 294],
        ["Alvarez J.", "University", 6, 518, 295],
        ["Cobin A.", "Dorchester", 8, 528, 305], ["Long R.", "Dorchester", 7, 476, 332],
        ["Hulsey L.", "Dorchester", 10, 739, 394], ["Simmons A.", "Dorchester", 8, 475, 491],
        ["Hogan A.", "Tanger", 7, 291, 269], ["Witko A.", "Tanger", 13, 552, 302],
        ["Hopper R.", "Tanger", 11, 608, 346], ["Parker M.", "Tanger", 13, 619, 349],
        // Smith J. (Dorchester manager) helped out at Shelby this week; time and cars are from Shelby's scorecard
        ["Greene D.", "Shelby Ray", 12, 630, 256], ["Smith J.", "Dorchester", 17, 920, 273],
        ["Hamilton D.", "Shelby Ray", 10, 429, 294]],
      // [Pre-Menu Queue, Menu Time, Lane Queue, Window Time] seconds
      comp: {"Nolan J.": [43, 59, 152, 81], "Martin D.": [48, 57, 149, 79], "Chisom T.": [41, 60, 121, 79], "Galloway C.": [47, 57, 144, 79], "Dunn C.": [40, 55, 135, 78], "Schmidt C.": [41, 63, 132, 95], "Cooper D.": [48, 60, 153, 89],
             "Thomas C.": [14, 54, 56, 79], "Wall M.": [25, 60, 68, 83], "Lashway Z.": [30, 63, 77, 86], "Wright Q.": [45, 69, 70, 89], "Alvarez J.": [50, 67, 81, 83],
             "Cobin A.": [52, 66, 95, 95], "Long R.": [43, 63, 90, 91], "Hulsey L.": [71, 74, 107, 102], "Simmons A.": [81, 71, 151, 112],
             "Hogan A.": [20, 66, 53, 103], "Witko A.": [20, 70, 80, 115], "Hopper R.": [40, 69, 103, 114], "Parker M.": [27, 67, 102, 121],
             "Greene D.": [27, 57, 73, 81], "Smith J.": [29, 59, 78, 85], "Hamilton D.": [30, 61, 83, 94]}
    },
    { label: "Week 2", dates: "Nov 30 – Dec 6",
      stores: [
        ["Moncks Corner #25901", 389, 2463],
        ["Dorchester #35403", 383, 2124],
        ["Shelby Ray #35402", 376, 1671],
        ["Tanger #55801", 291, 1540],
        ["University #35401", 296, 1931]],
      managers: [
        ["Dunn C.", "Moncks Corner", 10, 1014, 362], ["Nolan J.", "Moncks Corner", 8, 734, 366],
        ["Chisom T.", "Moncks Corner", 11, 1060, 381], ["Galloway C.", "Moncks Corner", 14, 1309, 390],
        ["Schmidt C.", "Moncks Corner", 11, 834, 403], ["Martin D.", "Moncks Corner", 9, 924, 421],
        ["Cooper D.", "Moncks Corner", 12, 895, 438],
        ["Wall M.", "University", 11, 701, 274], ["Lashway Z.", "University", 13, 923, 296],
        ["Thomas C.", "University", 10, 663, 298], ["Alvarez J.", "University", 8, 658, 323],
        ["Wright Q.", "University", 5, 417, 363],
        ["Cobin A.", "Dorchester", 9, 710, 381], ["Hulsey L.", "Dorchester", 11, 906, 386],
        ["Long R.", "Dorchester", 10, 746, 392], ["Simmons A.", "Dorchester", 11, 722, 414],
        ["Witko A.", "Tanger", 14, 749, 249], ["Hogan A.", "Tanger", 12, 686, 309],
        ["Hopper R.", "Tanger", 12, 710, 324], ["Parker M.", "Tanger", 14, 703, 328],
        // Smith J. (Dorchester) worked mostly at Dorchester this week plus 2 dayparts at Shelby; both stores combined
        ["Singleton E.", "Shelby Ray", 13, 865, 317], ["Hamilton D.", "Shelby Ray", 14, 821, 399],
        ["Greene D.", "Shelby Ray", 11, 542, 468], ["Smith J.", "Dorchester", 15, 1125, 347]],
      comp: {"Dunn C.": [54, 60, 163, 86], "Nolan J.": [66, 64, 154, 83], "Chisom T.": [61, 63, 171, 86], "Galloway C.": [73, 63, 188, 85], "Schmidt C.": [60, 67, 184, 94], "Martin D.": [57, 61, 155, 81], "Cooper D.": [73, 66, 206, 95], "Wall M.": [39, 60, 78, 84], "Lashway Z.": [46, 64, 90, 86], "Thomas C.": [49, 64, 84, 89], "Alvarez J.": [67, 67, 92, 87], "Wright Q.": [69, 71, 122, 93], "Cobin A.": [75, 70, 127, 97], "Hulsey L.": [75, 71, 122, 99], "Long R.": [83, 68, 115, 98], "Simmons A.": [77, 67, 142, 107], "Witko A.": [21, 60, 72, 93], "Hogan A.": [46, 66, 84, 97], "Hopper R.": [38, 69, 90, 101], "Parker M.": [38, 69, 80, 112], "Singleton E.": [48, 70, 117, 95], "Hamilton D.": [54, 71, 143, 106], "Greene D.": [67, 75, 165, 114], "Smith J.": [61, 63, 110, 93]}
    }
  ],
  // Off the board entirely: Wesner K. (DM), Blake B. (gone from #35403)
  EXCLUDE: ["Wesner K.", "Blake B."],
  LEFT: [],
  // Weeks a manager is excused from (vacation), by week index (0 = Week 1). Excused weeks don't count as missed.
  EXCUSED: { "Singleton E.": [0] },
  // GMs are ranked but can't win the prize. Singleton E. (Shelby GM) was on vacation in Week 1 (excused) and back in Week 2.
  GMS: ["Lashway Z.", "Singleton E.", "Galloway C.", "Witko A."],
  STORE_LABEL: {}
};

window.CONTEST.fmt = s => { s = Math.round(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
window.CONTEST.isGM = n => (window.CONTEST.GMS || []).includes(n);
window.CONTEST.isGoat = n => window.CONTEST.lastWinner && window.CONTEST.lastWinner.board === n;
window.CONTEST.combine = function (weekIdx) {
  const C = window.CONTEST, all = weekIdx === "all", ws = all ? C.WEEKS : [C.WEEKS[weekIdx]];
  const left = new Set(C.LEFT || []), excl = new Set(C.EXCLUDE || []), labels = C.STORE_LABEL || {};
  const m = new Map(), s = new Map();
  ws.forEach(w => {
    const wi = C.WEEKS.indexOf(w), need = w.min || C.minDays;
    w.managers.forEach(([n, st, d, c, t, dbl]) => {
      if (excl.has(n) || (all && left.has(n))) return;
      const eff = d + (dbl || 0);
      const r = m.get(n) || { name: n, store: st, cars: 0, secs: 0, weeks: 0, minDays: 99, short: false, days: 0, dayList: [], times: [], doubles: 0 };
      r.cars += c; r.secs += c * t; r.weeks++; r.days += d; r.minDays = Math.min(r.minDays, eff); r.store = st;
      if (eff < need) r.short = true;
      r.dayList.push(dbl ? d + "+" + dbl : d); r.times[wi] = t; r.doubles += dbl || 0;
      const cp = (w.comp || {})[n];
      if (cp) { r.comp = r.comp || [0, 0, 0, 0]; r.compCars = (r.compCars || 0) + c; cp.forEach((v, i) => r.comp[i] += v * c); }
      m.set(n, r);
    });
    w.stores.forEach(([n, t, c]) => { const r = s.get(n) || { name: n, cars: 0, secs: 0, times: [] }; r.cars += c; r.secs += c * t; r.times[wi] = t; s.set(n, r); });
  });
  const need = ws.length, unit = C.unit || "days", EX = C.EXCUSED || {};
  const excused = n => ws.filter(w => (EX[n] || []).includes(C.WEEKS.indexOf(w))).length;
  const mgrs = [...m.values()].map(r => ({ ...r, time: r.secs / r.cars,
      store: all && labels[r.name] ? labels[r.name] : r.store,
      why: r.weeks + excused(r.name) < need ? "missed a week" : `short of the ${unit} minimum in a week`,
      ok: r.weeks + excused(r.name) >= need && !r.short, parts: r.comp ? r.comp.map(v => v / r.compCars) : null }))
    .sort((a, b) => (b.ok - a.ok) || (a.time - b.time));
  const stores = [...s.values()].map(r => ({ ...r, time: r.secs / r.cars, ok: true })).sort((a, b) => a.time - b.time);
  return { mgrs, stores, nWeeks: ws.length };
};
// Places gained since last week's standings, among managers ranked now. "new" = ranked now but not last week.
window.CONTEST.moves = function (rankedNow) {
  const C = window.CONTEST, out = {};
  if (C.WEEKS.length < 2) return out;
  const all = C.WEEKS; let prev = {};
  C.WEEKS = all.slice(0, -1);
  try { C.combine("all").mgrs.filter(r => r.ok).forEach((r, i) => prev[r.name] = i + 1); } finally { C.WEEKS = all; }
  const now = new Set(rankedNow.map(r => r.name)); const prevRanked = Object.keys(prev).filter(n => now.has(n)).sort((a, b) => prev[a] - prev[b]);
  const p2 = {}; prevRanked.forEach((n, i) => p2[n] = i + 1);
  rankedNow.forEach((r, i) => { out[r.name] = p2[r.name] ? p2[r.name] - (i + 1) : "new"; });
  return out;
};
