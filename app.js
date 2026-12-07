(() => {
  "use strict";

  const D = window.CONGRESS_DATA;
  const C = window.COMPASS_CONFIG || {};
  const LIST = D.congresses;
  const BY_ID = Object.fromEntries(LIST.map(c => [c.id, c]));

  const AREAS = {
    "glaucoma": "Glaucoma",
    "myopia": "Myopia",
    "ocular-surface": "Dry eye & ocular surface",
    "rare": "Rare eye disease",
    "retina": "Retina",
    "cataract-refractive": "Cataract & refractive",
    "paediatric": "Paediatric",
    "heor": "HEOR & HTA"
  };
  const REGIONS = ["Europe", "Asia-Pacific", "Middle East & Africa", "Americas"];
  const TYPES = { ophthalmology: "Ophthalmology", heor: "HEOR / HTA", adjacent: "Adjacent field" };
  const STATUS = {
    confirmed: { label: "Confirmed", tip: "Dates published by the organiser" },
    partial: { label: "Likely", tip: "Dates from secondary listings; confirm with the organiser" },
    estimated: { label: "Estimated", tip: "Not announced; month taken from past editions" }
  };
  const CHOICES = [["attend", "Attend"], ["submit", "Submit + attend"], ["monitor", "Monitor"], ["skip", "Skip"]];
  const LENSES = {
    eye: {
      label: "Eye congresses",
      dims: [["portfolio", "Portfolio fit"], ["market", "Market fit"], ["visibility", "Visibility"], ["abstract", "Abstract window"]],
      weights: { portfolio: 3, market: 3, visibility: 2, abstract: 2 },
      help: {
        portfolio: "Covers our focus areas (set on the right)",
        market: "Audience in our priority EMEA and Asian markets",
        visibility: "Size of the meeting and KOL presence",
        abstract: "Whether we can still submit an abstract"
      }
    },
    hta: {
      label: "HTA/HEOR/market access",
      dims: [["hta", "HTA & payer presence"], ["market", "Market fit"], ["visibility", "Visibility"], ["abstract", "Abstract window"]],
      weights: { hta: 3, market: 3, visibility: 2, abstract: 2 },
      help: {
        hta: "HTA agencies and payers in the audience or on stage",
        market: "Decision-makers from our priority EMEA and Asian markets",
        visibility: "Size of the meeting and industry peers",
        abstract: "Whether we can still submit an abstract"
      }
    }
  };
  const lensOf = c => (c.type === "heor" ? "hta" : "eye");
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const VIEWS = ["overview", "timeline", "explore", "deadlines", "shortlist", "method"];

  // ---- storage ----
  const store = {
    get(k, d) { try { const v = localStorage.getItem("ecc:" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("ecc:" + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  const today = (() => { const t = C.today ? new Date(C.today + "T00:00:00") : new Date(); t.setHours(0, 0, 0, 0); return t; })();

  const state = {
    weights: Object.assign({}, LENSES.eye.weights, C.weights, store.get("weights", {})),
    weightsHta: Object.assign({}, LENSES.hta.weights, store.get("weightsHta", {})),
    lens: (/[?&]lens=(hta|eye)/.exec(location.search) || [])[1] || (store.get("lens", "eye") === "hta" ? "hta" : "eye"),
    focus: new Set(store.get("focus", C.focusAreas || ["glaucoma", "myopia", "ocular-surface", "rare"])),
    picks: store.get("picks", {}),
    costs: store.get("costs", {}),
    me: store.get("me", ""),
    filters: { q: "", regions: new Set(), types: new Set(), areas: new Set(), hideEstimated: false },
    sort: "score",
    open: null,
    team: null,
    teamError: false,
    icsDeadlines: true,
    copyText: null,
    admin: (() => { try { return sessionStorage.getItem("ecc:admin") || ""; } catch (e) { return ""; } })(),
    askAdmin: false,
    out: {},
    locked: null,
    showFig: false
  };

  // ---- helpers ----
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const dt = s => (s ? new Date(s + "T00:00:00") : null);
  const DAY = 864e5;
  const daysFrom = s => Math.round((dt(s) - today) / DAY);
  const slug = s => s.replace(/[^A-Za-z]+/g, "-");
  const fmtDay = (s, withYear) => { const d = dt(s); return d.getDate() + " " + MONTHS[d.getMonth()] + (withYear ? " " + d.getFullYear() : ""); };
  const monthOf = c => (c.start ? dt(c.start).getMonth() + 1 : c.est_month);
  const dated = c => !!c.start;
  const inLens = c => lensOf(c) === state.lens;
  const lensList = () => LIST.filter(inLens);
  const W = lens => (lens === "hta" ? state.weightsHta : state.weights);
  const dimsOf = lens => LENSES[lens].dims;

  function fmtRange(c) {
    if (!c.start) return "≈ " + MONTHS[c.est_month - 1] + " " + D.year;
    const a = dt(c.start), b = dt(c.end || c.start);
    if (+a === +b) return fmtDay(c.start, true);
    if (a.getMonth() === b.getMonth()) return a.getDate() + "–" + b.getDate() + " " + MONTHS[a.getMonth()] + " " + b.getFullYear();
    return fmtDay(c.start) + " – " + fmtDay(c.end, true);
  }
  const place = c => [...new Set([c.city, c.country].filter(x => x && x !== "TBC"))].join(", ") || "Venue TBC";
  const days = c => (c.start ? Math.round((dt(c.end || c.start) - dt(c.start)) / DAY) + 1 : 0);

  function overlaps(a, b) {
    if (!dated(a) || !dated(b)) return false;
    return dt(a.start) <= dt(b.end || b.start) && dt(b.start) <= dt(a.end || a.start);
  }

  // ---- scoring ----
  function abstractInfo(c) {
    const a = c.abstract || {};
    if (a.deadline) {
      const n = daysFrom(a.deadline);
      return n >= 0 ? { key: "open", label: "Open", date: a.deadline, approx: false, n } : { key: "closed", label: "Closed", date: a.deadline, approx: false, n };
    }
    if (a.status === "expected" && a.approx) {
      const n = daysFrom(a.approx);
      return { key: "expected", label: n >= 0 ? "Expected" : "Check site", date: a.approx, approx: true, n };
    }
    return { key: "unknown", label: "Not announced", date: null, approx: false, n: null };
  }

  function dimScores(c) {
    let portfolio = 0;
    const hits = Object.entries(c.areas || {}).filter(([k, v]) => state.focus.has(k) && v > 0).map(([, v]) => v);
    if (hits.length) portfolio = Math.min(5, Math.max(...hits) * 5 / 3 + 0.5 * (hits.length - 1));

    const ai = abstractInfo(c);
    const abstract = ai.key === "open" ? 5 : ai.key === "expected" ? (ai.n >= 0 ? 4 : 3) : ai.key === "unknown" ? 2.5 : 1;


    const r = c.ratings || {};
    return { portfolio, hta: r.hta || 0, market: r.market || 0, visibility: r.visibility || 0, abstract };
  }

  function score(c) {
    const s = dimScores(c), lens = lensOf(c), w = W(lens);
    let num = 0, den = 0;
    dimsOf(lens).forEach(([k]) => { num += w[k] * s[k]; den += w[k]; });
    return den ? Math.round(num / den / 5 * 100) : 0;
  }

  const scoreClass = n => (n >= 75 ? "hi" : n < 50 ? "lo" : "");
  const ring = (n, lg) => `<span class="ring ${scoreClass(n)} ${lg ? "lg" : ""}" title="Priority score ${n} of 100"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="trk" cx="18" cy="18" r="15.5"/><circle class="val" cx="18" cy="18" r="15.5" pathLength="100" stroke-dasharray="${n} 100"/></svg><b>${n}</b></span>`;

  // ---- filters ----
  function filtered() {
    const f = state.filters, q = f.q.trim().toLowerCase();
    const eye = state.lens === "eye";
    return lensList().filter(c => {
      if (f.regions.size && !f.regions.has(c.region)) return false;
      if (eye && f.types.size && !f.types.has(c.type)) return false;
      if (eye && f.areas.size && !Object.keys(c.areas || {}).some(k => f.areas.has(k) && c.areas[k] > 0)) return false;
      if (f.hideEstimated && c.status === "estimated") return false;
      if (q) {
        const hay = [c.short, c.name, c.organizer, c.city, c.country, c.region].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function sorted(list) {
    const arr = list.slice();
    if (state.sort === "score") arr.sort((a, b) => score(b) - score(a) || sortKey(a) - sortKey(b));
    else if (state.sort === "date") arr.sort((a, b) => sortKey(a) - sortKey(b));
    else arr.sort((a, b) => a.short.localeCompare(b.short));
    return arr;
  }
  const sortKey = c => (c.start ? +dt(c.start) : +new Date(D.year, c.est_month - 1, 15));

  // ---- picks / team ----
  const pick = id => (state.picks[id] || {}).choice || "";
  const going = id => ["attend", "submit"].includes(pick(id));

  function setPick(id, choice) {
    const cur = state.picks[id] || {};
    if (cur.choice === choice) choice = "";
    state.picks[id] = Object.assign({}, cur, { choice });
    if (!choice && !cur.note) delete state.picks[id];
    store.set("picks", state.picks);
    pushVote(id);
  }

  const API = (C.api || "").replace(/\/$/, "");
  async function loadTeam(quiet) {
    if (!API) return;
    try {
      const r = await fetch(API + "/votes", { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      const res = await r.json(), team = res.votes || {};
      applyRemovals(res.removed);
      const outSig = JSON.stringify(res.out || {}) + (res.locked || "") + !!res.showFigures, outChanged = outSig !== JSON.stringify(state.out) + (state.locked || "") + state.showFig;
      state.out = res.out || {}; state.locked = res.locked || null; state.showFig = !!res.showFigures;
      // don't redraw under someone who is typing or choosing
      const busy = quiet && (state.askName || state.askAdmin || /^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName || ""));
      if (busy || (quiet && !state.teamError && !outChanged && JSON.stringify(team) === state.teamSig)) return;
      state.team = team; state.teamSig = JSON.stringify(team);
      state.teamError = false;
      if (state.locked) adoptBoard(); else syncMine(true);
    } catch (e) { if (quiet && state.teamError) return; state.teamError = true; }
    render();
  }
  // other people's picks show up within seconds
  setInterval(() => { if (!document.hidden) loadTeam(true); }, 8000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) loadTeam(true); });
  // own picks in this browser win: show them on the board and re-send any the board is missing
  function syncMine(resend) {
    if (!state.me || !state.team || state.locked) return;
    Object.keys(state.picks).forEach(id => {
      const p = state.picks[id] || {};
      if (!BY_ID[id] || !p.choice) return;
      const t = state.team[id] = state.team[id] || {};
      const cur = t[state.me];
      if (cur && cur.choice === p.choice) return;
      t[state.me] = Object.assign({}, cur, { choice: p.choice, note: p.note || "" });
      if (resend) pushVote(id);
    });
  }
  // while the admin has the list locked the board is final: own picks follow it, so nothing old is re-sent on unlock
  const isLocked = () => !!(API && state.locked);
  function lockedToast() { toast("The team list is locked. Ask the admin if something needs to change."); }
  function adoptBoard() {
    if (!state.me || !state.team) return;
    Object.keys(BY_ID).forEach(id => {
      const b = (state.team[id] || {})[state.me];
      if (b && b.choice) { state.picks[id] = { choice: b.choice, note: b.note || "" }; if (b.cost) state.costs[id] = b.cost; }
      else delete state.picks[id];
    });
    store.set("picks", state.picks); store.set("costs", state.costs);
  }
  async function pushVote(id) {
    if (!API) return;
    if (isLocked()) { adoptBoard(); lockedToast(); render(); return; }
    if (!state.me) { state.askName = true; render(); return; }
    const p = state.picks[id] || {};
    try {
      const r = await fetch(API + "/votes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: state.me, id, choice: p.choice || "", note: p.note || "", cost: Number(state.costs[id]) || 0 })
      });
      if (r.status === 423) { state.locked = (await r.json()).locked; adoptBoard(); lockedToast(); render(); return; }
      if (!r.ok) throw new Error(r.status);
      takeReply(await r.json());
      syncMine(false);
      render();
    } catch (e) { toast("Could not save your vote to the team board. It is kept in this browser."); }
  }
  // an admin removed this person (or one of their picks): drop it here too, once per removal
  function applyRemovals(removed) {
    if (!removed || !state.me) return;
    const acks = store.get("acks", {});
    let gone = false;
    Object.entries(removed).forEach(([k, ts]) => {
      if (acks[k] === ts) return;
      if (k === state.me) { state.picks = {}; state.costs = {}; gone = true; }
      else if (k.startsWith(state.me + "|")) delete state.picks[k.slice(state.me.length + 1)];
      else return;
      acks[k] = ts;
    });
    store.set("acks", acks); store.set("picks", state.picks); store.set("costs", state.costs);
    if (gone) { toast(`An admin removed "${state.me}" from the team plan.`); state.me = ""; store.set("me", ""); }
  }
  async function adminCall(admin) {
    const r = await fetch(API + "/votes", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": state.admin }, body: JSON.stringify({ admin }) });
    if (r.status === 401) { setAdmin(""); throw new Error("auth"); }
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }
  function setAdmin(k) { state.admin = k; try { k ? sessionStorage.setItem("ecc:admin", k) : sessionStorage.removeItem("ecc:admin"); } catch (e) { /* ignore */ } }
  async function unlockAdmin(pw) {
    if (!pw) return;
    setAdmin(pw);
    try { await adminCall({ action: "check" }); state.askAdmin = false; toast("Admin mode on. × moves someone out of a meeting, ↩ puts them back."); }
    catch (e) { setAdmin(""); toast(e.message === "auth" ? "Wrong password." : e.message === "503" ? "Admin is not set up on the server yet." : "Could not reach the team board."); }
    render();
  }
  function takeReply(res) { state.team = res.votes || state.team; if (res.out) state.out = res.out; if ("locked" in res) state.locked = res.locked || null; if ("showFigures" in res) state.showFig = !!res.showFigures; }
  const isOut = (id, name) => !!state.out[id + "|" + name];
  // reversible: the person keeps their vote, the admin only takes them off this meeting's allocation
  async function adminMove(action, name, id) {
    const c = BY_ID[id];
    if (!c) return;
    try {
      takeReply(await adminCall({ action, name, id })); state.teamSig = JSON.stringify(state.team);
      toast(action === "out" ? `Moved ${name} out of ${c.short}. Use ↩ to put them back.` : `${name} is back on ${c.short}.`);
    } catch (e) { toast(e.message === "auth" ? "Admin password no longer valid. Unlock again." : "Could not save. Try again."); }
    render();
  }
  async function adminLock(on) {
    if (on && !confirm("Lock the team list? After this only the admin can change who goes where.")) return;
    try { takeReply(await adminCall({ action: on ? "lock" : "unlock" })); toast(on ? "List locked. Only the admin can change it now." : "List unlocked. Everyone can edit their picks again."); }
    catch (e) { toast(e.message === "auth" ? "Admin password no longer valid. Unlock again." : "Could not save. Try again."); }
    render();
  }
  async function adminFigures() {
    try { takeReply(await adminCall({ action: "figures", show: !state.showFig })); toast(state.showFig ? "Costs and names are now visible to everyone." : "Costs and names are blurred for everyone but the admin."); }
    catch (e) { toast(e.message === "auth" ? "Admin password no longer valid. Unlock again." : "Could not save. Try again."); }
    render();
  }
  async function adminAdd() {
    const n = document.getElementById("adm-name"), m = document.getElementById("adm-meeting"), ch = document.getElementById("adm-choice");
    const name = (n && n.value || "").trim().slice(0, 40), id = m && m.value, c = BY_ID[id];
    if (!name || name.includes("|") || !c) { toast("Pick a name and a meeting first."); return; }
    try {
      const choice = ch ? ch.value : "attend";
      if (!choice && !confirm(`Delete ${name}'s pick for ${c.short}? This cannot be undone.`)) return;
      takeReply(await adminCall({ action: "set", name, id, choice })); state.teamSig = JSON.stringify(state.team);
      toast(choice ? `${name} added to ${c.short}.` : `Deleted ${name}'s pick for ${c.short}.`);
    } catch (e) { toast(e.message === "auth" ? "Admin password no longer valid. Unlock again." : "Could not save. Try again."); }
    render();
  }
  async function adminRemove(name, id) {
    const c = id && BY_ID[id];
    if (!confirm(c ? `Remove ${name}'s pick for ${c.short}?` : `Remove ${name} and all of their picks from the team plan?`)) return;
    try { const res = await adminCall({ action: "remove", name, id: id || "" }); takeReply(res); state.teamSig = JSON.stringify(state.team); toast(c ? `Removed ${name} from ${c.short}.` : `Removed ${name} from the team plan.`); }
    catch (e) { toast(e.message === "auth" ? "Admin password no longer valid. Unlock again." : "Could not remove. Try again."); }
    render();
  }
  function teamFor(id) {
    const t = (state.team && state.team[id]) || {};
    return Object.entries(t).filter(([, v]) => v && v.choice).map(([name, v]) => ({ name, choice: v.choice, note: v.note, cost: Number(v.cost) || 0, out: isOut(id, name) }));
  }

  function clashes(ids) {
    const items = ids.map(id => BY_ID[id]).filter(Boolean);
    const out = [];
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) if (overlaps(items[i], items[j])) out.push([items[i], items[j]]);
    return out;
  }
  const goingIds = () => Object.keys(state.picks).filter(going).filter(id => BY_ID[id]);
  const clashIds = () => new Set(clashes(goingIds()).flat().map(c => c.id));

  // ---- deadlines ----
  function deadlineItems() {
    return lensList().map(c => ({ c, ai: abstractInfo(c) })).filter(x => x.ai.date)
      .map(({ c, ai }) => ({ c, date: ai.date, approx: ai.approx, kind: "Last day to submit an abstract", cat: "abstract", state: ai.key, note: (c.abstract || {}).note }))
      .sort((a, b) => dt(a.date) - dt(b.date));
  }


  // ---- small renderers ----
  const statusPill = c => `<span class="pill ${c.status}" title="${esc(STATUS[c.status].tip)}">${STATUS[c.status].label}</span>`;
  function scopeLabel(c) {
    if (c.scope === "Regional") return "Regional · " + c.region;
    if (c.scope === "National") return "National · " + c.country;
    if (c.scope === "Subspecialty") {
      const top = Object.entries(c.areas || {}).sort((a, b) => b[1] - a[1])[0];
      return "Subspecialty · " + (top ? AREAS[top[0]] : "");
    }
    return c.scope;
  }
  const dateStatus = c => `<span class="ds ds-${c.status}" title="${esc(STATUS[c.status].tip)}">${STATUS[c.status].label.toLowerCase()}</span>`;

  function abstractBlock(c, noLabel) {
    const ai = abstractInfo(c);
    let cls, val, sub = "";
    if (ai.key === "open") { cls = "ab-open"; val = "Closes " + fmtDay(ai.date, true); sub = ai.n + " days left"; }
    else if (ai.key === "expected" && ai.n >= 0) { const d = dt(ai.date); cls = "ab-exp"; val = "Expected ~" + MONTHS[d.getMonth()] + " " + d.getFullYear(); sub = "estimate, check site"; }
    else if (ai.key === "expected") { cls = "ab-exp"; val = "Check site"; sub = "expected window has passed"; }
    else if (ai.key === "closed") { cls = "ab-closed"; val = "Closed " + fmtDay(ai.date, true); sub = "attend only"; }
    else { cls = "ab-none"; val = "Not announced"; }
    return `<div class="ab ${cls}">${noLabel ? "" : '<span class="ab-k">Abstract deadline</span>'}<span class="ab-v"><i aria-hidden="true"></i>${esc(val)}</span>${sub ? `<span class="ab-s">${esc(sub)}</span>` : ""}</div>`;
  }

  const regionDot = r => `<span class="dot r-${slug(r)}" aria-hidden="true"></span>`;

  // ---- registration fees ----
  const FD = window.FEE_DATA || {};
  const FX = (FD.fx || {}).rates || { EUR: 1 };
  const SYM = { EUR: "€", USD: "$", GBP: "£", JPY: "¥" };
  const money = (n, cur) => (SYM[cur] || cur + " ") + Math.round(n).toLocaleString("en-GB");
  const toEur = (n, cur) => (FX[cur] ? n * FX[cur] : null);
  // now: tier that applies today; ref: prices are from last year's edition; budget: amount used for the plan.
  function feeInfo(c) {
    const f = (FD.fees || {})[c.id];
    if (!f) return null;
    const tiers = f.tiers || [];
    if (!tiers.length) return { f, none: true };
    const year = c.start ? +c.start.slice(0, 4) : D.year;
    const ref = !!f.edition && f.edition !== year;
    const now = ref ? null : tiers.find(t => !t.until || dt(t.until) >= today) || null;
    const amounts = tiers.map(t => t.amount);
    const lo = Math.min(...amounts), hi = Math.max(...amounts);
    const budget = ref ? tiers[0].amount : now ? now.amount : tiers[tiers.length - 1].amount;
    return { f, ref, now, lo, hi, budget, year, eur: toEur(budget, f.currency), ended: !ref && !now };
  }
  function feeHead(fi) {
    const f = fi.f;
    if (fi.ref) return { v: fi.lo === fi.hi ? money(fi.lo, f.currency) : money(fi.lo, f.currency) + "–" + money(fi.hi, f.currency).replace(/^\D+/, ""), s: f.edition + " rates · " + fi.year + " not out yet" };
    if (fi.ended) return { v: money(fi.budget, f.currency), s: "Last published rate · next rate not out yet" };
    return { v: money(fi.now.amount, f.currency), s: fi.now.label + (fi.now.until ? " until " + fmtDay(fi.now.until, true) : " rate") };
  }
  // ---- registration cost per person (EUR): industry fee, or a guess by scope when not published ----
  const CC = C.costs || {};
  const eur = n => "€" + Math.round(n).toLocaleString("en-GB");
  function tripCost(c) {
    const fi = feeInfo(c);
    const known = fi && !fi.none && fi.eur;
    const reg = known ? fi.eur : ((CC.regFallback || {})[c.scope] || 800);
    return { reg, regKnown: !!known, ref: !!(fi && fi.ref), total: reg };
  }
  function costLine(t) {
    return "Registration " + (t.regKnown ? (t.ref ? "(last year's industry fee)" : "(industry fee)") : "(estimate, fee not published)");
  }

  function feeCell(c) {
    const fi = feeInfo(c);
    if (!fi) return `<span class="m">Not checked yet</span>`;
    if (fi.none) return `<span class="m">Not published</span>`;
    const h = feeHead(fi);
    return `<div class="fee-cell ${fi.ref ? "is-ref" : ""}"><b>${esc(h.v)}</b><span class="m">${fi.f.kind === "general" ? "No industry rate" : esc(fi.f.category)}${fi.ref ? " · " + fi.f.edition + " rates" : ""}</span></div>`;
  }
  function feeSection(c) {
    const fi = feeInfo(c);
    if (!fi) return `<div><h3>Registration fee · industry</h3><p class="m" style="margin:0">Not checked yet. The weekly fee check will look at the official site.</p></div>`;
    const f = fi.f;
    if (fi.none) return `<div><h3>Registration fee · industry</h3><div class="fee-head is-ref"><span class="fee-v">≈ ${eur(tripCost(c).reg)}</span><span class="fee-s">Estimate for budgeting · fee not published</span></div><p class="m" style="margin:6px 0 0">${esc(f.note || "Not published yet.")}</p><div class="src" style="margin-top:6px"><a href="${esc(f.url)}" target="_blank" rel="noopener">Registration page</a></div></div>`;
    const h = feeHead(fi);
    const dated = f.tiers.some(x => x.until);
    const rows = f.tiers.map((t, i) => {
      const past = !fi.ref && t.until && dt(t.until) < today;
      const cur = fi.now === t;
      return `<li class="${past ? "past" : ""} ${cur ? "cur" : ""}"><span>${esc(t.label)}</span><span class="m">${t.until ? "until " + esc(fmtDay(t.until, true)) : dated && i === f.tiers.length - 1 ? "after that" : ""}</span><b>${esc(money(t.amount, f.currency))}</b></li>`;
    }).join("");
    const conv = f.currency !== "EUR" && fi.eur ? ` <span class="m">≈ €${Math.round(fi.eur).toLocaleString("en-GB")}</span>` : "";
    return `<div><h3>Registration fee · industry</h3>
      <div class="fee-head ${fi.ref ? "is-ref" : ""}"><span class="fee-v">${esc(h.v)}${conv}</span><span class="fee-s">${esc(h.s)}</span></div>
      <div class="m" style="margin:4px 0 8px">${esc(f.category)}${f.kind === "general" ? " (no industry rate listed)" : ""}${f.vat ? " · " + esc(f.vat) : ""}</div>
      <ul class="fee-tiers">${rows}</ul>
      ${f.note ? `<p class="m" style="margin:8px 0 0">${esc(f.note)}</p>` : ""}
      ${f.pageChanged ? `<div class="warn-box" style="margin-top:8px">The fee page changed on ${esc(fmtDay(f.pageChanged, true))}. Check the new prices.</div>` : ""}
      <div class="src" style="margin-top:8px"><a href="${esc(f.url)}" target="_blank" rel="noopener">Registration page</a></div>
      <div class="m" style="margin-top:4px">Checked ${esc(fmtDay(f.checked, true))}${f.auto ? " (automatic)" : ""}</div></div>`;
  }
  const typeTag = c => (c.type === "adjacent" ? `<span class="tag scope">${esc(TYPES[c.type])}</span>` : "") + (c.commercial ? `<span class="tag comm" title="Run by a commercial events company">Commercial</span>` : "");
  const pickPill = id => { const p = pick(id); return p ? `<span class="pill choice">${esc(CHOICES.find(x => x[0] === p)[1])}</span>` : ""; };
  function areaTags(c, max) {
    const entries = Object.entries(c.areas || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
    return entries.slice(0, max || 9).map(([k, v]) => `<span class="tag ${state.focus.has(k) && v >= 2 ? "strong" : ""}">${esc(AREAS[k] || k)}</span>`).join("");
  }

  function chip(group, value, label, pressed, extra) {
    return `<button type="button" class="chip" data-action="toggle" data-group="${group}" data-value="${esc(value)}" aria-pressed="${pressed}">${extra || ""}${esc(label)}</button>`;
  }

  function prioritiesPanel(asDetails) {
    const L = LENSES[state.lens], w = W(state.lens);
    const total = L.dims.reduce((n, [k]) => n + w[k], 0);
    const share = k => (total ? Math.round(w[k] / total * 100) : 0);
    const sliders = `<p class="prio-note">Weights are relative: a factor's share is its weight divided by the sum of all weights, shown as %. 0 = ignore.</p>` + L.dims.map(([k, label]) => `
      <div class="prio-row">
        <label for="w-${k}">${label}<small>${L.help[k]}</small></label>
        <input id="w-${k}" type="range" min="0" max="5" step="1" value="${w[k]}" data-action="weight" data-key="${k}" style="--fill:${w[k] * 20}%">
        <output for="w-${k}">${w[k]}<small>${share(k)}%</small></output>
      </div>`).join("");
    const focus = Object.keys(AREAS).filter(k => k !== "heor").map(k => chip("focus", k, AREAS[k], state.focus.has(k))).join("");
    const side = state.lens === "eye"
      ? `<div><span class="field-label">Our focus areas (drive portfolio fit)</span><div class="chips">${focus}</div></div>`
      : `<div><span class="field-label">HTA & payer presence</span><p class="m" style="margin:4px 0 0">A starter team rating (0–5) of how many HTA agencies, payers and policy-makers attend or speak. These weights apply only to HTA/HEOR/market access meetings.</p></div>`;
    const body = `
      <div class="prio-cols">
        <div class="prio">${sliders}</div>
        <div class="prio">
          ${side}
          <div class="btn-row"><button type="button" class="btn ghost" data-action="reset-prio">Reset to defaults</button></div>
        </div>
      </div>`;
    if (asDetails) {
      return `<details class="panel prio-box" ${state.prioOpen ? "open" : ""}><summary><strong>Your priorities</strong><span class="hint">Weights change every score on the page</span></summary>${body}</details>`;
    }
    return `<section class="panel"><div class="panel-head"><h2>Your priorities</h2><span class="hint">Scores update as you move these</span></div>${body}</section>`;
  }

  function lensBar() {
    const n = k => LIST.filter(c => lensOf(c) === k).length;
    const b = k => `<button type="button" role="tab" aria-selected="${state.lens === k}" data-action="lens" data-value="${k}">${LENSES[k].label}<span class="n">${n(k)}</span></button>`;
    return `<div class="lens-bar"><div class="lens" role="tablist" aria-label="Meeting type">${b("eye")}${b("hta")}</div></div>`;
  }

  // ---- views ----
  function viewOverview() {
    const LL = lensList(), hta = state.lens === "hta";
    const ranked = sorted(LL).slice(0, 10);
    const confirmed = LL.filter(c => c.status === "confirmed").length;
    const upcoming = deadlineItems().filter(x => x.state !== "closed" && daysFrom(x.date) >= 0);
    const soon = upcoming.filter(x => !x.approx && daysFrom(x.date) <= 60);
    const nextFirm = upcoming.find(x => !x.approx);
    const estSoon = upcoming.filter(x => x.approx && daysFrom(x.date) <= 60);
    const gi = goingIds();
    const cl = clashes(gi);

    const rows = ranked.map((c, i) => {
      const s = score(c);
      return `<li class="reveal" data-flip="${c.id}"><button type="button" data-action="open" data-id="${c.id}">
        <span class="pos">${i + 1}</span>
        ${ring(s)}
        <span class="main">
          <span class="t">${esc(c.short)}</span> ${pickPill(c.id)}
          <span class="fn">${esc(c.name)}</span>
          <span class="meta">${esc(fmtRange(c))} ${dateStatus(c)} · ${regionDot(c.region)} ${esc(place(c))} · ${esc(c.organizer)}</span>
          <span class="tags"><span class="tag scope">${esc(scopeLabel(c))}</span>${typeTag(c)}${areaTags(c, 4)}</span>
        </span>
        ${abstractBlock(c)}
      </button></li>`;
    }).join("");

    const dlHead = `<li class="dl-head"><span>Deadline</span><span>Meeting</span><span>Time left</span></li>`;
    const absRows = upcoming.slice(0, 8).map(x => deadlineRow(x, true)).join("");
    const next = `<div class="dl-sub">Abstract submission deadlines <span>(earliest first)</span></div><ul class="dl">${dlHead}${absRows || '<li class="empty">None open.</li>'}</ul>`;
    const watch = (D.watch || []).filter(o => (o.lens || "eye") === state.lens).map(o => `<li><b>${esc(o.short)}</b><span>${esc(o.note)}</span></li>`).join("");
    const off = D.offYear.filter(o => (o.lens || "eye") === state.lens).map(o => `<li><b>${esc(o.short)}</b><span>${esc(o.note)}</span></li>`).join("");

    return `
      <section class="hero">
        <div class="reveal">
          <span class="eyebrow-line">Congress planner · reviewed ${esc(fmtDay(D.lastReviewed, true))}</span>
          <h1 class="hero-title">${hta ? "HTA/HEOR/market access meetings" : "Ophthalmology congresses"}, <em>${D.year}</em></h1>
          <p class="hero-sub">${hta ? `${LL.length} HEOR, HTA and pricing &amp; access meetings where payers and HTA agencies are in the room, ranked by the priorities you set below.` : `${LL.length} ophthalmology and adjacent meetings across EMEA, Asia-Pacific and the Americas, ranked by the priorities you set below.`}</p>
        </div>
        <div class="hero-stats reveal">
          <div class="stat"><div class="stat-v" data-count="${LL.length}">${LL.length}</div><div class="stat-k">meetings · <b>${confirmed}</b> confirmed</div></div>
          <div class="stat"><div class="stat-v">${nextFirm ? esc(fmtDay(nextFirm.date)) : "—"}</div><div class="stat-k">${nextFirm ? "Next confirmed abstract deadline: <b>" + esc(nextFirm.c.short) + "</b> (" + daysFrom(nextFirm.date) + " days)" : "No confirmed abstract deadline open"}${estSoon.length ? `<span class="stat-note">${estSoon.length} other${estSoon.length > 1 ? "s" : ""} expected within 60 days but not announced yet (${esc(estSoon.map(x => x.c.short).join(", "))})</span>` : ""}</div></div>
        </div>
      </section>

      <div class="grid-2">
        <div class="stack">
          <section class="panel">
            <div class="panel-head"><h2>${LL.length > 10 ? "Top 10" : "Ranked"} for your priorities</h2><a class="hint" href="#explore">See all ${LL.length}</a></div>
            <div class="panel-body"><ol class="rank">${rows}</ol></div>
          </section>
          ${prioritiesPanel(false)}
        </div>
        <div class="stack">
          <section class="panel">
            <div class="panel-head"><h2>Coming up</h2><a class="hint" href="#deadlines">All dates</a></div>
            ${next}
          </section>
          <section class="panel">
            <div class="panel-head"><h2>Not running in ${D.year}</h2></div>
            <div class="panel-body"><ul class="off-list">${off}</ul></div>
          </section>
          ${watch ? `<section class="panel">
            <div class="panel-head"><h2>Also checked, not ranked</h2></div>
            <div class="panel-body"><p class="m" style="margin:0 0 10px;font-size:13px">Looked at and left off the ranking (smaller, academic, vendor-run or no 2027 date yet).</p><ul class="off-list">${watch}</ul></div>
          </section>` : ""}
        </div>
      </div>`;
  }

  function filterBar() {
    const f = state.filters;
    const regions = REGIONS.map(r => chip("regions", r, r, f.regions.has(r), regionDot(r))).join("");
    const eye = state.lens === "eye";
    const types = Object.entries(TYPES).filter(([k]) => k !== "heor").map(([k, v]) => chip("types", k, v, f.types.has(k))).join("");
    const areas = Object.entries(AREAS).filter(([k]) => k !== "heor").map(([k, v]) => chip("areas", k, v, f.areas.has(k))).join("");
    const n = filtered().length, all = lensList().length;
    return `
      <section class="panel filters" aria-label="Filters">
        <div class="row">
          <input class="input search" id="q" type="search" placeholder="Search name, city, organiser" value="${esc(f.q)}" data-action="search" aria-label="Search congresses">
          <label class="grp"><input type="checkbox" id="hide-est" data-action="hide-est" ${f.hideEstimated ? "checked" : ""}> Hide estimated dates</label>
          <span class="stamp">${n} of ${all} shown</span>
          ${(f.regions.size || (eye && (f.types.size || f.areas.size)) || f.q || f.hideEstimated) ? `<button type="button" class="btn ghost" data-action="clear-filters">Clear filters</button>` : ""}
        </div>
        <div class="grp"><span>Region</span>${regions}</div>
        ${eye ? `<div class="grp"><span>Type</span>${types}</div>
        <div class="grp"><span>Area</span>${areas}</div>` : ""}
      </section>`;
  }

  function viewExplore() {
    const list = sorted(filtered());
    const cs = clashIds(), eye = state.lens === "eye";
    const rows = list.map(c => {
      const s = score(c);
      const tm = teamFor(c.id).filter(v => !v.out && ["attend", "submit"].includes(v.choice)).length;
      const opts = [["", "—"]].concat(CHOICES).map(([k, v]) => `<option value="${k}" ${pick(c.id) === k ? "selected" : ""}>${v}</option>`).join("");
      return `<tr data-flip="${c.id}">
        <td>${ring(s)}</td>
        <td><button type="button" class="linkish" data-action="open" data-id="${c.id}"><span class="t">${esc(c.short)}</span><br><span class="m">${esc(c.name)}</span></button><div class="why">${esc(c.why || "")}</div></td>
        <td class="num nowrap">${esc(fmtRange(c))}<br>${dateStatus(c)} ${cs.has(c.id) ? '<span class="pill clash">Clash</span>' : ""}</td>
        <td>${regionDot(c.region)} ${esc(place(c))}<br><span class="m">${esc(scopeLabel(c))}${c.type === "adjacent" ? " · " + esc(TYPES[c.type]) : ""}${c.commercial ? " · Commercial" : ""}</span><br><span class="m">${esc(c.organizer)}</span></td>
        ${eye ? `<td><div class="chips">${areaTags(c, 4)}</div></td>` : ""}
        <td>${abstractBlock(c, true)}</td>
        <td>${feeCell(c)}</td>
        <td><select class="select choice-select" data-action="pick-select" data-id="${c.id}" aria-label="My plan for ${esc(c.short)}">${opts}</select>${API ? `<div class="m">${tm} going</div>` : ""}</td>
      </tr>`;
    }).join("");
    return `
      <div class="page-head">
        <div><h1>${state.lens === "hta" ? "HTA/HEOR/market access meetings" : "All meetings"}</h1><p>Filter, sort and mark your plan. Scores use the weights in Your priorities.</p></div>
        <label class="grp">Sort by
          <select class="select" data-action="sort" aria-label="Sort">
            <option value="score" ${state.sort === "score" ? "selected" : ""}>Score</option>
            <option value="date" ${state.sort === "date" ? "selected" : ""}>Date</option>
            <option value="name" ${state.sort === "name" ? "selected" : ""}>Name</option>
          </select>
        </label>
      </div>
      ${filterBar()}
      ${prioritiesPanel(true)}
      <section class="panel table-wrap">
        <table>
          <thead><tr><th>Score</th><th>Meeting</th><th>Dates</th><th>Where · scope</th>${eye ? "<th>Areas</th>" : ""}<th>Abstract deadline</th><th>Industry fee</th><th>My plan</th></tr></thead>
          <tbody>${rows || `<tr><td colspan="${eye ? 8 : 7}" class="empty">No meetings match. Clear a filter to see more.</td></tr>`}</tbody>
        </table>
      </section>`;
  }

  function viewTimeline() {
    const list = filtered();
    const cs = clashIds();
    const yStart = new Date(D.year, 0, 1), yLen = (new Date(D.year + 1, 0, 1) - yStart) / DAY;
    const pos = s => (dt(s) - yStart) / DAY / yLen * 100;

    const groups = REGIONS.map(r => {
      const items = list.filter(c => c.region === r).sort((a, b) => sortKey(a) - sortKey(b));
      if (!items.length) return "";
      const rows = items.map(c => {
        let left, width, cls = "tl-bar";
        if (c.start) {
          left = pos(c.start);
          width = Math.max(0.7, (dt(c.end || c.start) - dt(c.start)) / DAY / yLen * 100 + 100 / yLen);
          if (c.status === "partial") cls += " partial";
        } else {
          left = (c.est_month - 1) / 12 * 100; width = 100 / 12; cls += " est";
        }
        if (going(c.id)) cls += " short";
        if (cs.has(c.id)) cls += " isclash";
        const label = c.start ? fmtRange(c).replace(" " + D.year, "") : "month TBC";
        return `<div class="tl-row">
          <div class="tl-label"><button type="button" data-action="open" data-id="${c.id}">${esc(c.short)}</button></div>
          <div class="tl-track">
            <button type="button" class="${cls}" style="left:${left.toFixed(2)}%;width:${width.toFixed(2)}%" data-action="open" data-id="${c.id}" aria-label="${esc(c.short + ", " + fmtRange(c))}"><span class="lbl">${esc(label)}</span></button>
          </div>
        </div>`;
      }).join("");
      return `<div class="tl-group r-${slug(r)}"><h3>${regionDot(r)} ${esc(r)} <small>${items.length} meetings</small></h3>${rows}</div>`;
    }).join("");

    return `
      <div class="page-head">
        <div><h1>${D.year} at a glance</h1><p>Bars run from first to last day. Dashed blocks are estimated months. Outlined bars are on your shortlist; a red ring marks a clash.</p></div>
      </div>
      ${filterBar()}
      <section class="panel">
        <div class="panel-body legend">
          ${REGIONS.map(r => `<span class="r-${slug(r)}"><span class="sw" style="background:var(--rc)"></span>${esc(r)}</span>`).join("")}
          <span class="r-Europe"><span class="sw" style="border:1.5px dashed var(--rc)"></span>Estimated month</span>
        </div>
        <div class="tl"><div class="tl-inner">
          <div class="tl-months"><div></div>${MONTHS.map(m => `<div>${m}</div>`).join("")}</div>
          ${groups || `<div class="empty">No meetings match the filters.</div>`}
        </div></div>
      </section>`;
  }

  function deadlineRow(x, brief) {
    const n = daysFrom(x.date);
    const cd = x.approx ? (n <= 60 ? "check site now" : "check later") : (x.state === "closed" || n < 0) ? "passed" : n === 0 ? "today" : n + " days";
    const cls = x.approx ? (n <= 60 ? "near" : "") : n >= 0 && n <= 30 ? "soon" : n >= 0 && n <= 60 ? "near" : "";
    const d = dt(x.date);
    return `<li>
      <span class="when">${x.approx ? "~" + MONTHS[d.getMonth()] : d.getDate() + " " + MONTHS[d.getMonth()]}<small>${d.getFullYear()}${x.approx ? " · estimated" : ""}</small></span>
      <span class="what"><button type="button" class="linkish" data-action="open" data-id="${x.c.id}"><span class="t">${esc(x.c.short)}</span></button><div class="m">${x.approx ? (brief !== true && x.note ? esc(x.note) : "Not announced yet; month estimated from last year") : esc(x.kind)}</div></span>
      <span class="countdown ${cls}">${cd}</span>
    </li>`;
  }

  function viewDeadlines() {
    const all = deadlineItems();
    const up = all.filter(x => x.state !== "closed" && (daysFrom(x.date) >= 0 || x.approx));
    const past = all.filter(x => !up.includes(x));
    const group = xs => {
      const byMonth = {};
      xs.forEach(x => { const d = dt(x.date); const k = MONTHS[d.getMonth()] + " " + d.getFullYear(); (byMonth[k] = byMonth[k] || []).push(x); });
      return Object.entries(byMonth).map(([k, ys]) => `<div class="dl-month">${esc(k)}</div><ul class="dl">${ys.map(deadlineRow).join("")}</ul>`).join("");
    };
    const blocks = `<div class="panel-head"><h2>Open and upcoming</h2><span class="hint">Earliest first. "~Month · estimated" = not announced yet</span></div>${group(up) || '<div class="empty">None.</div>'}`;
    const unknown = lensList().filter(c => abstractInfo(c).key === "unknown").map(c => esc(c.short)).join(", ");
    return `
      <div class="page-head">
        <div><h1>Abstract deadlines</h1><p>Last day to submit a research abstract for each ${state.lens === "hta" ? "HTA/HEOR/market access" : "eye"} meeting, earliest first. Switch above to see the other list.</p></div>
      </div>
      <section class="panel">${blocks}</section>
            <section class="panel">
        <div class="panel-head"><h2>Already closed</h2></div>
        <ul class="dl">${past.map(deadlineRow).join("")}</ul>
      </section>
      <section class="panel"><div class="panel-body"><span class="field-label">No abstract date found yet</span>${unknown}</div></section>`;
  }

  function buildICS() {
    const ids = goingIds().concat(Object.keys(state.picks).filter(id => pick(id) === "monitor" && BY_ID[id]));
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const d8 = s => s.replace(/-/g, "");
    const next = s => { const d = dt(s); d.setDate(d.getDate() + 1); return d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0"); };
    const escI = s => String(s).replace(/[\\,;]/g, m => "\\" + m).replace(/\n/g, "\\n");
    const ev = [];
    ids.forEach(id => {
      const c = BY_ID[id];
      if (c.start) {
        ev.push(["BEGIN:VEVENT", "UID:" + c.id + "@eye-congress-compass", "DTSTAMP:" + stamp,
          "DTSTART;VALUE=DATE:" + d8(c.start), "DTEND;VALUE=DATE:" + next(c.end || c.start),
          "SUMMARY:" + escI(c.short + " (" + (CHOICES.find(x => x[0] === pick(id)) || ["", ""])[1] + ")"),
          "LOCATION:" + escI(place(c)), "URL:" + c.url, "DESCRIPTION:" + escI(c.name + "\n" + STATUS[c.status].label + " dates"), "END:VEVENT"].join("\r\n"));
      }
      const ai = abstractInfo(c);
      if (state.icsDeadlines && ai.date && !ai.approx && ai.n >= 0) {
        ev.push(["BEGIN:VEVENT", "UID:" + c.id + "-abstract@eye-congress-compass", "DTSTAMP:" + stamp,
          "DTSTART;VALUE=DATE:" + d8(ai.date), "DTEND;VALUE=DATE:" + next(ai.date),
          "SUMMARY:" + escI("Abstract deadline: " + c.short), "URL:" + c.url, "END:VEVENT"].join("\r\n"));
      }
    });
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Eye Congress Compass//EN", "CALSCALE:GREGORIAN"].concat(ev, ["END:VCALENDAR"]).join("\r\n");
  }

  function buildCSV() {
    const head = ["Congress", "Full name", "Start", "End", "Status", "City", "Country", "Region", "My plan", "Score", "Your cost (EUR)", "Registration (EUR)", "Industry fee", "Fee currency", "Note", "Website"];
    const rows = Object.keys(state.picks).filter(id => BY_ID[id] && pick(id)).map(id => {
      const c = BY_ID[id];
      return [c.short, c.name, c.start || "≈ " + MONTHS[c.est_month - 1], c.end || "", STATUS[c.status].label, c.city, c.country, c.region,
        (CHOICES.find(x => x[0] === pick(id)) || ["", ""])[1], score(c), state.costs[id] || "", Math.round(tripCost(c).total), (feeInfo(c) || {}).budget || "", ((feeInfo(c) || {}).f || {}).currency || "", (state.picks[id] || {}).note || "", c.url];
    });
    return [head].concat(rows).map(r => r.map(v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"').join(",")).join("\n");
  }

  function buildSummary() {
    const lines = ["Eye congress plan " + D.year + " (scores 0–100 on current priorities)", ""];
    CHOICES.filter(([k]) => k !== "skip").forEach(([k, label]) => {
      const ids = Object.keys(state.picks).filter(id => pick(id) === k && BY_ID[id]).sort((a, b) => sortKey(BY_ID[a]) - sortKey(BY_ID[b]));
      if (!ids.length) return;
      lines.push(label);
      ids.forEach(id => {
        const c = BY_ID[id];
        const cost = " · ~" + eur(Number(state.costs[id]) || tripCost(c).total);
        lines.push("- " + c.short + " · " + fmtRange(c) + " · " + place(c) + " · score " + score(c) + (c.status !== "confirmed" ? " · dates " + STATUS[c.status].label.toLowerCase() : "") + cost);
      });
      lines.push("");
    });
    const cl = clashes(goingIds());
    if (cl.length) { lines.push("Clashes"); cl.forEach(([a, b]) => lines.push("- " + a.short + " overlaps " + b.short)); }
    return lines.join("\n").trim();
  }

  function teamPlan() {
    if (!API) return { html: `<div class="note-box">Team voting is off: plans stay in this browser.</div>`, total: 0, people: 0, meetings: 0 };
    if (state.teamError) return { html: `<div class="note-box">The team board did not answer. Your plan is saved in this browser.</div>`, total: 0, people: 0, meetings: 0 };
    if (!state.team) return { html: `<div class="empty">Loading team votes…</div>`, total: 0, people: 0, meetings: 0 };
    const people = new Set();
    let total = 0, guessed = 0;
    const rows = LIST.map(c => {
      const v = teamFor(c.id);
      const go = v.filter(x => !x.out && ["attend", "submit"].includes(x.choice));
      const mon = v.filter(x => !x.out && x.choice === "monitor");
      const moved = v.filter(x => x.out && x.choice !== "skip");
      if (!go.length && !mon.length && !moved.length) return null;
      const t = tripCost(c);
      const sub = go.reduce((n, x) => n + (x.cost || t.total), 0);
      go.forEach(x => people.add(x.name));
      total += sub;
      if (!t.regKnown && go.some(x => !x.cost)) guessed++;
      return { c, go, mon, moved, t, sub };
    }).filter(Boolean).sort((a, b) => (b.go.length > 0) - (a.go.length > 0) || sortKey(a.c) - sortKey(b.c));
    const meetings = rows.filter(r => r.go.length).length;
    const body = rows.map(r => `<tr>
        <td><button type="button" class="linkish" data-action="open" data-id="${r.c.id}"><span class="t">${esc(r.c.short)}</span></button><div class="m">${esc(fmtRange(r.c))} · ${esc(place(r.c))}</div></td>
        <td>${r.go.length ? r.go.map(x => `<span class="who">${figName(x.name)}${x.choice === "submit" ? " <small>+ abstract</small>" : ""}${xBtn(x.name, r.c)}</span>`).join("") : '<span class="m">Nobody yet</span>'}
          ${r.mon.length ? `<div class="m">Monitoring: ${r.mon.map(x => figName(x.name) + xBtn(x.name, r.c)).join(", ")}</div>` : ""}
          ${r.moved.length ? `<div class="m moved">Moved out: ${r.moved.map(x => `<span class="who-out">${figName(x.name)}${backBtn(x.name, r.c)}</span>`).join(", ")}</div>` : ""}</td>
        <td class="num">${r.go.length}</td>
        <td class="num">${figEur(r.t.total)}${r.t.regKnown || figHidden() ? "" : '<div class="m">estimate</div>'}</td>
        <td class="num"><b>${r.go.length ? figEur(r.sub) : "—"}</b></td>
      </tr>`).join("");
    const html = rows.length ? `<div class="table-wrap"><table class="team-table">
        <thead><tr><th>Meeting</th><th>Who's going</th><th class="num">People</th><th class="num">Fee / person</th><th class="num">Subtotal</th></tr></thead>
        <tbody>${body}</tbody>
        <tfoot><tr><td colspan="2">Team total${guessed ? ` <span class="m">· ${guessed} meeting${guessed > 1 ? "s" : ""} with estimated fees</span>` : ""}</td><td class="num">${[...people].length}</td><td></td><td class="num"><b>${figEur(total)}</b></td></tr></tfoot>
      </table></div>` : `<div class="empty">No one has picked a meeting yet. Add your name below, then mark meetings as Attend in All meetings.</div>`;
    const lock = state.locked ? `<div class="lock-note"><span class="pill">Locked</span> The admin locked this list on ${esc(fmtDay(state.locked.slice(0, 10), true))}. Picks can no longer be changed here; ask the admin for any change.</div>` : "";
    return { html: lock + html, total, people: people.size, meetings, guessed };
  }

  // all costs and names on the team plan are blurred for everyone but the admin unless the admin shows them;
  // a placeholder is drawn instead of the real number, so nothing leaks through the page source
  const figHidden = () => !!API && !state.admin && !state.showFig;
  const fig = (v, dummy) => figHidden() ? `<span class="fig-hidden" aria-label="Hidden by the admin">${dummy}</span>` : v;
  const figEur = v => fig(eur(v), "€00,000");
  const figName = n => figHidden() ? `<span class="fig-hidden">Xxxxx</span>` : esc(n);
  const xBtn = (name, c) => state.admin ? `<button type="button" class="who-x" data-action="admin-out" data-name="${esc(name)}" data-id="${c.id}" title="Move ${esc(name)} out of ${esc(c.short)} (can be undone)" aria-label="Move ${esc(name)} out of ${esc(c.short)}">×</button>` : "";
  const backBtn = (name, c) => state.admin ? `<button type="button" class="who-back" data-action="admin-in" data-name="${esc(name)}" data-id="${c.id}" title="Put ${esc(name)} back on ${esc(c.short)}" aria-label="Put ${esc(name)} back on ${esc(c.short)}">↩</button>` : "";
  function adminPanel() {
    if (!API) return "";
    if (!state.admin) return `<div class="admin-row"><button type="button" class="btn ghost sm" data-action="ask-admin">Admin</button></div>`;
    const counts = {};
    Object.values(state.team || {}).forEach(t => Object.entries(t).forEach(([n, v]) => { if (v && v.choice) counts[n] = (counts[n] || 0) + 1; }));
    const names = Object.keys(counts).sort((a, b) => a.localeCompare(b));
    return `<div class="admin-box">
      <div class="admin-head"><b>Admin mode</b><span class="m">× moves someone out of one meeting and ↩ puts them back; their own vote is kept. Remove all deletes a person and their picks for good.</span><span class="admin-acts"><button type="button" class="btn ghost sm" data-action="admin-figures">${state.showFig ? "Hide costs & names" : "Show costs & names"}</button>${state.locked ? '<button type="button" class="btn ghost sm" data-action="admin-unlock">Unlock list</button>' : '<button type="button" class="btn primary sm" data-action="admin-lock">Lock list</button>'}<button type="button" class="btn ghost sm" data-action="exit-admin">Exit admin</button></span></div>
      <div class="admin-add">
        <span class="m">Add or change a pick:</span>
        <input id="adm-name" class="input" list="adm-names" maxlength="40" placeholder="Name">
        <datalist id="adm-names">${names.map(n => `<option value="${esc(n)}">`).join("")}</datalist>
        <select id="adm-meeting" class="input" aria-label="Meeting"><option value="">Meeting…</option>${LIST.slice().sort((a, b) => a.short.localeCompare(b.short)).map(c => `<option value="${c.id}">${esc(c.short)}</option>`).join("")}</select>
        <select id="adm-choice" class="input" aria-label="Pick">${CHOICES.filter(([k]) => k !== "skip").map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}<option value="">Remove this pick</option></select>
        <button type="button" class="btn ghost sm" data-action="admin-add">Add</button>
      </div>
      ${names.length ? `<ul class="admin-list">${names.map(n => `<li><span>${esc(n)} <span class="m">· ${counts[n]} pick${counts[n] === 1 ? "" : "s"}</span></span><button type="button" class="btn ghost sm danger" data-action="admin-remove" data-name="${esc(n)}">Remove all</button></li>`).join("")}</ul>` : '<p class="m" style="margin:0">Nobody on the board yet.</p>'}
    </div>`;
  }
  function adminModal() {
    if (!state.askAdmin) return "";
    return `<div class="scrim anim" data-action="admin-later"></div>
      <div class="name-modal anim" role="dialog" aria-modal="true" aria-labelledby="am-title">
        <h2 id="am-title">Admin</h2>
        <p>Enter the admin password to adjust who goes to which meeting.</p>
        <input id="admin-input" class="input" type="password" autocomplete="current-password" placeholder="Admin password" data-action="admin-enter">
        <div class="btn-row"><button type="button" class="btn primary" data-action="unlock-admin">Unlock</button><button type="button" class="btn ghost" data-action="admin-later">Cancel</button></div>
      </div>`;
  }

  function viewShortlist() {
    const groups = CHOICES.map(([k, label]) => {
      const ids = Object.keys(state.picks).filter(id => pick(id) === k && BY_ID[id]).sort((a, b) => sortKey(BY_ID[a]) - sortKey(BY_ID[b]));
      if (!ids.length) return "";
      const items = ids.map(id => {
        const c = BY_ID[id];
        const t = tripCost(c);
        const fe = Math.round(t.total / 10) * 10;
        return `<div class="sl-item">
          <div><button type="button" class="linkish" data-action="open" data-id="${c.id}"><span class="t">${esc(c.short)}</span></button>
            <div class="m">${esc(fmtRange(c))} · ${esc(place(c))} ${c.status !== "confirmed" ? "· " + STATUS[c.status].label.toLowerCase() + " dates" : ""}</div>
            <div class="m cost-line">${esc(costLine(t))} = <b>${eur(t.total)}</b></div></div>
          <div class="num">${ring(score(c))}</div>
          <div><label class="field-label" for="cost-${c.id}">Your cost (€)</label><input id="cost-${c.id}" class="input cost" type="number" min="0" step="100" inputmode="numeric" value="${esc(state.costs[id] || "")}" placeholder="${fe.toLocaleString("en-GB")}" data-action="cost" data-id="${c.id}"></div>
          <div><button type="button" class="btn ghost" data-action="unpick" data-id="${c.id}">Remove</button></div>
        </div>`;
      }).join("");
      return `<div class="sl-group"><h3>${label} · ${ids.length}</h3>${items}</div>`;
    }).join("");

    const gi = goingIds();
    const cl = clashes(gi);
    const mine = gi.reduce((n, id) => n + (Number(state.costs[id]) || tripCost(BY_ID[id]).total), 0);
    const tp = teamPlan();
    const figTag = API && state.admin && !state.showFig ? ' <span class="pill fig-tag">Hidden from team</span>' : "";

    return `
      <div class="page-head">
        <div><h1>Team plan</h1><p>Everyone's picks for ${D.year}, shared live: who goes where and the total registration budget. Your own picks are below.</p></div>
      </div>
      <div class="tiles">
        <div class="panel tile"><div class="k">Team budget${figTag}</div><div class="v">${figEur(tp.total)}</div><div class="s">${figHidden() ? "Hidden for now by the admin" : "Registration fees for everyone going" + (tp.guessed ? " · includes estimates" : "")}</div></div>
        <div class="panel tile"><div class="k">People going</div><div class="v">${tp.people}</div><div class="s">To <b>${tp.meetings}</b> meeting${tp.meetings === 1 ? "" : "s"}</div></div>
        <div class="panel tile"><div class="k">Your budget${figTag}</div><div class="v">${figEur(mine)}</div><div class="s">${figHidden() ? "Hidden for now by the admin" : `${gi.length} meeting${gi.length === 1 ? "" : "s"} you plan to attend`}</div></div>
        <div class="panel tile"><div class="k">Your clashes</div><div class="v">${cl.length}</div><div class="s">${cl.length ? esc(cl.map(([a, b]) => a.short + " × " + b.short).join("; ")) : "None among your picks"}</div></div>
      </div>
      <section class="panel">
        <div class="panel-head"><h2>Who's going</h2><span class="hint">Fee per person is the industry registration fee, or a person's own figure if they typed one</span></div>
        ${tp.html}
        ${adminPanel()}
      </section>
      <div class="grid-2">
        <section class="panel">
          <div class="panel-head"><h2>Your picks</h2><a class="hint" href="#explore">Add more</a></div>
          <div class="panel-body me-row" style="padding-bottom:0"><span class="field-label">Your name (shown to the team)</span>${state.me ? `<div><b>${esc(state.me)}</b> <button type="button" class="btn ghost sm" data-action="ask-name">Change</button> <button type="button" class="btn ghost sm danger" data-action="remove-name">Remove</button></div>` : `<div><button type="button" class="btn primary sm" data-action="ask-name">Add your name</button> <span class="m">so your picks count in the team plan</span></div>`}</div>
          ${cl.length ? `<div class="warn-box" style="margin:12px 22px 0">${cl.map(([a, b]) => `${esc(a.short)} (${esc(fmtRange(a))}) overlaps ${esc(b.short)} (${esc(fmtRange(b))}).`).join("<br>")}</div>` : ""}
          ${groups || `<div class="empty">Nothing picked yet. Open a meeting or use the My plan column in All meetings.</div>`}
        </section>
        <section class="panel">
          <div class="panel-head"><h2>Export</h2></div>
          <div class="panel-body prio">
            <label class="grp"><input type="checkbox" data-action="ics-deadlines" ${state.icsDeadlines ? "checked" : ""}> Include confirmed abstract deadlines in the calendar</label>
            <div class="btn-row">
              <button type="button" class="btn primary" data-action="dl-ics">Download .ics</button>
              <button type="button" class="btn" data-action="dl-csv">Download .csv</button>
              <button type="button" class="btn" data-action="copy-summary">Copy summary</button>
            </div>
            <div class="btn-row">
              <button type="button" class="btn ghost" data-action="show-copy" data-kind="ics">Show calendar text</button>
              <button type="button" class="btn ghost" data-action="show-copy" data-kind="csv">Show CSV text</button>
            </div>
            ${state.copyText ? `<textarea class="copy-area" readonly aria-label="Export text">${esc(state.copyText)}</textarea>` : ""}
          </div>
        </section>
      </div>`;
  }

  function viewMethod() {
    const w = state.weights, h = state.weightsHta;
    return `
      <div class="page-head"><div><h1>How this works</h1><p>What the score means, where the data comes from, and how to keep it current.</p></div></div>
      <section class="panel"><div class="panel-body prose">
        <h2>The score</h2>
        <p>Each meeting gets four sub-scores from 0 to 5. The total is their weighted average, scaled to 0–100. Your current weights are portfolio ${w.portfolio}, market ${w.market}, visibility ${w.visibility} and abstract window ${w.abstract}.</p>
        <dl class="def">
          <dt>Portfolio fit</dt><dd>Worked out from how strongly the programme covers your selected focus areas (each area is rated 0–3 per meeting). The best-covered area sets the base; each extra matching area adds half a point.</dd>
          <dt>Market fit</dt><dd>Starter team rating of how well the audience matches our priority EMEA and Asian markets.</dd>
          <dt>Visibility</dt><dd>Starter rating of size and KOL density.</dd>
          <dt>Abstract window</dt><dd>Worked out from today's date: 5 if a confirmed deadline is still ahead, 4 if a call is expected, 2.5 if nothing is known, 1 if closed.</dd>
        </dl>
        <p>Market and visibility ratings are opinions. Change them in <code>data/conferences.js</code> after the team agrees.</p>
        <h2>HTA/HEOR/market access meetings</h2>
        <p>The switch at the top of Overview, Timeline, All meetings and Deadlines shows either eye congresses or HTA/HEOR/market access meetings. HTA meetings are scored on their own four factors, with their own weights (now HTA &amp; payer presence ${h.hta}, market ${h.market}, visibility ${h.visibility} and abstract window ${h.abstract}):</p>
        <dl class="def">
          <dt>HTA &amp; payer presence</dt><dd>Starter rating of how many HTA agencies, payers and policy-makers attend or speak, based on the organiser's programme and speaker lists.</dd>
          <dt>Market fit</dt><dd>How well those decision-makers match our priority EMEA and Asian markets.</dd>
          <dt>Visibility, Abstract window</dt><dd>As above.</dd>
        </dl>
        <p>Included: meetings where HTA bodies and payers take part (ISPOR, HTAi, DIA Europe), DIA Japan (mainly regulatory, but the main industry–authority meeting there), national health economics meetings in priority markets, the global iHEA congress, and two commercial pricing &amp; access meetings (World EPA, ACCESS Forum), marked <span class="tag comm">Commercial</span>. National academic study groups (HESG, lolaHESG, NHESG and others) and vendor-run summits are listed under Also checked, not ranked on the Overview. The team plan and budget count both lists together.</p>

        <h2>Date status</h2>
        <dl class="def">
          <dt>${dateStatus({ status: "confirmed" })}</dt><dd>Dates published by the organiser or its official calendar.</dd>
          <dt>${dateStatus({ status: "partial" })}</dt><dd>Dates from exhibitor, hotel or society calendars. Usually right; confirm before booking.</dd>
          <dt>${dateStatus({ status: "estimated" })}</dt><dd>Not announced. The month follows past editions. Estimated meetings never count as clashes.</dd>
        </dl>

        <h2>Abstract deadline</h2>
        <dl class="def">
          <dt>${abstractBlock({ abstract: { deadline: "2099-01-01" } }, true).replace(/Closes[^<]*/, "Closes …").replace(/<span class="ab-s">.*?<\/span>/, "")}</dt><dd>Confirmed deadline still ahead.</dd>
          <dt>${abstractBlock({ abstract: { status: "expected", approx: "2099-04-15" } }, true).replace(/~[^<]*/, "~month").replace(/<span class="ab-s">.*?<\/span>/, "")}</dt><dd>Not published yet; month estimated from last year's call.</dd>
          <dt>${abstractBlock({ abstract: { deadline: "2000-01-01" } }, true).replace(/Closed[^<]*/, "Closed").replace(/<span class="ab-s">.*?<\/span>/, "")}</dt><dd>Deadline passed; attend only.</dd>
          <dt>${abstractBlock({}, true)}</dt><dd>No call or pattern found yet.</dd>
        </dl>

        <h2>Registration fees</h2>
        <p>Fees show the rate a pharma company employee pays for full, in-person attendance without a booth: the Industry, Corporate, Commercial or Trade delegate category. When a meeting has no such category, the standard non-member rate is shown and marked. If the ${D.year} prices are not out yet, last year's prices are shown with their year. Euro amounts are approximate (ECB rates of ${esc(fmtDay((FD.fx || {}).date || "2026-11-13", true))}).</p>
        <p>Fees are checked by hand on the organisers' registration pages and kept in <code>web/data/fees.js</code>, with the date each one was last checked. Fees last reviewed ${esc(fmtDay(FD.lastRun || "2026-11-13", true))}.</p>

        <h2>Keeping it current</h2>
        <ol>
          <li>Edit <code>data/conferences.js</code> on GitHub: update dates, set <code>status</code>, add the source link and today's date in <code>verified</code>.</li>
          <li>A weekly GitHub Action checks every link and lists entries not verified in 90 days.</li>
          <li>Picks, costs and weights stay in each person's browser unless the team Worker is connected.</li>
        </ol>
        <p>Always confirm dates and deadlines on the organiser's site before booking travel or committing to an abstract.</p>
      </div></section>`;
  }

  // ---- drawer ----
  function drawer() {
    const c = BY_ID[state.open];
    if (!c) return "";
    const s = dimScores(c), total = score(c);
    const ai = abstractInfo(c);
    const cw = W(lensOf(c));
    const bars = dimsOf(lensOf(c)).map(([k, label]) => `<div class="bar-row"><span>${label}${cw[k] === 0 ? " (off)" : ""}</span><span class="bar"><i style="width:${(s[k] / 5 * 100).toFixed(0)}%"></i></span><output>${Math.round(s[k] * 10) / 10}</output></div>`).join("");
    const seg = CHOICES.map(([k, v]) => `<button type="button" data-action="pick" data-id="${c.id}" data-choice="${k}" aria-pressed="${pick(c.id) === k}">${v}</button>`).join("");
    const keyd = (c.keydates || []).map(k => `<dt>${esc(k.label)}</dt><dd>${esc(fmtDay(k.date, true))}</dd>`).join("");
    const absTxt = ai.key === "open" ? `Closes ${fmtDay(ai.date, true)} (${ai.n} days)` : ai.key === "closed" ? `Closed ${fmtDay(ai.date, true)}` : ai.key === "expected" ? `≈ ${MONTHS[dt(ai.date).getMonth()]} ${dt(ai.date).getFullYear()} (estimated)` : "Not announced";
    const others = dated(c) ? LIST.filter(o => o.id !== c.id && overlaps(c, o)) : [];
    const tv = teamFor(c.id);
    return `
      <div class="scrim" data-action="close"></div>
      <aside class="drawer r-${slug(c.region)}" role="dialog" aria-modal="true" aria-labelledby="dr-title">
        <div class="drawer-head">
          <div class="eyebrow">${regionDot(c.region)} ${esc(scopeLabel(c))} · ${esc(TYPES[c.type])}${c.commercial ? " · Commercial event" : ""}</div>
          <h2 id="dr-title">${esc(c.short)}</h2>
          <div class="full">${esc(c.name)}</div>
          <button type="button" class="btn ghost drawer-close" data-action="close" aria-label="Close details">Close</button>
        </div>
        <div class="drawer-body">
          <div class="drawer-sum">${ring(total, true)}
            <div class="ab"><span class="ab-k">Dates</span><span class="ab-v">${esc(fmtRange(c))}</span><span class="ab-s">${dateStatus(c)}</span></div>
            ${abstractBlock(c)}</div>
          ${others.length ? `<div><span class="pill clash">Overlaps ${esc(others.map(o => o.short).join(", "))}</span></div>` : ""}
          <div><h3>My plan</h3><div class="seg" role="group" aria-label="My plan">${seg}</div>
            <div style="margin-top:10px"><label class="field-label" for="note">Note</label><textarea id="note" class="input" data-action="note" data-id="${c.id}" placeholder="Who should go, what to present, budget line…">${esc((state.picks[c.id] || {}).note || "")}</textarea></div>
          </div>
          ${feeSection(c)}
          <div><h3>Details</h3>
            <dl class="facts">
              <dt>Dates</dt><dd>${esc(fmtRange(c))}</dd>
              <dt>Where</dt><dd>${esc(place(c))}${c.venue ? "<br><span class=\"m\">" + esc(c.venue) + "</span>" : ""}</dd>
              <dt>Organiser</dt><dd>${esc(c.organizer)}</dd>
              <dt>Scope</dt><dd>${esc(scopeLabel(c))} · ${esc(c.region)}</dd>
              <dt>Type</dt><dd>${esc(TYPES[c.type])}</dd>
              <dt>Abstracts</dt><dd>${esc(absTxt)}${c.abstract && c.abstract.note ? "<br><span class=\"m\">" + esc(c.abstract.note) + "</span>" : ""}</dd>
              ${keyd}
              ${c.type === "heor" ? "" : `<dt>Areas</dt><dd><div class="chips">${areaTags(c)}</div></dd>`}
            </dl>
          </div>
          <div><h3>Why it matters</h3><p style="margin:0">${esc(c.why || "")}</p>${c.notes ? `<p class="m" style="margin:8px 0 0">${esc(c.notes)}</p>` : ""}</div>
          <div><h3>Score breakdown</h3><div class="bars">${bars}</div></div>
          ${API ? `<div><h3>Team</h3>${tv.length ? tv.map(v => `<div class="m">${figName(v.name)}: ${esc((CHOICES.find(k => k[0] === v.choice) || ["", v.choice])[1])}${v.out ? " · moved out by admin" : ""}${v.note ? " · " + esc(v.note) : ""}</div>`).join("") : '<div class="m">No votes yet.</div>'}</div>` : ""}
          <div><h3>Sources</h3>
            <div class="src"><a href="${esc(c.url)}" target="_blank" rel="noopener">Official site</a>${(c.sources || []).map(u => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\//, "").slice(0, 70))}</a>`).join("")}</div>
            <div class="m" style="margin-top:6px">Checked ${esc(fmtDay(c.verified, true))}</div>
          </div>
        </div>
      </aside>`;
  }

  // ---- render ----
  const route = () => { const h = location.hash.replace("#", ""); return VIEWS.includes(h) ? h : "overview"; };

  let lastView = null, lastOpen = null;
  const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- name prompt ----
  const needName = () => !!API && !state.me;
  function nameBanner() {
    if (!needName()) return "";
    return `<section class="panel name-banner">
      <div><b>Start here: add your name</b><span>Your Attend / Submit picks are shared with the team plan under this name, so everyone sees who goes where.</span></div>
      <div class="name-form"><input id="name-banner-input" class="input" placeholder="Your first name" maxlength="40" data-action="name-enter"><button type="button" class="btn primary" data-action="save-name" data-src="name-banner-input">Save</button></div>
    </section>`;
  }
  function nameModal() {
    if (!state.askName) return "";
    return `<div class="scrim anim" data-action="name-later"></div>
      <div class="name-modal anim" role="dialog" aria-modal="true" aria-labelledby="nm-title">
        <h2 id="nm-title">${state.me ? "Change your name" : "What's your name?"}</h2>
        <p>Your picks are shared with the team plan under this name. Use the same name on every device.</p>
        <input id="name-modal-input" class="input" placeholder="Your first name" maxlength="40" value="${esc(state.me)}" data-action="name-enter">
        <div class="btn-row"><button type="button" class="btn primary" data-action="save-name" data-src="name-modal-input">Save</button><button type="button" class="btn ghost" data-action="name-later">${state.me ? "Cancel" : "Later"}</button>${state.me ? '<button type="button" class="btn ghost danger" data-action="remove-name">Remove my name</button>' : ""}</div>
      </div>`;
  }
  const boardHas = name => Object.values(state.team || {}).some(t => Object.keys(t).some(n => n.toLowerCase() === name.toLowerCase()));
  async function renameOnBoard(from, to) {
    if (!API || !from) return;
    try {
      const r = await fetch(API + "/votes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ rename: { from, to } }) });
      if (r.status === 409) { state.me = from; store.set("me", from); toast(`"${to}" is already used by someone on the team plan. Your name stays ${from}.`); return false; }
      if (r.status === 423) { state.me = from; store.set("me", from); lockedToast(); return false; }
      if (!r.ok) throw new Error(r.status);
      takeReply(await r.json());
      syncMine(false);
    } catch (e) { toast("Could not update the team board. Try again in a moment."); }
  }
  async function saveName(val) {
    val = String(val || "").trim().slice(0, 40);
    if (!val) { if (state.me) removeName(); return; }
    const old = state.me;
    state.askName = false;
    if (val === old) { render(); return; }
    // while locked nothing is sent: switching name only changes whose picks this browser shows
    if (isLocked()) { state.me = val; store.set("me", val); adoptBoard(); render(); toast(`Showing the plan as ${val}. The list is locked, so nothing on the board changed.`); return; }
    // renaming onto a name someone already uses would merge two people's picks
    if (old && val.toLowerCase() !== old.toLowerCase() && boardHas(val)) { state.askName = true; render(); toast(`"${val}" is already used by someone on the team plan. Pick a different name.`); return; }
    state.me = val; store.set("me", val);
    if (old && (await renameOnBoard(old, val)) === false) { render(); return; }
    Object.keys(state.picks).forEach(id => BY_ID[id] && pick(id) && pushVote(id));
    render();
    toast(old ? `Name changed to ${val}. Your picks moved with it.` : `Thanks, ${val}. Your picks now count in the team plan.`);
  }
  async function removeName() {
    const old = state.me;
    if (!old) return;
    if (isLocked()) { lockedToast(); return; }
    if (!confirm(`Remove "${old}" and take its picks off the team plan? Your picks stay in this browser.`)) return;
    state.me = ""; store.set("me", ""); state.askName = false;
    await renameOnBoard(old, "");
    render();
    toast(`"${old}" removed from the team plan.`);
  }

  function render() {
    const v = route();
    const html = { overview: viewOverview, timeline: viewTimeline, explore: viewExplore, deadlines: viewDeadlines, shortlist: viewShortlist, method: viewMethod }[v]();
    const active = document.activeElement;
    const keep = active && active.id ? { id: active.id, s: active.selectionStart, e: active.selectionEnd } : null;
    const main = document.getElementById("view");
    const entering = v !== lastView;

    // FLIP: remember where rows were
    const before = {};
    if (!entering && !reduced) main.querySelectorAll("[data-flip]").forEach(el => { before[el.dataset.flip] = el.getBoundingClientRect().top; });

    main.innerHTML = nameBanner() + (["overview", "timeline", "explore", "deadlines"].includes(v) ? lensBar() : "") + html;
    document.getElementById("modal-root").innerHTML = nameModal() + adminModal();
    const chip = document.getElementById("me-chip");
    if (chip) {
      chip.hidden = !API;
      chip.classList.toggle("empty", !state.me);
      chip.innerHTML = state.me ? `<span class="av">${esc(state.me.slice(0, 1).toUpperCase())}</span>${esc(state.me)}` : "Add your name";
      chip.title = state.me ? "Change the name shown on the team plan" : "Add your name so your picks count for the team";
    }
    if (state.askName && !(active && active.id === "name-modal-input")) setTimeout(() => { const i = document.getElementById("name-modal-input"); if (i) i.focus(); }, 30);
    if (state.askAdmin && !(active && active.id === "admin-input")) setTimeout(() => { const i = document.getElementById("admin-input"); if (i) i.focus(); }, 30);
    document.getElementById("drawer-root").innerHTML = drawer();
    if (state.open && state.open !== lastOpen) document.querySelectorAll(".drawer, .scrim").forEach(el => el.classList.add("anim"));
    lastOpen = state.open;

    if (entering) {
      main.querySelectorAll(".panel, .tile, .page-head, .reveal").forEach((el, i) => { el.classList.add("reveal"); el.style.setProperty("--i", Math.min(i, 14)); });
      main.querySelectorAll(".rank .ring").forEach((el, i) => el.style.setProperty("--i", i));
      main.querySelectorAll(".tl-bar").forEach((el, i) => el.style.setProperty("--i", Math.min(i, 40)));
      main.classList.remove("entering"); void main.offsetWidth; main.classList.add("entering");
      clearTimeout(render.t); render.t = setTimeout(() => main.classList.remove("entering"), 1800);
      if (!reduced) countUp(main);
      lastView = v;
    } else if (!reduced) {
      main.querySelectorAll("[data-flip]").forEach(el => {
        const was = before[el.dataset.flip];
        if (was == null) return;
        const dy = was - el.getBoundingClientRect().top;
        if (Math.abs(dy) > 1) el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.75,.15,1)" });
      });
    }

    document.querySelectorAll(".nav a").forEach(a => a.setAttribute("aria-current", a.getAttribute("href") === "#" + v ? "page" : "false"));
    moveInk();
    const n = goingIds().length;
    document.getElementById("nav-count").textContent = n ? n : "";
    document.getElementById("nav-count").hidden = !n;
    if (keep) {
      const el = document.getElementById(keep.id);
      if (el) { el.focus({ preventScroll: true }); try { if (keep.s != null) el.setSelectionRange(keep.s, keep.e); } catch (e) { /* not a text input */ } }
    }
  }

  function moveInk() {
    const ink = document.querySelector(".nav-ink"), a = document.querySelector('.nav a[aria-current="page"]');
    if (!ink || !a) return;
    ink.style.left = a.offsetLeft + "px"; ink.style.width = a.offsetWidth + "px";
    ink.style.top = a.offsetTop + "px"; ink.style.height = a.offsetHeight + "px";
  }

  function countUp(root) {
    root.querySelectorAll("[data-count]").forEach(el => {
      const to = Number(el.dataset.count), t0 = performance.now(), dur = 900;
      if (!to) return;
      const step = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  window.addEventListener("resize", moveInk);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveInk);

  function toast(msg) {
    const t = document.createElement("div");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  function download(name, text, type) {
    try {
      const url = URL.createObjectURL(new Blob([text], { type }));
      const a = document.createElement("a");
      a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) { /* sandboxed viewers block downloads */ }
    state.copyText = text;
    render();
    toast("If no file appears, copy the text shown below.");
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast("Copied"); }
    catch (e) { state.copyText = text; render(); toast("Copy blocked here; select the text below."); }
  }

  // ---- events ----
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const a = el.dataset.action, id = el.dataset.id;
    if (a === "open") { state.open = id; render(); const d = document.querySelector(".drawer-close"); if (d) d.focus(); }
    else if (a === "close") { const last = state.open; state.open = null; render(); const b = document.querySelector(`[data-action="open"][data-id="${last}"]`); if (b) b.focus(); }
    else if (a === "toggle") {
      const g = el.dataset.group, v = el.dataset.value;
      const set = g === "focus" ? state.focus : state.filters[g];
      set.has(v) ? set.delete(v) : set.add(v);
      if (g === "focus") store.set("focus", [...state.focus]);
      render();
    }
    else if ((a === "pick" || a === "unpick") && isLocked()) lockedToast();
    else if (a === "pick") { setPick(id, el.dataset.choice); render(); }
    else if (a === "unpick") { const p = state.picks[id] || {}; delete p.choice; if (!p.note) delete state.picks[id]; store.set("picks", state.picks); pushVote(id); render(); }
    else if (a === "reset-prio") {
      if (state.lens === "hta") { state.weightsHta = Object.assign({}, LENSES.hta.weights); store.set("weightsHta", state.weightsHta); }
      else {
        state.weights = Object.assign({}, LENSES.eye.weights, C.weights);
        state.focus = new Set(C.focusAreas || []);
        store.set("weights", state.weights); store.set("focus", [...state.focus]);
      }
      render();
    }
    else if (a === "lens") { if (state.lens !== el.dataset.value) { state.lens = el.dataset.value; store.set("lens", state.lens); render(); } }
    else if (a === "clear-filters") { state.filters = { q: "", regions: new Set(), types: new Set(), areas: new Set(), hideEstimated: false }; render(); }
    else if (a === "dl-ics") download("eye-congresses-" + D.year + ".ics", buildICS(), "text/calendar");
    else if (a === "dl-csv") download("eye-congresses-" + D.year + ".csv", buildCSV(), "text/csv");
    else if (a === "copy-summary") copy(buildSummary());
    else if (a === "save-name") { const i = document.getElementById(el.dataset.src); if (i) saveName(i.value); }
    else if (a === "ask-name") { state.askName = true; render(); }
    else if (a === "name-later") { state.askName = false; render(); }
    else if (a === "remove-name") removeName();
    else if (a === "ask-admin") { state.askAdmin = true; render(); }
    else if (a === "admin-later") { state.askAdmin = false; render(); }
    else if (a === "unlock-admin") { const i = document.getElementById("admin-input"); unlockAdmin(i ? i.value : ""); }
    else if (a === "exit-admin") { setAdmin(""); render(); }
    else if (a === "admin-remove") adminRemove(el.dataset.name, el.dataset.id);
    else if (a === "admin-out" || a === "admin-in") adminMove(a.slice(6), el.dataset.name, el.dataset.id);
    else if (a === "admin-lock" || a === "admin-unlock") adminLock(a === "admin-lock");
    else if (a === "admin-add") adminAdd();
    else if (a === "admin-figures") adminFigures();
    else if (a === "show-copy") { state.copyText = el.dataset.kind === "ics" ? buildICS() : buildCSV(); render(); }
  });

  document.addEventListener("input", e => {
    const el = e.target, a = el.dataset.action;
    if (a === "weight") {
      W(state.lens)[el.dataset.key] = Number(el.value);
      store.set(state.lens === "hta" ? "weightsHta" : "weights", W(state.lens)); render();
    }
    else if (a === "search") { state.filters.q = el.value; render(); }
    else if (a === "cost") { state.costs[el.dataset.id] = el.value; store.set("costs", state.costs); }
    else if (a === "note") { const id = el.dataset.id; state.picks[id] = Object.assign({}, state.picks[id], { note: el.value }); store.set("picks", state.picks); }
  });

  document.addEventListener("change", e => {
    const el = e.target, a = el.dataset.action;
    if (["pick-select", "note", "cost"].includes(a) && isLocked()) { adoptBoard(); lockedToast(); render(); return; }
    if (a === "pick-select") { const id = el.dataset.id; state.picks[id] = Object.assign({}, state.picks[id], { choice: el.value }); if (!el.value && !state.picks[id].note) delete state.picks[id]; store.set("picks", state.picks); pushVote(id); render(); }
    else if (a === "sort") { state.sort = el.value; render(); }
    else if (a === "hide-est") { state.filters.hideEstimated = el.checked; render(); }
    else if (a === "ics-deadlines") { state.icsDeadlines = el.checked; }
    else if (a === "cost") { if (pick(el.dataset.id)) pushVote(el.dataset.id); render(); }
    else if (a === "note") pushVote(el.dataset.id);
  });

  document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches("details.prio-box")) state.prioOpen = e.target.open; }, true);

  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.dataset && e.target.dataset.action === "name-enter") { saveName(e.target.value); return; }
    if (e.key === "Enter" && e.target.dataset && e.target.dataset.action === "admin-enter") { unlockAdmin(e.target.value); return; }
    if (e.key === "Escape" && state.askName) { state.askName = false; render(); return; }
    if (e.key === "Escape" && state.askAdmin) { state.askAdmin = false; render(); return; }
    if (e.key === "Escape" && state.open) { state.open = null; render(); }
  });
  window.addEventListener("hashchange", () => { state.copyText = null; render(); window.scrollTo(0, 0); });

  render();
  loadTeam();

  // exposed for tests
  window.__compass = { score, dimScores, abstractInfo, overlaps, clashes, fmtRange, state };
})();
