// Carry: a patient-held health passport. No server, no account. Records live in this browser.
// Prototype for Zura Hack: Beta Edition. Not medical advice. Use synthetic data only.

const STORE_KEY = "carry.v1";
const DAY_MS = 86_400_000;
const MAX_QR_BYTES = 1800;

import { LANGS, getLang, setLang, t, TESTS, DEFAULT_DAYS, COMMON, testName, testIdFor } from "./i18n.js";

const TYPE_IDS = ["lab", "scan", "rx", "vacc", "visit"];
const typeLabel = (type) => t(`type_${type}`);

// ---------- helpers ----------
const view = document.getElementById("view");
const toastEl = document.getElementById("toast");

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, "");
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  }
  return el;
}

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function today() { return new Date().toISOString().slice(0, 10); }
function daysAgo(iso) { return Math.floor((Date.now() - new Date(iso + "T12:00:00").getTime()) / DAY_MS); }
function isoDaysBack(n) { return new Date(Date.now() - n * DAY_MS).toISOString().slice(0, 10); }
function niceDate(iso) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });
}
function ago(iso) {
  const d = daysAgo(iso);
  if (d <= 0) return t("ago_today");
  if (d === 1) return t("ago_1");
  if (d < 60) return t("ago_days", { n: d });
  return t("ago_months", { n: Math.round(d / 30) });
}

function tidOf(r) { return r.tid ?? testIdFor(r.name); }
function displayName(r) { const id = tidOf(r); return id ? testName(id) : r.name; }
function windowFor(r) { const id = tidOf(r); return id ? TESTS[id].days : DEFAULT_DAYS; }

// Synthetic patient. Not a real person.
function sampleState() {
  const mk = (type, name, back, facility, result) => ({ id: crypto.randomUUID(), type, name, tid: testIdFor(name), date: isoDaysBack(back), facility, result, photo: null });
  return {
    name: "Amaka (sample)",
    demo: true,
    records: [
      mk("lab", "Malaria test", 9, "Ikeja Primary Health Centre", "Positive. Treated with ACT."),
      mk("lab", "Full blood count", 40, "Ikeja Primary Health Centre", "Haemoglobin 10.8 g/dL (mildly low)."),
      mk("scan", "Chest X-ray", 20, "Lagos General Hospital", "No active disease reported."),
      mk("rx", "Ferrous sulphate", 38, "Ikeja Primary Health Centre", "200 mg twice daily for 3 months."),
      mk("lab", "Lipid profile", 200, "Ikeja Primary Health Centre", "Total cholesterol 4.9 mmol/L."),
      mk("lab", "Hepatitis B surface antigen", 330, "Surulere Medical Laboratory", "Negative."),
      mk("vacc", "Hepatitis B vaccine, dose 2", 150, "Ikeja Primary Health Centre", "Dose 3 due in 6 months."),
      mk("visit", "General check-up", 12, "Ikeja Primary Health Centre", "Advised rest and fluids. Review in 2 weeks."),
    ],
  };
}

// ---------- storage ----------
function load() {
  const raw = localStorage.getItem(STORE_KEY);
  if (!raw) {
    const seeded = sampleState();
    save(seeded);
    return seeded;
  }
  return JSON.parse(raw);
}
function save(state) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
}

// ---------- photo ----------
function shrinkPhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 720 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", 0.6));
    };
    img.onerror = () => reject(new Error(t("err_image")));
    img.src = URL.createObjectURL(file);
  });
}

// ---------- share link (the data travels inside the link, nothing is uploaded) ----------
function encodeSummary(name, records) {
  const payload = { n: name, r: records.map((r) => [r.type, displayName(r), r.date, r.facility, r.result]) };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}
function decodeSummary(code) {
  const b64 = code.replaceAll("-", "+").replaceAll("_", "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  const p = JSON.parse(new TextDecoder().decode(bytes));
  if (typeof p.n !== "string" || !Array.isArray(p.r)) throw new Error("This summary link is damaged.");
  return { name: p.n, records: p.r.map(([type, name, date, facility, result]) => ({ type, name, date, facility, result })) };
}
function summaryUrl(code) {
  return `${location.origin}${location.pathname}#/s/${code}`;
}

// ---------- screens ----------
function recordsScreen(state) {
  const frag = h("div");
  if (state.demo) {
    frag.append(h("div", { class: "note demo" },
      h("p", {}, h("strong", {}, `${t("demo_title")} `), t("demo_body")),
      h("button", { class: "ghost", onclick: () => startFresh() }, t("demo_start")),
    ));
  } else {
    frag.append(h("div", { class: "note" }, t("private_note")));
  }
  frag.append(h("h2", {}, state.name ? t("passport_of", { name: state.name }) : t("my_passport")));
  if (state.records.length) frag.append(dashboard(state));

  frag.append(h("details", { class: "card add", open: !state.records.length }, h("summary", {}, t("add_record")), addForm(state)));

  if (!state.records.length) {
    frag.append(
      h("div", { class: "card empty" },
        h("h3", {}, t("empty_title")),
        h("p", { class: "muted" }, t("empty_body")),
        h("button", { class: "ghost", onclick: () => loadSample() }, t("empty_try")),
      ),
    );
    return frag;
  }

  const sorted = [...state.records].sort((a, b) => b.date.localeCompare(a.date));
  for (const r of sorted) {
    frag.append(
      h("div", { class: `card rec t-${r.type}` },
        h("div", {}, h("div", { class: "tag" }, typeLabel(r.type)), h("h3", {}, displayName(r))),
        h("button", { class: "danger", "aria-label": t("delete_named", { name: displayName(r) }), onclick: () => removeRecord(state, r.id) }, t("delete")),
        h("div", { class: "muted" }, `${niceDate(r.date)} (${ago(r.date)}) · ${r.facility}`),
        h("span"),
        r.result ? h("div", { class: "result" }, r.result) : null,
        r.photo ? h("img", { src: r.photo, alt: t("photo_of", { name: displayName(r) }) }) : null,
      ),
    );
  }
  frag.append(h("button", { class: "ghost", onclick: () => clearAll() }, t("remove_all")));
  return frag;
}

function dashboard(state) {
  const tests = state.records.filter((r) => r.type === "lab" || r.type === "scan");
  const latest = new Map();
  for (const r of [...tests].sort((a, b) => b.date.localeCompare(a.date))) {
    const k = tidOf(r) ?? r.name.toLowerCase();
    if (!latest.has(k)) latest.set(k, r);
  }
  const fresh = [...latest.values()]
    .map((r) => ({ r, left: windowFor(r) - daysAgo(r.date) }))
    .filter((x) => x.left >= 0)
    .sort((a, b) => a.left - b.left);
  const newest = [...state.records].sort((a, b) => b.date.localeCompare(a.date))[0];
  const tile = (value, label) => h("div", { class: "tile" }, h("div", { class: "tile-n" }, value), h("div", { class: "tile-l" }, label));
  const box = h("section", { class: "card dash" },
    h("div", { class: "tiles" },
      tile(String(state.records.length), t("tile_records")),
      tile(String(fresh.length), t("tile_fresh")),
      tile(newest ? ago(newest.date) : "-", t("tile_last")),
    ),
  );
  if (fresh.length) {
    box.append(
      h("h3", { class: "dash-h" }, t("dash_hold")),
      h("p", { class: "muted" }, t("dash_hold_sub")),
      h("div", { class: "chips" }, fresh.map(({ r, left }) =>
        h("span", { class: "chip" }, displayName(r), h("small", {}, left === 0 ? t("last_day") : t("days_left", { n: left })))),
      ),
    );
  } else {
    box.append(h("p", { class: "muted" }, t("dash_none")));
  }
  return box;
}

function addForm(state) {
  const name = h("input", { id: "f-name", placeholder: t("ph_name"), autocomplete: "off" });
  const type = h("select", { id: "f-type" }, TYPE_IDS.map((v) => h("option", { value: v }, typeLabel(v))));
  const date = h("input", { id: "f-date", type: "date", value: today(), max: today() });
  const facility = h("input", { id: "f-fac", placeholder: t("ph_where") });
  const result = h("textarea", { id: "f-res", rows: "2", placeholder: t("ph_result") });
  const photo = h("input", { id: "f-photo", type: "file", accept: "image/*" });
  const error = h("p", { class: "err", hidden: true, role: "alert" });

  const form = h("form", { novalidate: true },
    h("p", { class: "muted" }, t("quick_add")),
    h("div", { class: "chips" }, COMMON.map((id) =>
      h("button", { type: "button", class: "chip-btn", onclick: () => { type.value = TESTS[id].type; name.value = testName(id); name.focus(); } }, testName(id)))),
    h("label", { for: "f-type" }, t("f_what")), type,
    h("label", { for: "f-name" }, t("f_name")), name,
    h("div", { class: "row" },
      h("div", {}, h("label", { for: "f-date" }, t("f_date")), date),
      h("div", {}, h("label", { for: "f-fac" }, t("f_where")), facility),
    ),
    h("label", { for: "f-res" }, t("f_result")), result,
    h("label", { for: "f-photo" }, t("f_photo")), photo,
    error,
    h("p"),
    h("button", { type: "submit" }, t("f_save")),
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    error.hidden = true;
    try {
      if (!name.value.trim() || !facility.value.trim() || !date.value) throw new Error(t("err_fill"));
      state.records.push({
        id: crypto.randomUUID(),
        type: type.value,
        name: name.value.trim(),
        tid: testIdFor(name.value),
        date: date.value,
        facility: facility.value.trim(),
        result: result.value.trim(),
        photo: photo.files[0] ? await shrinkPhoto(photo.files[0]) : null,
      });
      save(state);
      toast(t("saved_toast"));
      render();
    } catch (err) {
      error.textContent = err.name === "QuotaExceededError" ? t("err_quota") : err.message;
      error.hidden = false;
    }
  });
  return form;
}

function removeRecord(state, id) {
  state.records = state.records.filter((r) => r.id !== id);
  save(state);
  render();
}
function clearAll() {
  if (!confirm(t("confirm_remove_all"))) return;
  save({ name: "", demo: false, records: [] });
  render();
}
function loadSample() {
  save(sampleState());
  toast(t("sample_loaded"));
  render();
}
function startFresh() {
  if (!confirm(t("confirm_fresh"))) return;
  save({ name: "", demo: false, records: [] });
  render();
}

function checkScreen(state) {
  const frag = h("div");
  const out = h("div", { "aria-live": "polite" });
  const pick = h("input", { id: "c-test", placeholder: t("check_ph"), autocomplete: "off" });

  function run() {
    out.replaceChildren();
    const q = pick.value.trim().toLowerCase();
    if (!q) return;
    const id = testIdFor(pick.value);
    const matches = state.records
      .filter((r) => r.type !== "rx" && (id ? tidOf(r) === id : displayName(r).toLowerCase().includes(q)))
      .sort((a, b) => b.date.localeCompare(a.date));
    if (!matches.length) {
      out.append(h("div", { class: "card" }, h("h3", {}, t("no_result_title")), h("p", {}, t("no_result_body"))));
      return;
    }
    const last = matches[0];
    const windowDays = windowFor(last);
    const recent = daysAgo(last.date) <= windowDays;
    out.append(h("div", { class: `card ${recent ? "warn" : "ok"}` },
      h("h3", {}, recent ? t("stop_title") : t("older_title")),
      h("p", {}, t("line_found", { name: displayName(last), date: niceDate(last.date), ago: ago(last.date), where: last.facility })),
      last.result ? h("p", {}, t("result_prefix", { r: last.result })) : null,
      h("p", {}, recent ? t("advice_recent", { n: windowDays }) : t("advice_old", { n: windowDays })),
      h("p", { class: "muted" }, t("guide_only")),
    ));
  }
  pick.addEventListener("input", run);

  frag.append(
    h("h2", {}, t("check_title")),
    h("p", { class: "muted" }, t("check_sub")),
    h("div", { class: "card" },
      h("label", { for: "c-test" }, t("check_label")), pick,
      h("p", { class: "muted pad" }, t("check_common")),
      h("div", { class: "chips" }, COMMON.map((id) =>
        h("button", { type: "button", class: "chip-btn", onclick: () => { pick.value = testName(id); run(); } }, testName(id)))),
    ),
    out,
  );
  return frag;
}

function shareScreen(state) {
  const frag = h("div");
  frag.append(h("h2", {}, t("share_title")), h("p", { class: "muted" }, t("share_sub")));
  if (!state.records.length) {
    frag.append(h("div", { class: "card" }, t("share_need")));
    return frag;
  }
  const sorted = [...state.records].sort((a, b) => b.date.localeCompare(a.date));
  const checks = new Map();
  const nameIn = h("input", { id: "s-name", value: state.name, placeholder: t("share_name_ph") });
  const box = h("div", { class: "card" }, h("h3", {}, t("share_choose")));
  for (const r of sorted) {
    const cb = h("input", { type: "checkbox", id: `s-${r.id}`, checked: true });
    checks.set(r.id, cb);
    box.append(h("div", { class: "pick" }, cb, h("label", { for: `s-${r.id}` }, `${displayName(r)} · ${niceDate(r.date)}`)));
  }
  const out = h("div", { "aria-live": "polite" });
  const go = h("button", { type: "button" }, t("share_make"));
  go.addEventListener("click", () => {
    out.replaceChildren();
    try {
      const name = nameIn.value.trim();
      if (!name) throw new Error(t("err_name"));
      const chosen = sorted.filter((r) => checks.get(r.id).checked);
      if (!chosen.length) throw new Error(t("err_choose"));
      state.name = name;
      save(state);
      const code = encodeSummary(name, chosen);
      if (code.length > MAX_QR_BYTES) throw new Error(t("err_toomany"));
      const url = summaryUrl(code);
      const qr = qrcode(0, "L");
      qr.addData(url);
      qr.make();
      const qrBox = h("div", { class: "qr" });
      qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); // library output, no user text
      const wa = h("a", { class: "btn wa", href: `https://wa.me/?text=${encodeURIComponent(t("wa_text", { name, url }))}`, target: "_blank", rel: "noopener" }, t("wa_btn"));
      const copy = h("button", { class: "ghost", type: "button" }, t("copy_btn"));
      copy.addEventListener("click", async () => { await navigator.clipboard.writeText(url); toast(t("copied")); });
      const open = h("a", { class: "btn ghost", href: url }, t("preview_btn"));
      out.append(h("div", { class: "card", id: "s-ready" },
        h("h3", {}, t("ready_title")),
        qrBox,
        h("p"),
        h("div", { class: "row" }, wa, copy, open),
        h("p", { class: "muted" }, t("share_warn")),
      ));
      document.getElementById("s-ready").scrollIntoView({ block: "start" });
    } catch (e) {
      out.append(h("div", { class: "card err", role: "alert" }, e.message));
    }
  });
  frag.append(h("div", { class: "card" }, h("label", { for: "s-name" }, t("share_name_label")), nameIn), box, go, h("p"), out);
  return frag;
}

function summaryScreen(code) {
  document.body.classList.add("summary");
  const frag = h("div");
  try {
    const s = decodeSummary(code);
    const rows = s.records.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    frag.append(
      h("div", { class: "note" }, t("sum_note")),
      h("h2", {}, t("sum_title", { name: s.name })),
      h("div", { class: "card" },
        h("table", {},
          h("thead", {}, h("tr", {}, ["th_date", "th_item", "th_where", "th_result"].map((k) => h("th", {}, t(k))))),
          h("tbody", {}, rows.map((r) => h("tr", {},
            h("td", {}, /^\d{4}-\d{2}-\d{2}$/.test(r.date) ? niceDate(r.date) : String(r.date)),
            h("td", {}, `${TYPE_IDS.includes(r.type) ? typeLabel(r.type) : t("type_item")}: ${r.name}`),
            h("td", {}, r.facility),
            h("td", {}, r.result || "-"),
          ))),
        ),
      ),
      h("div", { class: "row noprint" },
        h("button", { onclick: () => window.print() }, t("print_btn")),
        h("a", { class: "btn ghost", href: "#/records" }, t("open_carry")),
      ),
    );
  } catch (e) {
    frag.append(h("div", { class: "card err", role: "alert" }, t("sum_damaged")));
  }
  return frag;
}

// ---------- chrome: language switcher, titles, tabs ----------
function renderChrome() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.title = t("title");
  document.getElementById("tagline").textContent = t("tagline");
  document.querySelectorAll("#tabs a").forEach((a) => { a.textContent = t(`tab_${a.dataset.tab}`); });
  const sel = document.getElementById("lang");
  sel.setAttribute("aria-label", t("lang_label"));
  if (!sel.options.length) {
    for (const [code, label] of Object.entries(LANGS)) sel.append(h("option", { value: code }, label));
    sel.addEventListener("change", () => { setLang(sel.value); render(); });
  }
  sel.value = lang;
}

// ---------- router ----------
function render() {
  renderChrome();
  const state = load();
  const hash = location.hash || "#/records";
  document.body.classList.remove("summary");
  let node;
  let tab = "records";
  if (hash.startsWith("#/s/")) node = summaryScreen(hash.slice(4));
  else if (hash === "#/check") { node = checkScreen(state); tab = "check"; }
  else if (hash === "#/share") { node = shareScreen(state); tab = "share"; }
  else node = recordsScreen(state);
  view.replaceChildren(node);
  document.querySelectorAll("#tabs a").forEach((a) => {
    if (a.dataset.tab === tab && !hash.startsWith("#/s/")) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}
window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
render();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
