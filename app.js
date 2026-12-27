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

  function clearDraftLink() {
    draftId = "";
    const panel = document.getElementById("resultPanel");
    if (!panel) return;
    panel.replaceChildren();
    panel.classList.remove("show");
  }

  function setLang(lang) {
    clearDraftLink();
    localStorage.setItem("pet_lang", lang);
    const approval = document.getElementById("ley81Consent");
    if (approval) approval.checked = false;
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

  let draftId = "";
  function makeLeadId() {
    const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const rand = Array.from(crypto.getRandomValues(new Uint8Array(5)), v => v.toString(16).padStart(2, "0")).join("").toUpperCase();
    return `${cfg.leadPrefix || "PET"}-${ymd}-${rand}`;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const lang = getLang();
    const consent = document.getElementById("ley81Consent");
    if (!consent || !consent.checked) {
      clearDraftLink();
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
    const label = consent.closest("label")?.querySelector("span");
    const statement = label?.getAttribute("data-" + lang);
    if (!statement || statement.trim() !== label.textContent.trim()) {
      clearDraftLink();
      return;
    }
    const leadId = draftId || (draftId = makeLeadId());

    const typedName = document.getElementById("fullName").value.trim();
    if (!typedName || typedName.length > 100 || /[\r\n\[\]]/.test(typedName)) {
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
      q4_blocker: document.getElementById("blocker").value,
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

    const msg = brief + "\n" + marker;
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
      link.addEventListener("click", (event) => {
        if (!consent.checked || draftId !== leadId || !consent.form.checkValidity()) {
          event.preventDefault();
          clearDraftLink();
        }
      });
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
      window.addEventListener("pageshow", clearDraftLink);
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
      form.addEventListener("change", clearDraftLink);
      form.addEventListener("reset", clearDraftLink);
      form.addEventListener("submit", handleSubmit);
    }
    setLang(getLang());
  });
})();
