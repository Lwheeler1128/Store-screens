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
    },
    { label: "Week 3", dates: "Dec 7 – Dec 13",
      stores: [
        ["Moncks Corner #25901", 321, 2358],
        ["Dorchester #35403", 414, 2050],
        ["Shelby Ray #35402", 337, 1681],
        ["Tanger #55801", 277, 1501],
        ["University #35401", 317, 1932]],
      managers: [
        ["Chisom T.", "Moncks Corner", 11, 941, 258], ["Schmidt C.", "Moncks Corner", 10, 815, 301],
        ["Galloway C.", "Moncks Corner", 12, 1113, 315], ["Nolan J.", "Moncks Corner", 8, 637, 322],
        ["Dunn C.", "Moncks Corner", 8, 768, 331], ["Cooper D.", "Moncks Corner", 11, 777, 343],
        ["Martin D.", "Moncks Corner", 7, 608, 362],
        ["Wright Q.", "University", 5, 437, 274], ["Thomas C.", "University", 11, 716, 279],
        ["Lashway Z.", "University", 13, 969, 311], ["Alvarez J.", "University", 11, 862, 340],
        ["Wall M.", "University", 12, 722, 359],
        // Smith J. (Dorchester) was on vacation this week (excused): her 4 dayparts are left out
        ["Hulsey L.", "Dorchester", 10, 830, 372], ["Simmons A.", "Dorchester", 9, 586, 397],
        ["Long R.", "Dorchester", 13, 919, 434], ["Cobin A.", "Dorchester", 10, 760, 446],
        ["Hopper R.", "Tanger", 12, 683, 266], ["Witko A.", "Tanger", 15, 758, 274],
        ["Hogan A.", "Tanger", 12, 690, 285], ["Parker M.", "Tanger", 13, 636, 291],
        ["Singleton E.", "Shelby Ray", 14, 935, 346], ["Hamilton D.", "Shelby Ray", 14, 857, 368],
        ["Greene D.", "Shelby Ray", 12, 605, 368]],
      comp: {"Chisom T.": [35, 57, 88, 76], "Schmidt C.": [41, 59, 100, 83], "Galloway C.": [47, 56, 123, 82], "Nolan J.": [54, 60, 151, 88], "Dunn C.": [48, 58, 143, 84], "Cooper D.": [50, 59, 153, 91], "Martin D.": [54, 59, 190, 91], "Wright Q.": [42, 54, 77, 81], "Thomas C.": [34, 59, 83, 84], "Lashway Z.": [64, 63, 88, 81], "Alvarez J.": [69, 65, 104, 85], "Wall M.": [62, 66, 120, 101], "Hulsey L.": [70, 71, 110, 95], "Simmons A.": [77, 68, 127, 102], "Long R.": [91, 70, 143, 107], "Cobin A.": [99, 79, 136, 103], "Hopper R.": [22, 61, 86, 100], "Witko A.": [22, 60, 76, 101], "Hogan A.": [28, 63, 83, 98], "Parker M.": [26, 61, 81, 105], "Singleton E.": [43, 61, 129, 93], "Hamilton D.": [41, 66, 135, 102], "Greene D.": [46, 66, 133, 102]}
    },
    { label: "Week 4", dates: "Dec 14 – Dec 20",
  stores: [["Moncks Corner #25901", 370, 2472],["Dorchester #35403", 419, 2165],["Shelby Ray #35402", 379, 1622],["Tanger #55801", 287, 1528],["University #35401", 279, 1891]],
  // Long R. (3 dayparts, attendance gap) and Wall M. (7) were under the 8-daypart minimum this week
  managers: [
    ["Nolan J.","Moncks Corner",8,783,309],["Dunn C.","Moncks Corner",8,824,319],["Galloway C.","Moncks Corner",15,1420,359],["Schmidt C.","Moncks Corner",11,923,365],["Martin D.","Moncks Corner",9,758,375],["Cooper D.","Moncks Corner",10,708,442],["Chisom T.","Moncks Corner",1,114,241],
    ["Wright Q.","University",8,653,279],["Thomas C.","University",9,638,283],["Alvarez J.","University",11,807,286],["Lashway Z.","University",11,726,288],["Wall M.","University",7,466,289],
    ["Smith J.","Dorchester",12,839,377],["Long R.","Dorchester",3,253,381],["Simmons A.","Dorchester",11,728,403],["Cobin A.","Dorchester",12,905,421],["Hulsey L.","Dorchester",10,863,428],
    ["Hopper R.","Tanger",12,676,262],["Parker M.","Tanger",12,657,273],["Hogan A.","Tanger",12,753,300],["Witko A.","Tanger",14,735,304],
    ["Greene D.","Shelby Ray",10,537,365],["Singleton E.","Shelby Ray",13,879,373],["Hamilton D.","Shelby Ray",15,746,417]],
  comp: {"Smith J.":[77,72,132,106],"Long R.":[95,77,132,99],"Simmons A.":[82,76,144,106],"Cobin A.":[82,75,131,104],"Hulsey L.":[95,71,132,100],
    "Hopper R.":[28,60,80,95],"Parker M.":[27,62,76,99],"Hogan A.":[40,61,96,94],"Witko A.":[34,61,88,98],
    "Greene D.":[50,64,116,102],"Singleton E.":[49,63,139,99],"Hamilton D.":[54,68,156,107],
    "Cooper D.":[71,66,204,99],"Martin D.":[58,60,196,91],"Schmidt C.":[52,61,164,92],"Galloway C.":[52,58,164,84],"Nolan J.":[63,60,160,83],"Dunn C.":[47,56,134,80],"Chisom T.":[41,49,84,66],
    "Lashway Z.":[55,65,75,82],"Thomas C.":[45,62,80,82],"Wall M.":[39,61,88,91],"Alvarez J.":[54,65,74,81],"Wright Q.":[70,62,65,75]} },
    { label: "Week 5", dates: "Dec 21 – Dec 27", min: 6, note: "Christmas week (closed Fri 12/25): 6-daypart minimum",
  stores: [["Moncks Corner #25901", 354, 1912],["Dorchester #35403", 417, 1610],["Shelby Ray #35402", 365, 1128],["Tanger #55801", 325, 1127],["University #35401", 349, 1395]],
  // Chisom T., Parker M., Simmons A. (4 dayparts) and Thomas C. (1) were under the 6-daypart minimum; Alvarez J. had no shifts.
  // Thomas C. has no scorecard time this week (under the split-credit floor); her time is her credited dayparts car-weighted. Moncks step times left out (window time logged 0:00).
  managers: [
    ["Chisom T.","Moncks Corner",4,306,252],["Martin D.","Moncks Corner",11,966,323],["Dunn C.","Moncks Corner",10,1056,332],["Galloway C.","Moncks Corner",6,535,333],["Cooper D.","Moncks Corner",7,489,399],["Nolan J.","Moncks Corner",8,809,428],["Schmidt C.","Moncks Corner",11,897,468],
    ["Lashway Z.","University",8,517,264],["Wall M.","University",11,690,371],["Wright Q.","University",6,496,400],["Thomas C.","University",1,105,278],
    ["Hulsey L.","Dorchester",6,508,367],["Cobin A.","Dorchester",9,693,419],["Smith J.","Dorchester",11,746,420],["Long R.","Dorchester",9,623,443],["Simmons A.","Dorchester",4,240,468],
    ["Witko A.","Tanger",13,683,292],["Hogan A.","Tanger",12,698,329],["Hopper R.","Tanger",14,650,344],["Parker M.","Tanger",4,233,399],
    ["Hamilton D.","Shelby Ray",11,502,335],["Greene D.","Shelby Ray",9,387,343],["Singleton E.","Shelby Ray",11,680,393]],
  comp: {"Lashway Z.":[29,58,71,88],"Wall M.":[60,70,126,104],"Wright Q.":[101,76,115,97],"Hamilton D.":[34,64,106,104],"Greene D.":[40,67,102,111],"Singleton E.":[63,67,150,99],"Hulsey L.":[62,70,106,101],"Cobin A.":[99,83,115,104],"Smith J.":[80,71,147,104],"Long R.":[68,74,128,103],"Simmons A.":[84,86,151,115],"Witko A.":[27,65,86,106],"Hogan A.":[32,64,115,111],"Hopper R.":[23,64,113,120],"Parker M.":[32,67,119,119]} }
  ],
  // Off the board entirely: Wesner K. (DM), Blake B. (gone from #35403)
  EXCLUDE: ["Wesner K.", "Blake B."],
  LEFT: [],
  // Weeks a manager is excused from (vacation), by week index (0 = Week 1). Excused weeks don't count as missed.
  EXCUSED: { "Singleton E.": [0], "Smith J.": [2] },
  // GMs are ranked but can't win the prize. Singleton E. (Shelby GM) was on vacation in Week 1 (excused) and back in Week 2. Smith J. was on vacation in Week 3 (excused).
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
