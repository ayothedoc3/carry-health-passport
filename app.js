// Carry: a patient-held health passport. No server, no account. Records live in this browser.
// Prototype for Zura Hack: Beta Edition. Not medical advice. Use synthetic data only.

const STORE_KEY = "carry.v1";
const DAY_MS = 86_400_000;
const MAX_QR_BYTES = 1800;

// General guide for "recent enough to reuse". A prototype assumption, not clinical guidance.
const TEST_WINDOWS = {
  "Malaria test": 14,
  "Typhoid (Widal) test": 14,
  "Pregnancy test": 14,
  "Full blood count": 30,
  "Fasting blood sugar": 30,
  "Urinalysis": 30,
  "Kidney function (urea, creatinine)": 60,
  "Abdominal ultrasound": 60,
  "Liver function": 90,
  "Lipid profile": 90,
  "HbA1c": 90,
  "HIV screening": 90,
  "Chest X-ray": 90,
  "Hepatitis B surface antigen": 365,
};
const DEFAULT_WINDOW = 30;
const QUICK = [["Malaria test", "lab"], ["Full blood count", "lab"], ["Chest X-ray", "scan"], ["Abdominal ultrasound", "scan"], ["Fasting blood sugar", "lab"], ["Typhoid (Widal) test", "lab"]];
const TYPES = { lab: "Lab test", scan: "Scan", rx: "Prescription", vacc: "Vaccine", visit: "Clinic visit" };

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
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
function ago(iso) {
  const d = daysAgo(iso);
  if (d <= 0) return "today";
  if (d === 1) return "1 day ago";
  if (d < 60) return `${d} days ago`;
  return `${Math.round(d / 30)} months ago`;
}

function windowFor(testName) {
  const key = Object.keys(TEST_WINDOWS).find((k) => k.toLowerCase() === testName.toLowerCase());
  return key ? TEST_WINDOWS[key] : DEFAULT_WINDOW;
}

// Synthetic patient. Not a real person.
function sampleState() {
  const mk = (type, name, back, facility, result) => ({ id: crypto.randomUUID(), type, name, date: isoDaysBack(back), facility, result, photo: null });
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
    img.onerror = () => reject(new Error("That file is not a readable image."));
    img.src = URL.createObjectURL(file);
  });
}

// ---------- share link (the data travels inside the link, nothing is uploaded) ----------
function encodeSummary(name, records) {
  const payload = { n: name, r: records.map((r) => [r.type, r.name, r.date, r.facility, r.result]) };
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
      h("p", {}, h("strong", {}, "Sample patient. "), "These are made-up records so you can try Carry. Nothing here is real."),
      h("button", { class: "ghost", onclick: () => startFresh() }, "Start with my own records"),
    ));
  } else {
    frag.append(h("div", { class: "note" }, "Your records stay on this phone. Nothing is uploaded to any server."));
  }
  frag.append(h("h2", {}, state.name ? `${state.name}'s passport` : "My passport"));
  if (state.records.length) frag.append(dashboard(state));

  const details = h("details", { class: "card add", open: !state.records.length }, h("summary", {}, "Add a record"), addForm(state));
  frag.append(details);

  if (!state.records.length) {
    frag.append(
      h("div", { class: "card empty" },
        h("h3", {}, "No records yet"),
        h("p", { class: "muted" }, "Add your last lab result, scan or prescription above. Or try Carry with a made-up patient."),
        h("button", { class: "ghost", onclick: () => { loadSample(); } }, "Try with sample patient"),
      ),
    );
    return frag;
  }

  const sorted = [...state.records].sort((a, b) => b.date.localeCompare(a.date));
  for (const r of sorted) {
    frag.append(
      h("div", { class: `card rec t-${r.type}` },
        h("div", {}, h("div", { class: "tag" }, TYPES[r.type]), h("h3", {}, r.name)),
        h("button", { class: "danger", "aria-label": `Delete ${r.name}`, onclick: () => { removeRecord(state, r.id); } }, "Delete"),
        h("div", { class: "muted" }, `${niceDate(r.date)} (${ago(r.date)}) · ${r.facility}`),
        h("span"),
        r.result ? h("div", { class: "result" }, r.result) : null,
        r.photo ? h("img", { src: r.photo, alt: `Photo of ${r.name}` }) : null,
      ),
    );
  }
  frag.append(h("button", { class: "ghost", onclick: () => { clearAll(state); } }, "Remove all records from this phone"));
  return frag;
}

function dashboard(state) {
  const tests = state.records.filter((r) => r.type === "lab" || r.type === "scan");
  const latest = new Map();
  for (const r of [...tests].sort((a, b) => b.date.localeCompare(a.date))) {
    const k = r.name.toLowerCase();
    if (!latest.has(k)) latest.set(k, r);
  }
  const fresh = [...latest.values()]
    .map((r) => ({ r, left: windowFor(r.name) - daysAgo(r.date) }))
    .filter((x) => x.left >= 0)
    .sort((a, b) => a.left - b.left);
  const newest = [...state.records].sort((a, b) => b.date.localeCompare(a.date))[0];
  const tile = (value, label) => h("div", { class: "tile" }, h("div", { class: "tile-n" }, value), h("div", { class: "tile-l" }, label));
  const box = h("section", { class: "card dash", "aria-label": "Your dashboard" },
    h("div", { class: "tiles" },
      tile(String(state.records.length), "records saved"),
      tile(String(fresh.length), "results still fresh"),
      tile(newest ? ago(newest.date) : "-", "last record"),
    ),
  );
  if (fresh.length) {
    box.append(
      h("h3", { class: "dash-h" }, "Do not pay again yet"),
      h("p", { class: "muted" }, "You already have a recent result for these. Show it to the doctor first."),
      h("div", { class: "chips" }, fresh.map(({ r, left }) =>
        h("span", { class: "chip" }, `${r.name}`, h("small", {}, left === 0 ? "last day" : `${left} days left`)))),
    );
  } else {
    box.append(h("p", { class: "muted" }, "No recent test results. Add one after you test."));
  }
  return box;
}

function addForm(state) {
  const name = h("input", { id: "f-name", list: "test-list", placeholder: "e.g. Malaria test", required: true, autocomplete: "off" });
  const list = h("datalist", { id: "test-list" }, Object.keys(TEST_WINDOWS).map((t) => h("option", { value: t })));
  const type = h("select", { id: "f-type" }, Object.entries(TYPES).map(([v, l]) => h("option", { value: v }, l)));
  const date = h("input", { id: "f-date", type: "date", value: today(), max: today(), required: true });
  const facility = h("input", { id: "f-fac", placeholder: "e.g. Lagos General Hospital", required: true });
  const result = h("textarea", { id: "f-res", rows: "2", placeholder: "e.g. Positive. Treated with ACT." });
  const photo = h("input", { id: "f-photo", type: "file", accept: "image/*" });
  const error = h("p", { class: "err", hidden: true, role: "alert" });

  const form = h("form", { novalidate: true },
    h("p", { class: "muted" }, "Quick add:"),
    h("div", { class: "chips" }, QUICK.map(([label, t]) => h("button", { type: "button", class: "chip-btn", onclick: () => { type.value = t; name.value = label; name.focus(); } }, label))),
    h("label", { for: "f-type" }, "What is it?"), type,
    h("label", { for: "f-name" }, "Name"), name, list,
    h("div", { class: "row" },
      h("div", {}, h("label", { for: "f-date" }, "Date"), date),
      h("div", {}, h("label", { for: "f-fac" }, "Where"), facility),
    ),
    h("label", { for: "f-res" }, "Result or notes (optional)"), result,
    h("label", { for: "f-photo" }, "Photo of the paper (optional, stays on this phone)"), photo,
    error,
    h("p"),
    h("button", { type: "submit" }, "Save record"),
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    error.hidden = true;
    try {
      if (!name.value.trim() || !facility.value.trim() || !date.value) throw new Error("Please fill in the name, date and where.");
      const rec = {
        id: crypto.randomUUID(),
        type: type.value,
        name: name.value.trim(),
        date: date.value,
        facility: facility.value.trim(),
        result: result.value.trim(),
        photo: photo.files[0] ? await shrinkPhoto(photo.files[0]) : null,
      };
      state.records.push(rec);
      save(state);
      toast("Saved on this phone");
      render();
    } catch (err) {
      error.textContent = err.name === "QuotaExceededError" ? "This phone has no space left for photos. Remove a photo and try again." : err.message;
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
function clearAll(state) {
  if (!confirm("Remove every record from this phone? This cannot be undone.")) return;
  save({ name: "", demo: false, records: [] });
  render();
}
function loadSample() {
  save(sampleState());
  toast("Sample patient loaded. Synthetic data.");
  render();
}
function startFresh() {
  if (!confirm("Clear the sample patient and start your own passport?")) return;
  save({ name: "", demo: false, records: [] });
  render();
}

function checkScreen(state) {
  const frag = h("div");
  const out = h("div", { "aria-live": "polite" });
  const pick = h("input", { id: "c-test", list: "check-list", placeholder: "Type or choose the test", autocomplete: "off" });
  const list = h("datalist", { id: "check-list" }, Object.keys(TEST_WINDOWS).map((t) => h("option", { value: t })));

  function run() {
    out.replaceChildren();
    const q = pick.value.trim().toLowerCase();
    if (!q) return;
    const matches = state.records
      .filter((r) => r.type !== "rx" && r.name.toLowerCase().includes(q))
      .sort((a, b) => b.date.localeCompare(a.date));
    if (!matches.length) {
      out.append(h("div", { class: "card" },
        h("h3", {}, "No result on this phone"),
        h("p", {}, "Carry has no record of this test. If you did it before, ask the place that did it for the paper or a photo, then add it here."),
      ));
      return;
    }
    const last = matches[0];
    const windowDays = windowFor(last.name);
    const age = daysAgo(last.date);
    const recent = age <= windowDays;
    out.append(h("div", { class: `card ${recent ? "warn" : "ok"}` },
      h("h3", {}, recent ? "Stop. You already have a recent result." : "Your last result is older."),
      h("p", {}, `${last.name}: ${niceDate(last.date)} (${ago(last.date)}) at ${last.facility}.`),
      last.result ? h("p", {}, `Result: ${last.result}`) : null,
      h("p", {}, recent
        ? `Tests like this are often not repeated within about ${windowDays} days. Show this result to the doctor and ask if a repeat is really needed before you pay.`
        : `It is more than about ${windowDays} days old, so a new test may be reasonable. Ask the doctor.`),
      h("p", { class: "muted" }, "General guide only. Your doctor decides."),
    ));
  }
  pick.addEventListener("input", run);

  frag.append(
    h("h2", {}, "Before you pay for a test"),
    h("p", { class: "muted" }, "Many people pay twice because an old result cannot be found. Check here first."),
    h("div", { class: "card" }, h("label", { for: "c-test" }, "Which test did the clinic ask for?"), pick, list),
    out,
  );
  return frag;
}

function shareScreen(state) {
  const frag = h("div");
  frag.append(
    h("h2", {}, "Share with a clinic"),
    h("p", { class: "muted" }, "Make a one-page summary the next doctor can open with a phone camera. Photos are never included."),
  );
  if (!state.records.length) {
    frag.append(h("div", { class: "card" }, "Add at least one record first."));
    return frag;
  }
  const sorted = [...state.records].sort((a, b) => b.date.localeCompare(a.date));
  const checks = new Map();
  const nameIn = h("input", { id: "s-name", value: state.name, placeholder: "Your name" });
  const box = h("div", { class: "card" }, h("h3", {}, "Choose what to share"));
  for (const r of sorted) {
    const cb = h("input", { type: "checkbox", id: `s-${r.id}`, checked: true });
    checks.set(r.id, cb);
    box.append(h("div", { class: "pick" }, cb, h("label", { for: `s-${r.id}` }, `${r.name} · ${niceDate(r.date)}`)));
  }
  const out = h("div", { "aria-live": "polite" });
  const go = h("button", { type: "button" }, "Make summary");
  go.addEventListener("click", () => {
    out.replaceChildren();
    try {
      const name = nameIn.value.trim();
      if (!name) throw new Error("Please type your name.");
      const chosen = sorted.filter((r) => checks.get(r.id).checked);
      if (!chosen.length) throw new Error("Choose at least one record.");
      state.name = name;
      save(state);
      const code = encodeSummary(name, chosen);
      if (code.length > MAX_QR_BYTES) throw new Error("Too many records for one QR code. Untick a few and try again.");
      const url = summaryUrl(code);
      const qr = qrcode(0, "L");
      qr.addData(url);
      qr.make();
      const qrBox = h("div", { class: "qr" });
      qrBox.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); // library output, no user text
      const wa = h("a", { class: "btn wa", href: `https://wa.me/?text=${encodeURIComponent(`Health summary for ${name} (shared with Carry): ${url}`)}`, target: "_blank", rel: "noopener" }, "Send on WhatsApp");
      const copy = h("button", { class: "ghost", type: "button" }, "Copy link");
      copy.addEventListener("click", async () => { await navigator.clipboard.writeText(url); toast("Link copied"); });
      const open = h("a", { class: "btn ghost", href: url }, "Preview what the doctor sees");
      out.append(h("div", { class: "card", id: "s-ready" },
        h("h3", {}, "Ready. Let the doctor scan this."),
        qrBox,
        h("p"),
        h("div", { class: "row" }, wa, copy, open),
        h("p", { class: "muted" }, "Anyone with this link or code can read the summary. Share it only with people you trust."),
      ));
      document.getElementById("s-ready").scrollIntoView({ block: "start" });
    } catch (e) {
      out.append(h("div", { class: "card err", role: "alert" }, e.message));
    }
  });
  frag.append(h("div", { class: "card" }, h("label", { for: "s-name" }, "Name on the summary"), nameIn), box, go, h("p"), out);
  return frag;
}

function summaryScreen(code) {
  document.body.classList.add("summary");
  const frag = h("div");
  try {
    const s = decodeSummary(code);
    const rows = s.records.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    frag.append(
      h("div", { class: "note" }, "Shared by the patient using Carry. This is the patient's own copy. It has not been verified by a facility."),
      h("h2", {}, `Health summary: ${s.name}`),
      h("div", { class: "card" },
        h("table", {},
          h("thead", {}, h("tr", {}, ["Date", "Item", "Where", "Result"].map((t) => h("th", {}, t)))),
          h("tbody", {}, rows.map((r) => h("tr", {},
            h("td", {}, /^\d{4}-\d{2}-\d{2}$/.test(r.date) ? niceDate(r.date) : String(r.date)),
            h("td", {}, `${TYPES[r.type] ?? "Item"}: ${r.name}`),
            h("td", {}, r.facility),
            h("td", {}, r.result || "-"),
          ))),
        ),
      ),
      h("div", { class: "row noprint" },
        h("button", { onclick: () => window.print() }, "Print or save as PDF"),
        h("a", { class: "btn ghost", href: "#/records" }, "Open Carry"),
      ),
    );
  } catch (e) {
    frag.append(h("div", { class: "card err", role: "alert" }, "This summary link is damaged or incomplete. Ask the patient to share it again."));
  }
  return frag;
}

// ---------- router ----------
function render() {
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
