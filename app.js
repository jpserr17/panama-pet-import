(function () {
  const cfg = window.LEADGEN_CONFIG || {};

  function addDays(dateStr, delta) {
    const d = dateStr ? new Date(dateStr + "T12:00:00Z") : new Date(Date.now() + 45 * 86400000);
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
  }

  function calculatePetImport(petCount, serviceTier, arrivalDateStr) {
    const n = Math.max(1, Math.min(8, Number(petCount) || 1));
    // Official Tocumen arrival cash fees: $130 MINSA home quarantine + ~$16 MIDA per pet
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

    const baseDate = arrivalDateStr || addDays("", 45);
    return {
      petCount: n,
      govFees,
      minTotal: minAgency + govFees,
      maxTotal: maxAgency + govFees,
      rabiesDeadline: addDays(baseDate, -30),
      healthCertEarliest: addDays(baseDate, -28),
      minsaEmailStart: addDays(baseDate, -7),
      minsaEmailEnd: addDays(baseDate, -4),
      arrivalDate: baseDate
    };
  }

  window.calculatePanamaPetImport = calculatePetImport;

  function getLang() {
    const saved = localStorage.getItem("pet_lang");
    if (saved === "en" || saved === "es") return saved;
    return cfg.defaultLang || "en";
  }

  function setLang(lang) {
    localStorage.setItem("pet_lang", lang);
    document.documentElement.lang = lang;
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
    });
    refreshCalc();
  }

  function refreshCalc() {
    const countEl = document.getElementById("petCount");
    const tierEl = document.getElementById("serviceTier");
    const dateEl = document.getElementById("arrivalDate");
    if (!countEl || !tierEl || !dateEl) return;

    const lang = getLang();
    const res = calculatePetImport(countEl.value, tierEl.value, dateEl.value);

    document.getElementById("tlPrice").textContent = `$${res.minTotal.toLocaleString()} – $${res.maxTotal.toLocaleString()} USD`;
    const ul = document.getElementById("tlList");
    ul.innerHTML = lang === "es"
      ? `<li><strong>Vacuna rabia:</strong> antes del <strong>${res.rabiesDeadline}</strong> (mín. 30 días previos).</li>
         <li><strong>Certificado zoosanitario + Apostilla:</strong> emitir a partir del <strong>${res.healthCertEarliest}</strong> (máx. 30 días antes).</li>
         <li><strong>Pre-registro Cuarentena Domiciliaria MINSA:</strong> enviar entre <strong>${res.minsaEmailStart} y ${res.minsaEmailEnd}</strong>.</li>
         <li><strong>Tasas en Tocumen (efectivo):</strong> ~$${res.govFees} USD ($130 MINSA + $16 MIDA por mascota).</li>`
      : `<li><strong>Rabies vaccine cutoff:</strong> on or before <strong>${res.rabiesDeadline}</strong> (≥30 days pre-arrival).</li>
         <li><strong>USDA/CFIA Health Cert + Apostille window:</strong> issue after <strong>${res.healthCertEarliest}</strong> (valid ≤30 days).</li>
         <li><strong>MINSA Home Quarantine email filing:</strong> submit between <strong>${res.minsaEmailStart} and ${res.minsaEmailEnd}</strong>.</li>
         <li><strong>Tocumen (PTY) gov fees (cash):</strong> ~$${res.govFees} USD ($130 MINSA + $16 MIDA per pet, included above).</li>`;
  }

  function makeLeadId() {
    const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${cfg.leadPrefix || "PET"}-${ymd}-${rand}`;
  }

  function getUtms() {
    const p = new URLSearchParams(window.location.search);
    return {
      utm_source: p.get("utm_source") || "direct",
      utm_medium: p.get("utm_medium") || "organic",
      utm_campaign: p.get("utm_campaign") || window.location.pathname
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const lang = getLang();
    const consent = document.getElementById("ley81Consent");
    if (!consent || !consent.checked) {
      alert(lang === "es"
        ? "Marca el consentimiento de la Ley 81 de 2019 para conectar tu caso con un agente de reubicación de mascotas en Panamá."
        : "Please check the Panama Law 81 (2019) consent box so we can route your pet travel plan to a vetted Panama relocation specialist.");
      return;
    }

    const res = calculatePetImport(
      document.getElementById("petCount").value,
      document.getElementById("serviceTier").value,
      document.getElementById("arrivalDate").value
    );
    const estStr = `$${res.minTotal.toLocaleString()} - $${res.maxTotal.toLocaleString()} USD`;
    const leadId = makeLeadId();

    const payload = {
      lead_id: leadId,
      vertical: cfg.vertical || "pet_relocation",
      language: lang,
      page_url: window.location.href,
      utms: getUtms(),
      q1_profile: document.getElementById("origin").value,
      q2_zone: document.getElementById("destination").value,
      pet_type: document.getElementById("petType").value,
      pet_count: res.petCount,
      arrival_date: res.arrivalDate,
      q3_outcome: document.getElementById("serviceTier").value,
      q4_blocker: document.getElementById("blocker").value,
      q5_budget: estStr,
      estimated_range: estStr,
      contact_name: document.getElementById("fullName").value.trim(),
      contact_whatsapp: document.getElementById("phone").value.trim(),
      contact_email: document.getElementById("email").value.trim(),
      ley81_consent: true,
      submitted_at: new Date().toISOString()
    };

    if (cfg.webhookUrl) {
      try {
        await fetch(cfg.webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn("Webhook fallback:", err);
      }
    }

    const msg = lang === "es"
      ? `Hola, solicito cotización para importar mascota(s) a Panamá (${leadId}).\nNombre: ${payload.contact_name}\nOrigen: ${payload.q1_profile} → Destino: ${payload.q2_zone}\nMascotas: ${payload.pet_count} (${payload.pet_type})\nFecha vuelo: ${payload.arrival_date}\nServicio: ${payload.q3_outcome}\nEstimado: ${estStr}`
      : `Hi, requesting a Panama pet import & Tocumen clearance quote (${leadId}).\nName: ${payload.contact_name}\nRoute: ${payload.q1_profile} -> ${payload.q2_zone}\nPets: ${payload.pet_count} (${payload.pet_type})\nTarget arrival: ${payload.arrival_date}\nService: ${payload.q3_outcome}\nEstimate: ${estStr}`;

    const waUrl = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    const panel = document.getElementById("resultPanel");
    if (panel) {
      panel.innerHTML = lang === "es"
        ? `<strong>Solicitud registrada (${leadId}).</strong> Rango estimado: <strong>${estStr}</strong>.<br>Toca abajo para enviar tu itinerario por WhatsApp al agente local en Panamá:<br><a class="wa-link" href="${waUrl}" target="_blank" rel="noopener">Enviar Plan de Mascota por WhatsApp →</a>`
        : `<strong>Plan logged (${leadId}).</strong> Estimated range: <strong>${estStr}</strong>.<br>Tap below to send your pet import timeline on WhatsApp for immediate document verification:<br><a class="wa-link" href="${waUrl}" target="_blank" rel="noopener">Send Pet Travel Brief on WhatsApp →</a>`;
      panel.classList.add("show");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".lang-toggle button").forEach((b) =>
      b.addEventListener("click", () => setLang(b.getAttribute("data-lang-btn")))
    );
    const dEl = document.getElementById("arrivalDate");
    if (dEl && !dEl.value) dEl.value = addDays("", 45);

    const defOrigin = document.body.getAttribute("data-default-origin");
    const origEl = document.getElementById("origin");
    if (defOrigin && origEl) origEl.value = defOrigin;

    ["petCount", "serviceTier", "arrivalDate"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener("input", refreshCalc); el.addEventListener("change", refreshCalc); }
    });
    const form = document.getElementById("petForm");
    if (form) form.addEventListener("submit", handleSubmit);
    setLang(getLang());
  });
})();
