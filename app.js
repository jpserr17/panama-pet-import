(function () {
  const cfg = window.LEADGEN_CONFIG || {};
  if (cfg.leadPrefix !== "PET" || !/^[1-9][0-9]{7,14}$/.test(cfg.whatsappNumber) || !["es","en"].includes(cfg.defaultLang) || cfg.webhookUrl) return;

  function addDays(dateStr, delta) {
    const d = dateStr ? new Date(dateStr + "T12:00:00Z") : new Date(Date.now() - 5 * 3600000);
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
  }

  function reviewDay(arrival) {
    const day = new Date(arrival+"T12:00:00Z").getUTCDay();
    return addDays(arrival, -(day===6 ? 15 : day===0 ? 16 : 14));
  }

  function calculatePetImport(petCount, serviceTier, arrivalDateStr) {
    const n = Math.max(1, Math.min(8, Number(petCount) || 1));
    // Existing planning allowance. Fees require separate confirmation.
    const govFees = n * 146;

    let minAgency = 450;
    let maxAgency = 850;
    if (serviceTier === "tocumen_clearance") {
      // Pre-arrival doc audit + MINSA home quarantine filing + bilingual Tocumen VIP clearance & ground transfer
      minAgency = 350 + (n - 1) * 125;
      maxAgency = 650 + (n - 1) * 175;
    } else if (serviceTier === "full_door_to_door") {
      // Full U.S./Canada/EU door-to-door incl. IATA crate, cargo flight, USDA/CFIA apostille, PTY clearance & transfer
      minAgency = 2400 + (n - 1) * 1100;
      maxAgency = 4800 + (n - 1) * 1800;
    } else {
      // Doc audit + MINSA filing + Tocumen airport clearance + transport to Coronado/Boquete/Pedasi
      minAgency = 650 + (n - 1) * 175;
      maxAgency = 1250 + (n - 1) * 250;
    }

    // Never make up an arrival date. This reminder is for planning, not a filing deadline.
    const baseDate = /^\d{4}-\d{2}-\d{2}$/.test(arrivalDateStr || "") &&
      Number.isFinite(Date.parse(arrivalDateStr+"T12:00:00Z")) &&
      addDays(arrivalDateStr, 0) === arrivalDateStr ? arrivalDateStr : "";
    return {
      petCount: n,
      govFees,
      minTotal: minAgency + govFees,
      maxTotal: maxAgency + govFees,
      reviewDate: baseDate ? reviewDay(baseDate) : "",
      arrivalDate: baseDate
    };
  }

  window.calculatePanamaPetImport = calculatePetImport;


  // The calculator stays usable in browsers where storage is unavailable.
  let language = cfg.defaultLang;
  try {
    const saved = localStorage.getItem("pet_lang");
    if (saved === "es" || saved === "en") language = saved;
  } catch (_) { /* Session-only language. */ }
  function getLang() { return language; }
  function addUI() {
    const style = document.createElement("style");
    style.textContent = `.hero-grid > *, .field, .two-col > *, .estimate-top > *, .tl-top > *, .card {min-width:0}
.card, .hero, footer {overflow-wrap:anywhere}
.card {scroll-margin-block-start:90px}
:where(input, select, .result-panel, .wa-link, .btn-primary) {scroll-margin-block-start:100px}
.form-note {font-size:.87rem}
.consent-row {cursor:pointer;font-size:.91rem;line-height:1.48;color:#243348}
.consent-row input {height:21px;width:21px;accent-color:#0e594b}
.result-panel {overflow-wrap:anywhere;scroll-margin:96px 0 18px}
.result-panel.show {padding:17px;background:#f0fdf8;border-color:#97cbb6;color:#133a2f}
.result-panel strong {font-size:1.06rem}
.result-panel p {margin:7px 0 0}
.result-panel .wa-link {display:block;text-align:center;padding:14px 12px;color:white;background:#066449;border-radius:9px;font-weight:750}
.result-panel .wa-link:hover {background:#004c37}
.result-panel details {margin-top:12px}
.result-panel summary {cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.result-panel .draft-preview {white-space:pre-wrap;font:inherit;font-size:.86rem;margin:10px 0 0}
#coverage {padding:12px;background:#fff4db;border-radius:8px;font-size:.9rem;color:#734705}
[hidden] {display:none !important}
a.quote-jump {display:inline-flex;align-items:center;justify-content:center;gap:15px;min-height:48px;font-size:1rem;padding:12px 17px;margin:0 0 20px;background:#f4fbff;color:#14213d;font-weight:750;border-radius:10px;text-decoration:none}
a.quote-jump:hover {background:#d2e8ed}
:where(a,button,input,select,summary):focus-visible {outline:3px solid #2881ca;outline-offset:3px}
@media (max-width:880px){
  .hero-grid,.two-col {grid-template-columns:minmax(0,1fr)}
  .hero {padding:30px 0}
  .brand {font-size:.94rem}
  .brand-badge {flex-shrink:0}
  .lang-toggle {display:flex;flex-shrink:0}
  .lang-toggle button {min-height:38px;min-width:39px}
  .nav-row {gap:8px}
  .card {padding:18px}
  .card input,.card select {max-width:100%;font-size:16px!important}
  .card select,.card input:not([type=checkbox]) {min-height:46px}
  .card .estimate-top,.card .tl-top {flex-wrap:wrap}
  .card .estimate-price,.card .tl-price {white-space:normal}
  .zone-chips a {overflow-wrap:anywhere;max-width:100%}
  .band .container {overflow-x:auto}
  .hero p.lead {font-size:1rem;margin-bottom:17px}
  .hero .quote-jump {width:100%}
  .hero .trust-pills {gap:8px}
  table.pricing-table td,table.pricing-table th {padding:10px 7px;font-size:.86rem;overflow-wrap:anywhere}
}
@media (max-width:390px){
  .container {padding-left:15px;padding-right:15px}
  .card {padding:14px}
  .hero h1 {font-size:1.8rem}
}
@media (prefers-reduced-motion:reduce){html {scroll-behavior:auto}}
`;
    document.head.append(style);
    const lead = document.querySelector(".hero .lead");
    if (lead) {
      const jump = document.createElement("a");
      jump.className = "quote-jump";
      jump.href = "#" + document.querySelector(".hero .card").id;
      jump.dataset.es = "Ver estimación y pedir cotización ↓";
      jump.dataset.en = "See estimate and request a quote ↓";
      lead.after(jump);
    }
  }
  function clearDraftLink() {
    draftId = "";
    draftState = "";
    const panel = document.getElementById("resultPanel");
    if (!panel) return;
    panel.replaceChildren();
    panel.classList.remove("show");
  }

  // Classify this document before language normalization. Keep only closed codes
  // in memory. A tagged link or referring host is a hint, never proof of a sale.
  function taggedSource() {
    const tags = new URLSearchParams(location.search).getAll("utm_source");
    const allowed = ["facebook", "instagram", "reddit", "whatsapp", "google", "email", "partner", "qr", "direct", "share", "related", "facebook-expats", "facebook-coronado", "facebook-g01", "facebook-g02", "facebook-g03"];
    return tags.length === 1 && allowed.includes(tags[0]) ? "tag-" + tags[0] : "";
  }
  function referringSource() {
    if (!document.referrer) return "unknown";
    const ref = new URL(document.referrer);
    if (!["https:", "http:"].includes(ref.protocol) || ref.username || ref.password) return "unknown";
    const host = ref.hostname.replace(/\.$/, "");
    const belongsTo = domain => host === domain || host.endsWith("." + domain);
    const own = [location.hostname.replace(/\.$/, ""), "panamapetimport.com", "panamapropertyinspect.com",
                 "hermeticidadgaspanama.com", "jpserr17.github.io"];
    if (!host || own.some(belongsTo)) return "unknown";
    const google = ["google.com", "google.com.pa", "google.ca", "google.es", "google.co.uk",
                    "google.com.mx", "google.com.co", "google.com.ar", "google.com.br"];
    if (google.some(belongsTo)) return "ref-google";
    if (belongsTo("bing.com")) return "ref-bing";
    if (belongsTo("facebook.com") || belongsTo("fb.com")) return "ref-facebook";
    if (belongsTo("instagram.com")) return "ref-instagram";
    if (belongsTo("reddit.com") || belongsTo("redd.it")) return "ref-reddit";
    if (belongsTo("chatgpt.com") || host === "chat.openai.com") return "ref-chatgpt";
    return "ref-other";
  }
  function sourceLine() {
    const pages = ["us-to-panama", "canada-to-panama", "tocumen-clearance", "boquete-coronado"];
    const path = location.pathname;
    const page = ["/", "/index", "/index.html"].includes(path) ? "home" :
      pages.find(slug => path === "/" + slug || path === "/" + slug + ".html") || "unknown";
    let channel = "unknown";
    try { channel = taggedSource() || referringSource(); } catch (_) { /* Signal unavailable. */ }
    return "[SRC-V1|" + channel + "|" + page + "]";
  }
  const requestSource = sourceLine();

  // Language is the only shareable option. Never copy arbitrary query data.
  let renderedSearch;
  function linkLanguage() {
    if (location.search === "?lang=es") return "es";
    if (location.search === "?lang=en") return "en";
    // Preserve an explicit language on a tagged inbound link, never the tag itself.
    const lang = location.search.match(/(?:^\?|&)lang=(en|es)(?:&|$)/);
    if (lang && typeof URLSearchParams !== "undefined" &&
        new URLSearchParams(location.search).getAll("lang").length === 1 && taggedSource()) return lang[1];
    return "";
  }
  function syncLanguageLinks(lang, selected) {
    const suffix = selected || linkLanguage() || lang !== cfg.defaultLang ? "?lang=" + lang : "";
    const pages = ["/", "us-to-panama.html", "canada-to-panama.html", "tocumen-clearance.html", "boquete-coronado.html"];
    for (const a of document.querySelectorAll("a.brand, .zone-chips a, footer a")) {
      const page = (a.getAttribute("href") || "").split("?")[0];
      if (pages.includes(page)) a.setAttribute("href", page + suffix);
    }
    // The canonical tag always stays query-free. No request or redirect.
    try {
      const page = new URL(document.querySelector('link[rel="canonical"]').href).pathname;
      const aliases = page === "/" ? ["/", "/index", "/index.html"] : [page, page.slice(0, -5)];
      if (!aliases.includes(location.pathname)) return;
      const hash = ["#rules", "#pricing", "#routes", "#faq", "#calculator"].includes(location.hash) ? location.hash : "";
      if (suffix !== location.search || hash !== location.hash) {
        history.replaceState(history.state, "", page + suffix + hash);
      }
    } catch (_) { /* Sharing via the internal links still works without history access. */ }
  }

  // The share controls never read a form, the current query, or a WhatsApp draft.
  function installSharing(lang) {
    const panel = document.querySelector(".share-tool");
    if (!panel) return;
    const allowed = ["https://panamapetimport.com/", "https://panamapetimport.com/us-to-panama.html", "https://panamapetimport.com/canada-to-panama.html", "https://panamapetimport.com/tocumen-clearance.html", "https://panamapetimport.com/boquete-coronado.html"];
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
    if (!allowed.includes(canonical)) return;
    const url = canonical + "?lang=" + lang + "&utm_source=share";
    const es = lang === "es";
    const other = document.querySelector(".related-tool");
    if (other) other.href = other.dataset.destination + "?lang=" + lang + "&utm_source=related";
    const native = panel.querySelector(".send-link");
    const copy = panel.querySelector(".copy-link");
    const feedback = panel.querySelector("output");
    const manual = panel.querySelector("input");
    manual.value = url;
    manual.setAttribute("aria-label", es ? "Enlace público" : "Public link");
    manual.hidden = true;
    feedback.textContent = "";
    function showLink() {
      manual.hidden = false;
      manual.focus();
      manual.select();
      feedback.textContent = es ? "Selecciona Copiar en tu dispositivo." : "Choose Copy on your device.";
    }
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(url);
        feedback.textContent = es ? "Enlace copiado." : "Link copied.";
        manual.hidden = true;
      } catch (_) { showLink(); }
    };
    native.hidden = typeof navigator.share !== "function";
    native.onclick = async () => {
      feedback.textContent = "";
      try { await navigator.share({url}); }
      catch (error) { if (error?.name !== "AbortError") showLink(); }
    };
    panel.hidden = false;
  }

  function setLang(lang, selected = false) {
    if (lang !== "es" && lang !== "en") return;
    syncLanguageLinks(lang, selected);
    renderedSearch = location.search;
    clearDraftLink();
    language = lang;
    if (selected) try { localStorage.setItem("pet_lang", lang); } catch (_) { /* Optional. */ }
    const approval = document.getElementById("ley81Consent");
    if (approval) approval.checked = false;
    document.documentElement.lang = lang;
    try { installSharing(lang); } catch (_) { /* Optional sharing must not prevent a quote. */ }
    const meta = document.querySelector('meta[name="description"]');
    if (meta?.getAttribute("data-meta-"+lang)) meta.content = meta.getAttribute("data-meta-"+lang);
    document.querySelector(".lang-toggle")?.setAttribute("aria-label", lang==="es" ? "Idioma" : "Language");
    document.querySelectorAll("[data-en]").forEach((el) => {
      const txt = el.getAttribute("data-" + lang);
      if (txt !== null) el.textContent = txt;
    });
    document.querySelectorAll("[data-placeholder-en]").forEach((el) => {
      const ph = el.getAttribute("data-placeholder-" + lang);
      if (ph !== null) el.setAttribute("placeholder", ph);
    });
    document.querySelectorAll(".lang-toggle button").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang-btn") === lang);
      btn.setAttribute("aria-pressed", String(btn.dataset.langBtn === lang));
    });
    refreshCalc();
    syncDeparture();
  }

  function refreshCalc() {
    const countEl = document.getElementById("petCount");
    const tierEl = document.getElementById("serviceTier");
    const dateEl = document.getElementById("arrivalDate");
    if (!countEl || !tierEl || !dateEl) return;
    const es = getLang() === "es";
    const today = addDays("", 0);
    dateEl.min = today;
    const list = document.getElementById("tlList");
    const price = document.getElementById("tlPrice");
    const fmt = n => n.toLocaleString("en-US");
    list.replaceChildren();
    const bullet = (text) => {
      const el = document.createElement("li");
      el.textContent = text;
      list.append(el);
    };
    if (!countEl.validity.valid || !tierEl.value) {
      price.textContent = "—";
      bullet(es ? "Indica entre 1 y 8 mascotas y elige un servicio." : "Choose a service and enter 1 to 8 pets.");
      return;
    }
    const res = calculatePetImport(countEl.value, tierEl.value, dateEl.value);
    price.textContent = "$" + fmt(res.minTotal) + " – $" + fmt(res.maxTotal) + " USD";
    const calendar = d => new Intl.DateTimeFormat(es ? "es-PA" : "en-US",
      {weekday:"short",day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(d+"T12:00:00Z"));
    if (!res.arrivalDate || !dateEl.validity.valid || res.arrivalDate < today) {
      bullet(es ? "Elige la fecha prevista de llegada a Panamá para ver tu calendario." :
        "Choose your expected arrival date in Panama to see your timeline.");
    } else {
      const days = (Date.parse(res.arrivalDate) - Date.parse(today)) / 86400000;
      const count = days === 0 ? (es ? "hoy" : "today") : days === 1 ? (es ? "mañana" : "tomorrow") :
        (es ? "dentro de " + days + " días" : "in " + days + " days");
      bullet((es ? "Llegada prevista el " : "Expected arrival on ") + calendar(res.arrivalDate) + " (" + count + ").");
      if (res.reviewDate > today) {
        bullet((es ? "Revisión sugerida del expediente con el proveedor el " :
          "Suggested date to review paperwork with the provider is ") + calendar(res.reviewDate) + ".");
      } else {
        bullet(es ? "Consulta hoy la viabilidad del viaje con el proveedor y las autoridades." :
          "Check today with the provider and the authorities that your dates are feasible.");
      }
      bullet(es ? "MIDA indica avisar de 3 a 5 días hábiles antes de llegar. Confirma el plazo y los feriados con MINSA." :
        "MIDA asks for 3 to 5 business days’ notice before arrival. Confirm the deadline and holidays with MINSA.");
    }
    bullet((es ? "Incluye $" : "Includes $") + fmt(res.govFees) + (es ?
      " como reserva estimada para trámites. Confirma las tasas y el servicio por escrito." :
      " as an allowance for fees. Confirm the charges and service in writing."));
    const more = document.createElement("a");
    more.href = "#rules";
    more.textContent = es ? "Consultar las fuentes oficiales" : "Check the official guidance";
    const foot = document.createElement("li"); foot.append(more); list.append(foot);
  }

  let draftId = "";
  let draftState = "";
  function formSnapshot() {
    return JSON.stringify(Array.from(document.querySelectorAll("#petForm input, #petForm select"),
      el => [el.id,el.type==="checkbox" ? el.checked : el.value]));
  }
  function makeLeadId() {
    const ymd = new Date(Date.now() - 5 * 3600000).toISOString().slice(0, 10).replace(/-/g, "");
    const rand = Array.from(crypto.getRandomValues(new Uint8Array(5)), v => v.toString(16).padStart(2, "0")).join("").toUpperCase();
    return `${cfg.leadPrefix || "PET"}-${ymd}-${rand}`;
  }

  const departureKey = "Exporting OUT of Panama (MIDA SITERPA)";
  let syncDeparture = () => {};
  function supportDepartures(form, origin, homeOrigin) {
    if (!origin) return;
    const choice = Array.from(origin.options).find(o => o.value === departureKey) || new Option("", departureKey);
    choice.dataset.es = "Salida de Panamá · consultar por separado";
    choice.dataset.en = "Leaving Panama · ask for a separate review";
    if (!choice.parentNode) origin.add(choice);
    const row = origin.labels?.[0];
    if (row) {
      row.dataset.es = "1. Origen del viaje";
      row.dataset.en = "1. Starting point";
    }
    const section = document.createElement("section");
    section.id = "departure-review";
    section.hidden = true;
    const make = (tag, text, spanish) => {
      const el = document.createElement(tag);
      el.dataset.en = text;
      el.dataset.es = spanish;
      return el;
    };
    const title = make("h3","Leaving Panama with a pet","Viajar con una mascota desde Panamá");
    const note = make("p","The arrival calculator does not apply. Ask for a manual review on this WhatsApp line. No price or availability is confirmed.",
      "La calculadora de llegada no aplica. Puedes pedir una revisión manual en este WhatsApp. La disponibilidad y el precio están por confirmar.");
    const label = document.createElement("label");
    label.className = "consent-row";
    const check = document.createElement("input");
    check.type = "checkbox";
    check.id = "review-confirm";
    const text = make("span","I want a reply on this WhatsApp line. I do not authorize sharing my details with third parties.",
      "Quiero recibir la respuesta en este WhatsApp. No autorizo compartir mis datos con terceros.");
    label.append(check,text);
    const prepare = make("button","Prepare review request","Preparar consulta de salida");
    prepare.type = "button";
    prepare.className = "btn-primary";
    prepare.id = "review-start";
    const back = make("button","Return to arrivals","Volver a llegadas a Panamá");
    back.type = "button";
    back.id = "review-return";
    back.style.cssText = "display:block;margin:12px auto;min-height:44px;padding:10px;color:#163659;background:white;border:1px solid currentColor;border-radius:8px;cursor:pointer";
    const preview = document.createElement("div");
    preview.setAttribute("role","status");
    preview.className = "result-panel";
    section.append(title,note,label,prepare,preview,back);
    form.after(section);
    const intro = [form.closest(".card").querySelector("h2"),form.closest(".card").querySelector(".sub")];
    const active = () => origin.value === departureKey;
    let ref = "";
    function reset() {
      ref = "";
      check.checked = false;
      prepare.disabled = true;
      preview.classList.remove("show");
      preview.replaceChildren();
    }
    syncDeparture = () => {
      reset();
      const useReview = active();
      section.hidden = !useReview;
      form.hidden = useReview;
      for (const el of intro) if (el) el.hidden = useReview;
      if (useReview) {
        clearDraftLink();
        document.getElementById("ley81Consent").checked = false;
      }
    };
    check.addEventListener("input", () => {
      if (!check.checked || !active()) reset();
      else prepare.disabled = false;
    });
    check.addEventListener("change", () => { if (!check.checked) reset(); });
    prepare.addEventListener("click", () => {
      if (!active() || !check.checked || section.hidden) { reset(); return; }
      const language = getLang(), es = language === "es", number = cfg.whatsappNumber;
      if (!/^[1-9][0-9]{7,14}$/.test(number) || text.textContent !== text.dataset[language]) { reset(); return; }
      const id = ref || (ref = makeLeadId());
      const msg = (es ? "Solicito revisión manual para viajar con mi mascota desde Panamá" :
        "Please review a request to travel with my pet from Panama") + " (" + id + ").\n" + text.textContent;
      const copy = document.createElement("p");
      copy.textContent = msg;
      const reminder = document.createElement("strong");
      reminder.textContent = es ? "Falta enviar el mensaje en WhatsApp" : "You still need to send this message in WhatsApp";
      const link = document.createElement("a");
      link.rel = "noopener noreferrer";
      link.target = "_blank";
      link.className = "wa-link";
      link.href = "https://wa.me/" + number + "?text=" + encodeURIComponent(msg);
      link.textContent = es ? "Revisar en WhatsApp →" : "Review in WhatsApp →";
      const validate = event => {
        if (!active() || !check.checked || section.hidden || id !== ref || language !== getLang() || cfg.whatsappNumber !== number) {
          event.preventDefault();
          link.removeAttribute("href");
          reset();
        }
      };
      link.addEventListener("click",validate);
      link.addEventListener("auxclick",validate);
      preview.replaceChildren(reminder,copy,link);
      preview.classList.add("show");
      preview.scrollIntoView({block:"nearest"});
    });
    origin.addEventListener("input", syncDeparture);
    origin.addEventListener("change", () => {
      syncDeparture();
      if (active()) {
        title.tabIndex = -1;
        title.focus({preventScroll:true});
        section.scrollIntoView({block:"nearest"});
      }
    });
    form.addEventListener("reset", () => {reset();queueMicrotask(syncDeparture);});
    window.addEventListener("pageshow",syncDeparture);
    back.addEventListener("click", () => {
      origin.value = homeOrigin;
      origin.dispatchEvent(new Event("change",{bubbles:true}));
      origin.focus();
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (document.getElementById("origin").value === departureKey || document.getElementById("petForm").hidden) { syncDeparture(); return; }
    const lang = getLang();
    const consent = document.getElementById("ley81Consent");
    if (!consent || !consent.checked) {
      clearDraftLink();
      alert(lang === "es"
        ? "Revisa la autorización antes de preparar el mensaje."
        : "Review the consent statement before preparing the message.");
      return;
    }

    const res = calculatePetImport(
      document.getElementById("petCount").value,
      document.getElementById("serviceTier").value,
      document.getElementById("arrivalDate").value
    );
    const arrival = document.getElementById("arrivalDate");
    arrival.min = addDays("", 0);
    if (!res.arrivalDate || !arrival.validity.valid) {
      clearDraftLink();
      consent.checked = false;
      arrival.reportValidity();
      return;
    }
    const estStr = `$${res.minTotal.toLocaleString("en-US")} - $${res.maxTotal.toLocaleString("en-US")} USD`;
    const label = consent.closest("label")?.querySelector("span");
    const statement = label?.getAttribute("data-" + lang);
    if (!statement || statement.trim() !== label.textContent.trim()) {
      clearDraftLink();
      return;
    }
    if (!consent.form.checkValidity() || (draftId && formSnapshot() !== draftState)) {
      clearDraftLink();
      consent.checked = false;
      return;
    }
    draftState = formSnapshot();
    const leadId = draftId || (draftId = makeLeadId());

    const typedName = document.getElementById("fullName").value.trim();
    if (!typedName || typedName.length > 100 || /(?:PET|INSP|GAS|SOLAR)-[0-9]{6,8}-|[\u0000-\u001f\u007f-\u009f\u2028\u2029]/i.test(typedName) || /[\r\n\[\]]/.test(typedName)) {
      clearDraftLink();
      alert(lang === "es" ? "Revisa el nombre." : "Please check the name.");
      return;
    }
    const payload = {
      lead_id: leadId,
      vertical: cfg.vertical || "pet_relocation",
      language: lang,
      q1_profile: document.getElementById("origin").value,
      q2_zone: document.getElementById("destination").value,
      pet_type: document.getElementById("petType").value,
      pet_count: res.petCount,
      arrival_date: res.arrivalDate,
      q3_outcome: document.getElementById("serviceTier").value,
      q5_budget: estStr,
      estimated_range: estStr,
      contact_name: document.getElementById("fullName").value.trim(),
      ley81_consent: consent.checked,
      submitted_at: new Date().toISOString()
    };

    // WhatsApp only. The inbound message, not a click, supplies the case record.
    const marker = "[PET-V1|" + leadId + "|" + lang + "] " + statement;
    const brief = lang === "es"
      ? `Hola, solicito cotización para importar mascota(s) a Panamá (${leadId}).\nNombre: ${payload.contact_name}\nOrigen: ${payload.q1_profile} → Destino: ${payload.q2_zone}\nMascotas: ${payload.pet_count} (${payload.pet_type})\nFecha vuelo: ${payload.arrival_date}\nServicio: ${payload.q3_outcome}\nEstimado: ${estStr}`
      : `Hi, requesting a Panama pet import & Tocumen clearance quote (${leadId}).\nName: ${payload.contact_name}\nRoute: ${payload.q1_profile} -> ${payload.q2_zone}\nPets: ${payload.pet_count} (${payload.pet_type})\nTarget arrival: ${payload.arrival_date}\nService: ${payload.q3_outcome}\nEstimate: ${estStr}`;

    const msg = brief + "\n" + requestSource + "\n" + marker;
    const waUrl = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    const panel = document.getElementById("resultPanel");
    if (panel) {
      const range = payload.estimated_range;
      const title = document.createElement("strong");
      const link = document.createElement("a");
      const info = document.createElement("p");
      title.textContent = lang === "es" ? "Falta enviar el WhatsApp" : "One step left. Send the WhatsApp message";
      const estimate = range ? (lang === "es" ? "Estimación " : "Estimate ") + range + ". " : "";
      info.textContent = estimate + (lang === "es"
        ? "Abre WhatsApp, revisa la solicitud " + leadId + " y pulsa Enviar. Abrir el chat no envía el mensaje."
        : "Open WhatsApp, review request " + leadId + " and tap Send. Opening the chat alone does not send it.");
      link.textContent = lang === "es" ? "Abrir WhatsApp y revisar →" : "Open WhatsApp to review →";
      link.className = "wa-link";
      link.href = waUrl;
      const validateDraft = (event) => {
        arrival.min = addDays("", 0);
        if (!consent.checked || draftId !== leadId || formSnapshot() !== draftState || !consent.form.checkValidity()) {
          event.preventDefault();
          link.removeAttribute("href");
          consent.checked = false;
          clearDraftLink();
        }
      };
      link.addEventListener("click", validateDraft);
      link.addEventListener("auxclick", validateDraft);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      panel.replaceChildren(title, info, link);
      panel.setAttribute("tabindex", "-1");
      panel.classList.add("show");
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ block: "nearest" });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".lang-toggle button").forEach((b) =>
      b.addEventListener("click", () => setLang(b.getAttribute("data-lang-btn"), true))
    );
    const dEl = document.getElementById("arrivalDate");
    if (dEl) {
      dEl.min = addDays("", 0);
      dEl.max = "9999-12-31";
    }
    const route = location.pathname.split("/").pop().replace(/\.html$/, "");
    if (route === "tocumen-clearance") document.getElementById("serviceTier").value = "tocumen_clearance";
    if (route === "boquete-coronado") {
      // Both destinations are offered. Ask rather than inserting Panama City.
      const dest = document.getElementById("destination");
      const pick = new Option("Boquete / Coronado…", "", true, true);
      pick.disabled = true;
      dest.prepend(pick);
      dest.value = "";
    }
    addUI();

    const defOrigin = document.body.getAttribute("data-default-origin");
    const origEl = document.getElementById("origin");
    if (defOrigin && origEl) origEl.value = defOrigin;

    ["petCount", "serviceTier", "arrivalDate"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener("input", refreshCalc); el.addEventListener("change", refreshCalc); }
    });
    const consentEl = document.getElementById("ley81Consent");
    const consentText = consentEl?.closest("label")?.querySelector("span");
    if (consentText) {
      consentText.dataset.en = "I authorize Panama Pet Import Network to share my WhatsApp number and pet travel itinerary with Panama International Movers only to contact me, verify documents and quote this Panama destination service.";
      consentText.dataset.es = "Autorizo a Red Importación de Mascotas Panamá a compartir mi número de WhatsApp e itinerario con Panama International Movers únicamente para contactarme, verificar documentos y cotizar este servicio en destino en Panamá.";
    }
    const form = document.getElementById("petForm");
    if (form) {
      ["email", "phone"].forEach((id) => {
        const field = document.getElementById(id);
        if (field && field.form === form) {
          field.disabled = true;
          field.required = false;
          field.hidden = true;
          const box = field.closest(".field");
          if (box) box.style.display = "none";
          const lab = form.querySelector('label[for="' + id + '"]');
          if (lab) lab.hidden = true;
        }
      });
      window.addEventListener("pageshow", () => {
        clearDraftLink();
        refreshCalc();
        if (consentEl) consentEl.checked = false;
      });
      const nameBox = document.getElementById("fullName")?.closest(".field");
      if (nameBox) nameBox.style.gridColumn = "1 / -1";
      const submit = form.querySelector('button[type="submit"]');
      if (submit) {
        submit.dataset.es = "Preparar mensaje de WhatsApp →";
        submit.dataset.en = "Prepare WhatsApp message →";
      }
      form.addEventListener("input", (event) => {
        if (event.target !== consentEl && consentEl) consentEl.checked = false;
        clearDraftLink();
      });
      form.addEventListener("change", (event) => {
        if (event.target !== consentEl && consentEl) consentEl.checked = false;
        clearDraftLink();
      });
      form.addEventListener("reset", () => {
        clearDraftLink();
        queueMicrotask(() => {
          if (consentEl) consentEl.checked = false;
          refreshCalc();
        });
      });
      form.addEventListener("submit", handleSubmit);
      supportDepartures(form, origEl, defOrigin);
    }
    setLang(linkLanguage() || getLang());
    window.addEventListener("popstate", () => {
      // A fragment jump does not change language, including when history is blocked.
      if (location.search === renderedSearch) return;
      renderedSearch = location.search;
      const restored = linkLanguage() || cfg.defaultLang;
      if (restored !== getLang()) setLang(restored);
    });
    const fallback = document.getElementById("quote-unavailable");
    if (fallback && form) {
      syncDeparture();
      fallback.hidden = true;
    }
  });
})();
