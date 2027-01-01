(function () {
'use strict';
const kind='pet',prefix='PET',cfg=window.LEADGEN_CONFIG||{};
function configured(){
  return cfg.leadPrefix===prefix && /^[1-9][0-9]{7,14}$/.test(cfg.whatsappNumber) &&
         ['es','en'].includes(cfg.defaultLang) && !cfg.webhookUrl;
}
if(!configured())return;
const photo='assets/pet.webp';
const areaPhotos={};

const SPEC = {"en": {"terms": "I authorize Panama Pet Import Network to share my WhatsApp number and pet travel itinerary with Panama International Movers only to contact me, verify documents and quote this Panama destination service.", "fields": [{"id": "origin", "values": ["United States (USDA APHIS)", "Canada (CFIA)", "Europe / UK", "Latin America"]}, {"id": "destination", "values": ["Panama City / Metro", "Coronado / Pacific Beaches", "Boquete / Chiriquí", "Pedasí / Playa Venao / Azuero", "Bocas del Toro / Other"]}, {"id": "petType", "values": ["Dog (In-Cabin)", "Dog (Cargo / Large Breed)", "Cat", "Multiple Pets (Dogs & Cats)"]}, {"id": "serviceTier", "values": ["Document Audit + MINSA Filing + Tocumen PTY Clearance", "PTY Clearance + Ground Transfer (City/Coronado/Boquete)", "Full Door-to-Door Relocation (Flights + IATA Crate + Customs)"]}]}, "es": {"terms": "Autorizo a Red Importación de Mascotas Panamá a compartir mi número de WhatsApp e itinerario con Panama International Movers únicamente para contactarme, verificar documentos y cotizar este servicio en destino en Panamá.", "fields": [{"id": "origin", "values": ["Estados Unidos (USDA APHIS)", "Canadá (CFIA)", "Europa / Reino Unido", "América Latina"]}, {"id": "destination", "values": ["Ciudad de Panamá / Área metropolitana", "Coronado / Playas del Pacífico", "Boquete / Chiriquí", "Pedasí / Playa Venao / Azuero", "Bocas del Toro / Otro"]}, {"id": "petType", "values": ["Perro en cabina", "Perro en bodega o de raza grande", "Gato", "Varias mascotas (perros y gatos)"]}, {"id": "serviceTier", "values": ["Revisión de documentos, trámite MINSA y despacho en Tocumen", "Despacho en Tocumen y traslado terrestre", "Traslado puerta a puerta con vuelo, jaula y aduana"]}]}};
const FIELDS = {"origin": ["United States (USDA APHIS)", "Canada (CFIA)", "Europe / UK", "Latin America"], "destination": ["Panama City / Tocumen PTY", "Coronado / Pacific Beaches", "Boquete / Chiriquí", "Pedasí / Playa Venao / Azuero", "Bocas del Toro / Other"], "petType": ["Dog (In-Cabin / Small)", "Dog (Cargo / Large Breed)", "Cat (In-Cabin or Cargo)", "Multiple Pets (Dogs & Cats)"], "serviceTier": ["tocumen_clearance", "clearance_and_transfer", "full_door_to_door"]};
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


window.calculatePanamaPetImport=calculatePetImport;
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
  // Count group sessions only. No cookie, form fields, personal contact details or URL are sent.
  function groupSession(source) {
    const off={source, ready(){}, prepare(){}, click(){}};
    try {
      const stop=Date.parse('2027-01-13T00:00:00-05:00');
      if(Date.now()>=stop || location.origin!==cfg.domain || navigator.webdriver ||
         navigator.globalPrivacyControl || navigator.doNotTrack==='1' ||
         /bot\b|crawler|spider|facebookexternalhit|headlesschrome|preview|facebot/i.test(navigator.userAgent))return off;
      const channelPattern=/^facebook-(expats|coronado|g0[123])$/;
      const [,raw,pageToken]=source.split('|'), page=pageToken.slice(0,-1);
      if(page==='unknown')return off;
      const key='lg-group-v1', now=Date.now();
      let prev=null;
      try { prev=JSON.parse(sessionStorage.getItem(key)); }catch(_){}
      const valid=prev && /^[0-9a-f]{32}$/.test(prev.sid) && channelPattern.test(prev.group) &&
          Number.isFinite(prev.at) && prev.at<=now && now-prev.at<1800000;
      function clearSource(){
        try {sessionStorage.removeItem(key)} catch(_){}
        return off;
      }
      let group=raw.startsWith('tag-')?raw.slice(4):'';
      if(!channelPattern.test(group)){
        // Only continue the same tab on a reload or an internal calculator link.
        if(!valid || new URLSearchParams(location.search).has('utm_source') || raw!=='unknown' && !raw.startsWith('ref-'))return clearSource();
        const reload=['reload','back_forward'].includes(performance.getEntriesByType('navigation')[0]?.type) &&
            prev.page===page && history.state?.lgSession===prev.sid;
        const internal=document.referrer && new URL(document.referrer).origin===location.origin &&
            new URL(document.referrer).pathname===prev.path && raw==='unknown';
        if(!reload && !internal)return clearSource();
        group=prev.group;
      }
      const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
      const sid=valid && prev.group===group?prev.sid:hex(crypto.getRandomValues(new Uint8Array(16)));
      const promises=new WeakMap();
      const channel='[SRC-V1|tag-'+group+'|'+page+']';
      const send=async event=>{
        try {
          if(Date.now()>=stop)return;
          const res=await fetch('https://lg-pty-f3ea033327.netlify.app/.netlify/functions/registro',{
            method:'POST',body:[group,page,sid,event].join('|'),keepalive:true,credentials:'omit',
            referrerPolicy:'no-referrer',cache:'no-store',redirect:'error'
          });
          return res.ok;
        } catch(_) {return false}
      };
      let viewed=false;
      function visible(){
        if(viewed || document.visibilityState!=='visible' || document.prerendering)return;
        viewed=true;
        document.removeEventListener('visibilitychange',visible);
        document.removeEventListener('prerenderingchange',visible);
        try {
          sessionStorage.setItem(key,JSON.stringify({sid,group,page,path:location.pathname,at:now}));
          history.replaceState({...history.state,lgSession:sid},'');
        }catch(_){}
        send('view').then(ok=>{
          if(!ok)window.addEventListener('online',()=>send('view'),{once:true});
        });
      }
      return {source:channel,
        ready(){
          try {
            document.addEventListener('visibilitychange',visible);
            document.addEventListener('prerenderingchange',visible);
            visible();
          }catch(_){}
        },
        prepare(el,id){
          try {
            promises.delete(el);
            if(!/^(PET-\d{8}-[A-F0-9]{10}|(?:GAS|INSP)-\d{8}-[A-F0-9]{8})$/.test(id))return;
            const bytes=new TextEncoder().encode('leadgen-v1|'+id);
            promises.set(el,crypto.subtle.digest('SHA-256',bytes).then(b=>hex(new Uint8Array(b))).catch(()=>''));
          }catch(_){}
        },
        click(e,el){
          try {
            if(!e.isTrusted || e.defaultPrevented || !viewed ||
               !(e.type==='click' && e.button===0 || e.type==='auxclick' && e.button===1))return;
            const pending=promises.get(el);
            if(pending)pending.then(proof=>{if(proof && !e.defaultPrevented)send(proof)});
          }catch(_){}
        }
      };
    } catch(_) {return off}
  }
  const meter=groupSession(sourceLine());
  const requestSource=meter.source;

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
      const hash = ["#plans", "#rules", "#pricing", "#routes", "#faq", "#calculator"].includes(location.hash) ? location.hash : "";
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


const $=id=>document.getElementById(id), app=$('app'), drawer=$('drawer');
const route=document.documentElement.dataset.route||'';
const languageKey=kind==='property'?'inspect_lang':kind+'_lang';
let lang=linkLanguage()||cfg.defaultLang;
try {
  const saved=localStorage.getItem(languageKey);
  if(!linkLanguage()&&['en','es'].includes(saved))lang=saved;
} catch(_) {}
const t=(en,es)=>lang==='en'?en:es, money=n=>'$'+n.toLocaleString('en-US'), range=(a,b)=>money(a)+'–'+money(b);
const icons={
  down:'<path d="m6 9 6 6 6-6"/>',
  right:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>',
  pin:'<path d="M20 10c0 5.8-8 12-8 12S4 15.8 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.9"/>',
  floor:'<path d="M10 3H3v18h18V3h-6M3 11h6v5m0 5v-1m12-9h-5m-3 0H9"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  minus:'<path d="M4 12h16"/>',
  chat:'<path d="M4 16.6a9.3 9.3 0 1 1 3.4 3.2L2.7 21z"/><path d="M8 7q-.9.25-.65 2.1c.55 4.3 4.3 7.3 7.45 7.3q1.6 0 1.85-1.65l-2.65-1.38-1.15 1.02a8.3 8.3 0 0 1-3.32-3.22l.95-1.32L9.15 7Z" fill="currentColor" stroke="none"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  plane:'<path d="M20 3c-1.9-1.7-4.1 1.4-6.9 4.1L3 6.1 1 8l8.3 3.8-4.4 5.8-2.7-.3-1.2 1.2 4.4 1.6 1.6 3.3 1.1-1.5-.1-2.6 5.6-4L17.4 23l1.8-1.9-1.1-10.3C20.8 8 23.1 5 20 3Z" fill="currentColor" stroke="none"/>',
  alert:'<path d="m10.4 4.5-8 14a1.8 1.8 0 0 0 1.6 2.7h16a1.8 1.8 0 0 0 1.6-2.7l-8-14a1.85 1.85 0 0 0-3.2 0ZM12 9v5m0 3v.1"/>'
};
const icon=n=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n]+'</svg>';
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const values=id=>SPEC[lang].fields.find(f=>f.id===id).values;
const val=id=>values(id)[FIELDS[id].indexOf(state[id])];
const pick=(id,label,names=values(id),glyph='',placeholder=false)=>`<label class="pick${glyph?' withico':''}" for="${id}"><span>${label}</span>${glyph?icon(glyph):''}<select id="${id}" required data-field>${placeholder?'<option disabled '+(!state[id]?'selected':'')+' value="">'+t('Choose…','Elige…')+'</option>':''}${names.map((n,i)=>'<option '+(FIELDS[id][i]===state[id]?'selected ':'')+'value="'+escapeHTML(FIELDS[id][i])+'">'+escapeHTML(n)+'</option>').join('')}</select>${icon('down')}</label>`;
const languages=()=>`<nav class="langs" aria-label="${t('Language','Idioma')}">${['en','es'].map(l=>`<button type="button" lang="${l}" aria-pressed="${lang===l}" data-lang="${l}">${l.toUpperCase()}</button>`).join('')}</nav>`;
const cta=label=>`<button class="primary" type="button" id="start">${icon('chat')}<span>${label}</span>${icon('right')}</button>`;
const number=(id,label,limit)=>`<div class="number"><label for="${id}">${label}</label><div><button type="button" data-step="-1" aria-label="${t('Decrease','Reducir')}">${icon('minus')}</button><input id="${id}" data-field type="number" required min="1" max="${limit}" inputmode="numeric" step="1" value="${escapeHTML(state[id])}"><button type="button" data-step="1" aria-label="${t('Increase','Aumentar')}">${icon('plus')}</button></div></div>`;
const imageSet=src=>src.replace('.webp','-800.webp')+' 800w, '+src+' 1440w';
function figure(alt){
  const src=areaPhotos[state.zone]||photo;
  return `<img src="${src}" srcset="${imageSet(src)}" sizes="(max-width: 820px) 100vw, (max-width: 1600px) 50vw, 800px" width="1440" height="960" alt="${escapeHTML(alt)}" decoding="async" fetchpriority="high">`;
}
function bottom(label,questions,partner){
  return `<section class="bottom wrap" id="faq"><div><h2>${label}</h2></div><div>${questions.map(([title,copy])=>`<details><summary>${title}${icon('plus')}</summary><p>${copy}</p></details>`).join('')}</div></section>`;
}
function draw(selected=false){
  document.documentElement.lang=lang;
  app.innerHTML=page();
  app.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();const target=$(a.getAttribute('href').slice(1));if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'})}});
  app.querySelectorAll('[data-lang]').forEach(el=>el.onclick=()=>{if(el.dataset.lang!==lang){lang=el.dataset.lang;try{localStorage.setItem(languageKey,lang)}catch(_){}draw(true);app.querySelector('[data-lang="'+lang+'"]').focus({preventScroll:true})}});
  app.querySelectorAll('[data-field]').forEach(el=>el.oninput=el.onchange=()=>{state[el.id]=el.value;refresh()});
  app.querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>{
    const box=el.parentElement.querySelector('input');
    box.value=String(Math.min(Number(box.max),Math.max(1,(+box.value||0)+Number(el.dataset.step))));
    box.dispatchEvent(new Event('input'))
  });
  if(typeof activate==='function')activate();
  $('start').onclick=()=>{if($('start').disabled)return;showQuote()};
  refresh();
  document.querySelectorAll('[data-en][data-es]').forEach(el=>el.textContent=el.dataset[lang]);
  const desc=document.querySelector('meta[name="description"]');
  if(desc)desc.content=desc.getAttribute('data-meta-'+lang);
  syncLanguageLinks(lang,selected);
  renderedSearch=location.search;
  try{installSharing(lang)}catch(_){}
}

const state={petCount:'1',serviceTier:route==='tocumen'?'tocumen_clearance':'clearance_and_transfer',origin:route==='ca'?FIELDS.origin[1]:route==='us'?FIELDS.origin[0]:'',destination:'',arrivalDate:'',petType:'',fullName:''};
const partner='Panama International Movers';
const logo='<svg viewBox="0 0 52 46" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 38c1-6 0-10-2-14C4 11 17 3 27 6c7 2 7 9 13 9h6c4 12-4 16-16 15v8M10 19C-3 38 16 39 19 25l2-10"/><circle cx="31" cy="16" r="2" fill="currentColor" stroke="none"/><path d="m42 16 4 4M12 40h19" stroke="#e46430"/></svg>';
const serviceNames=()=>t(['Airport clearance','Clearance + ride','Door to door'],['Solo trámites','Trámites + viaje','Puerta a puerta']);
function page(){
 const title=({us:t('From the US <span>to Panama.</span>','De EE. UU. <span>a Panamá.</span>'),ca:t('From Canada <span>to Panama.</span>','De Canadá <span>a Panamá.</span>'),tocumen:t('Landing at <span>Tocumen?</span>','¿Llegas a <span>Tocumen?</span>'),road:t('Boquete or <span>Coronado?</span>','¿Boquete o <span>Coronado?</span>')})[route];
 return `<header class="top wrap"><a href="/" class="brand">${logo}Panama Pet Import</a><a href="#plans">${t('Compare services','Comparar servicios')}</a><a href="#faq">${t('Travel questions','Preguntas')}</a>${languages()}</header>
 <main class="petMain"><section class="petHero wrap"><div class="petText">
 <h1>${title||t('Flying to Panama <span>with your pet?</span>','¿Vuelas a Panamá <span>con tu mascota?</span>')}</h1>
 <p>${({road:t('Compare airport assistance with a ride from Tocumen to your new home.','Compara la asistencia en Tocumen con el traslado hasta tu nueva casa.'),tocumen:t('Already have a ride? Start with airport clearance and document review.','¿Ya tienes transporte? Empieza por la revisión de documentos y el trámite de llegada.'),us:t('Plan airport pickup and your next drive. Add your arrival date to get a paperwork reminder.','Planea la recogida y el traslado. Agrega tu fecha de llegada para ver cuándo revisar los documentos.'),ca:t('Compare help at Tocumen with a full move from Canada for your dog or cat.','Compara la asistencia en Tocumen con el traslado completo de tu mascota desde Canadá.')})[route]||t('Plan for the cost of getting your dog or cat from Tocumen Airport to your new front door.','Calcula cuánto te puede costar llevar a tu perro o gato desde Tocumen hasta tu nueva casa.')}</p></div>
 <figure>${figure(t('Illustration of a retriever at the door of a travel kennel','Ilustración de un perro en la puerta de su jaula de viaje'))}
 <svg class="route" viewBox="0 0 190 90" fill="none" aria-hidden="true"><path d="M4 73C56 92 112 37 80 32S79 106 168 16" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 5" stroke-linecap="round"/><g transform="translate(147 1) scale(1.4)">${icons.plane}</g></svg></figure>
 </section>
 <section id="calculator" class="ticket wrap">
 <div class="booking">${pick('serviceTier',t('Help needed','Servicio'),serviceNames())}${number('petCount',t('Pets','Mascotas'),8)}</div>
 <div class="cost"><div><span>${t('Estimated budget','Costo estimado')}</span><div class="price" aria-live="polite"><span id="price"></span><small>USD</small></div></div><p id="reserve"></p></div>
 <div class="planIt">${cta(t('Get a travel quote','Pedir cotización'))}<p>${t('Review your request before sending.','Revisa tu solicitud antes de enviarla.')}</p></div></section>
 <section class="wrap plans" id="plans"><div><h2>${t('What kind of help do you need?','¿Qué ayuda necesitas?')}</h2><p>${t('Compare budgets for your pet count. Confirm what’s included in writing.','Compara los rangos para tus mascotas. Confirma por escrito qué incluyen.')}</p></div>
 <div class="levels" id="pricing">${serviceNames().map((n,i)=>`<button class="level" type="button" data-plan="${i}"><span><b>${n}</b><small>${t(['Documents and arrival clearance at Tocumen.','Airport clearance plus a ride to your destination in Panama.','Ask for a breakdown of flights, crate, pickup and delivery.'],['Documentos y trámite de llegada en Tocumen.','Trámites de llegada y transporte hasta tu destino en Panamá.','Pide un desglose de vuelos, jaula, recogida y entrega.'])[i]}</small></span><span id="cost${i}"></span>${icon('right')}</button>`).join('')}</div></section>
 <section class="depart wrap"><span>${t('Leaving Panama with a pet?','¿Sales de Panamá con tu mascota?')}</span><button id="depart">${t('Ask for a departure review','Pedir revisión de salida')} ${icon('right')}</button></section>
 ${bottom(t('Before your flight','Antes del vuelo'),[
 [t('Does this cover the flight?','¿Incluye el vuelo?'),t('Airport clearance and ground transfer estimates exclude airfare. For a door-to-door move, ask for a written breakdown of the flight, crate and handling.','El trámite en el aeropuerto y el traslado terrestre excluyen el pasaje aéreo. Si eliges puerta a puerta, pide el detalle de vuelo, jaula y manejo.')],
 [t('What if I don’t have a date yet?','¿Y si todavía no tengo fecha?'),t('Use the range now. Once you have a target arrival date, enter it in the trip planner to see when to review the paperwork with your provider.','Puedes ver el costo ahora. Cuando tengas una fecha tentativa de llegada, ponla en el plan para ver cuándo revisar los documentos con el proveedor.')],
 [t('Who can see my itinerary?','¿Quién puede ver mi itinerario?'),t('You can check costs without a name or phone number. If you send a request and authorize sharing, Panama Pet Import Network can share your itinerary and WhatsApp number with Panama International Movers. Availability needs confirmation.','No necesitas dar tu nombre ni teléfono para ver el costo. Si envías la solicitud y das permiso, la red puede compartir tu itinerario y número de WhatsApp con Panama International Movers. La disponibilidad está por confirmar.')]],'Panama Pet Import Network')}</main>`;
}
function activate(){
  $('depart').onclick=()=>showQuote(true);
  document.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>{state.serviceTier=FIELDS.serviceTier[+b.dataset.plan];$('serviceTier').value=state.serviceTier;refresh();$('serviceTier').focus({preventScroll:true});document.querySelector('.ticket').scrollIntoView({block:'center'})});
}
function refresh(){
  const valid=$('petCount').validity.valid;
  $('start').disabled=!valid;
  const r=calculatePetImport(state.petCount,state.serviceTier,'');
  $('price').textContent=valid?range(r.minTotal,r.maxTotal):'—';
  if($('price').classList)$('price').classList.toggle('wide',$('price').textContent.length>14);
  $('reserve').textContent=valid?t('Includes '+money(r.govFees)+' set aside for fees.','Incluye '+money(r.govFees)+' de reserva para trámites.'):t('Enter 1 to 8 pets.','Indica de 1 a 8 mascotas.');
  FIELDS.serviceTier.forEach((id,i)=>{let cost=calculatePetImport(state.petCount,id,'');$('cost'+i).textContent=valid?range(cost.minTotal,cost.maxTotal):'—';$('cost'+i).parentElement.setAttribute('aria-pressed',state.serviceTier===id)});
}
function brief(){return state.petCount+' '+t(+state.petCount===1?'pet':'pets',+state.petCount===1?'mascota':'mascotas')+' · '+serviceNames()[FIELDS.serviceTier.indexOf(state.serviceTier)]}
function fields(){return pick('origin',t('Traveling from','Origen'),values('origin'),'',true)+pick('destination',t('Destination in Panama','Destino en Panamá'),values('destination'),'',true)+pick('petType',t('Pet & travel mode','Mascota y transporte'),values('petType'),'',true)+`<label class="pick"><span>${t('Target arrival','Llegada prevista')}</span><input required type="date" id="arrivalDate" data-field min="${addDays('',0)}" max="9999-12-31" value="${escapeHTML(state.arrivalDate)}"></label><p id="timeline" class="note" aria-live="polite" hidden></p><label class="pick full"><span>${t('First name','Nombre')}</span><input type="text" data-field id="fullName" required maxlength="100" autocomplete="off" placeholder="${t('Your first name','Tu nombre')}" value="${escapeHTML(state.fullName)}"></label>`}
function timeline(){
  const el=$('timeline'), d=$('arrivalDate');
  if(!d)return;
  el.hidden=!d.validity.valid;
  if(!d.validity.valid)return;
  const review=calculatePetImport(state.petCount,state.serviceTier,d.value).reviewDate;
  const date=new Intl.DateTimeFormat(t('en-US','es-PA'),{dateStyle:'long',timeZone:'UTC'}).format(new Date(review+'T12:00:00Z'));
  el.textContent=review>addDays('',0)?t('Suggested paperwork review with the provider on '+date+'.','Revisión sugerida con el proveedor el '+date+'.'):t('Check the timing with your provider today.','Confirma hoy las fechas con tu proveedor.');
}

// The intake service recognizes these exact lines. A click never records a case.
function validName(value) {
  return value.trim() && value.length<=100 && !/(?:PET|INSP|GAS|SOLAR)-[0-9]{6,8}-|[\u0000-\u001f\u007f-\u009f\u2028\u2029\[\]]/i.test(value);
}
function termsFor(depart) {
  return depart ? t('I want a reply on this WhatsApp line. I do not authorize sharing my details with third parties.','Quiero recibir la respuesta en este WhatsApp. No autorizo compartir mis datos con terceros.') : SPEC[lang].terms;
}
function buildDraft(depart=false, reference='') {
  if(!configured()) return '';
  const day = new Date(Date.now()-5*3600000).toISOString().slice(0,10).replaceAll('-','');
  const ref = reference || prefix+'-'+day+'-'+Array.from(crypto.getRandomValues(new Uint8Array(kind==='pet'?5:4)), b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
  if(depart) return kind!=='pet'?'':t('Please review a request to travel with my pet from Panama','Solicito revisión manual para viajar con mi mascota desde Panamá')+' ('+ref+').\n'+termsFor(true);
  if(!Object.entries(FIELDS).every(([field,choices])=>choices.includes(state[field]))) return '';
  const spec=SPEC[lang];
  if(kind==='pet'){
    if(!validName(state.fullName)||!(Number.isInteger(+state.petCount)&&+state.petCount>=1&&+state.petCount<=8))return '';
    const r=calculatePetImport(state.petCount,state.serviceTier,state.arrivalDate);
    if(!r.arrivalDate || r.arrivalDate<addDays('',0))return '';
    const estimate=money(r.minTotal)+' - '+money(r.maxTotal)+' USD';
    const lines=lang==='es' ? [
      'Hola, solicito cotización para importar mascota(s) a Panamá ('+ref+').',
      'Nombre: '+state.fullName.trim(),'Origen: '+state.origin+' → Destino: '+state.destination,
      'Mascotas: '+r.petCount+' ('+state.petType+')','Fecha vuelo: '+r.arrivalDate,
      'Servicio: '+state.serviceTier,'Estimado: '+estimate
    ] : [
      'Hi, requesting a Panama pet import & Tocumen clearance quote ('+ref+').',
      'Name: '+state.fullName.trim(),'Route: '+state.origin+' -> '+state.destination,
      'Pets: '+r.petCount+' ('+state.petType+')','Target arrival: '+r.arrivalDate,
      'Service: '+state.serviceTier,'Estimate: '+estimate
    ];
    return [...lines,requestSource,'[PET-V1|'+ref+'|'+lang+'] '+spec.terms].join('\n');
  }
  if(kind==='gas' && !(Number.isInteger(+state.units)&&+state.units>=1&&+state.units<=500))return '';
  const lines=spec.fields.map(({id,label})=>label+': '+(id==='units'?String(+state.units):val(id)));
  return [spec.start+' ('+ref+').',...lines,requestSource,spec.marker+spec.terms].join('\n');
}
function showQuote(depart=false) {
  const pet=kind==='pet',gas=kind==='gas',terms=termsFor(depart);
  const title=depart?t('Leaving Panama','Salida de Panamá'):pet?t('Your travel plans','Tu plan de viaje'):gas?t('Test details','Datos de la prueba'):t('Your inspection','Tu inspección');
  const explanation=depart?t('Departures need a separate review. The arrival budget does not apply.','Las salidas se revisan por separado. El costo de llegada no aplica.'):brief();
  const extra=pet&&!depart?t('Your request goes to Panama Pet Import Network. We must confirm provider availability before sharing your itinerary.','Tu consulta llega a Red Importación de Mascotas Panamá. Debemos confirmar disponibilidad antes de compartir tu itinerario.'):'';
  drawer.innerHTML=`<div class="sheetHeader"><b>${t('Request a quote','Pedir cotización')}</b><button class="drawer-close" type="button" aria-label="${t('Close','Cerrar')}">${icon('close')}</button></div>
  <div class="sheet"><h2 id="dtitle">${title}</h2>
  <div class="summary"><span>${escapeHTML(explanation)}</span>${depart?'':'<strong>'+$('price').textContent+' USD</strong>'}</div>
  <form id="request" autocomplete="off"><div class="morefields">${depart?'':fields()}</div>
  ${extra?'<p class="note">'+extra+'</p>':''}
  <label class="consent"><input type="checkbox" id="agree" required><span>${escapeHTML(terms)}</span></label>
  <p role="alert" id="issue" hidden></p>
  <button type="submit" class="primary">${icon('chat')}${t('Review WhatsApp draft','Revisar borrador de WhatsApp')}${icon('right')}</button>
  <p class="note">${t('No payment or booking here. You choose whether to send.','Sin cobros ni reservas aquí. Tú decides si lo envías.')}</p></form>
  <div id="draft" hidden><h3 class="draftHeading" tabindex="-1">${t('One step left','Falta un paso')}</h3>
  <p class="note">${t('Open WhatsApp and tap Send to deliver your request. Nothing has been sent yet.','Abre WhatsApp y pulsa Enviar para entregar tu solicitud. Todavía no se ha enviado.')}</p>
  <a class="primary wa-link" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${icon('chat')}${t('Open WhatsApp','Abrir WhatsApp')}${icon('right')}</a>
  <button type="button" id="edit">${t('Edit details','Editar datos')}</button>
  <details open><summary>${t('Your WhatsApp message','Tu mensaje de WhatsApp')}${icon('plus')}</summary><p id="message" dir="auto"></p></details></div></div>`;
  drawer.querySelector('.drawer-close').onclick=()=>drawer.close();
  const consent=$('agree'),req=$('request'),draft=$('draft'),link=draft.querySelector('a'),error=$('issue');
  const statement=drawer.querySelector('.consent span');
  let approved='', prepared='', number='';
  function snapshot(){
    if(!configured()||!drawer.open||statement.textContent!==termsFor(depart))return '';
    if(!depart){
      for(const el of document.querySelectorAll('[data-field]')){
        if(!el.validity.valid||state[el.id]!==el.value)return '';
        if(el.tagName==='SELECT'&&req.contains(el)&&el.selectedOptions[0]?.textContent!==val(el.id))return '';
      }
      if(gas&&FIELDS.propType[+document.querySelector('[name=gasType]:checked')?.value]!==state.propType)return '';
      if(pet&&(!validName(state.fullName)||state.arrivalDate<addDays('',0)))return '';
    }
    return JSON.stringify([lang,cfg.whatsappNumber,depart,terms,depart?{}:state]);
  }
  function clear(){
    approved=prepared=number='';
    consent.checked=false;
    link.removeAttribute('href');
    $('message').textContent='';
    req.hidden=false;draft.hidden=true;error.hidden=true;
  }
  function fail(){
    clear();
    error.textContent=t('Check the details and confirm permission again.','Revisa los datos y confirma la autorización de nuevo.');
    error.hidden=false;error.scrollIntoView({block:'nearest'});
  }
  function review(){
    if(pet&&!depart){
      const n=$('fullName');
      n.setCustomValidity(n.value&&!validName(n.value)?t('Check your name.','Revisa el nombre.'):'');
      $('arrivalDate').min=addDays('',0);
      timeline();
    }
    if(gas){
      const flag=$('review');
      flag.hidden=!SPEC[lang].review_zones.includes(val('zone'));
      flag.textContent=t('We must confirm coverage in this area before sharing your request.','Debemos confirmar la cobertura de esta zona antes de compartir tu solicitud.');
    }
  }
  req.querySelectorAll('[data-field]').forEach(el=>{
    el.oninput=el.onchange=()=>{if(state[el.id]!==el.value){state[el.id]=el.value;clear()}review()};
  });
  consent.onchange=()=>{if(!consent.checked)clear();else approved=snapshot()};
  req.onreset=()=>drawer.close();
  req.onsubmit=ev=>{
    ev.preventDefault();review();
    if(req.hidden)return;
    if(!req.reportValidity()||!consent.checked||!approved||approved!==snapshot())return fail();
    const msg=buildDraft(depart);
    if(!msg||msg.length>1000)return fail();
    number=cfg.whatsappNumber;
    prepared='https://wa.me/'+number+'?text='+encodeURIComponent(msg).replaceAll("'","%27");
    $('message').textContent=msg;link.href=prepared;
    if(!depart)meter.prepare(link,msg.split('\n',1)[0].match(/\(([A-Z0-9-]+)\)\.$/)?.[1]||'');
    req.hidden=true;draft.hidden=false;drawer.scrollTop=0;
    draft.querySelector('h3').focus({preventScroll:true});
  };
  function check(e){
    if(!consent.checked||!approved||approved!==snapshot()||!prepared||link.href!==prepared||cfg.whatsappNumber!==number||draft.hidden){
      e.preventDefault();fail();return;
    }
    if(!depart)meter.click(e,link);
  }
  for(const ev of ['click','auxclick','contextmenu'])link.addEventListener(ev,check);
  $('edit').onclick=()=>{clear();drawer.scrollTop=0;req.querySelector('select,input').focus({preventScroll:true})};
  review();drawer.showModal();drawer.scrollTop=0;
}
function dismiss(){
  if(drawer.open)drawer.close();
  drawer.replaceChildren();
}

function boot(){
  if(!configured()||!drawer||!drawer.showModal||!window.crypto?.getRandomValues||!app)return;
  drawer.addEventListener('close',()=>{if(!drawer.open)drawer.replaceChildren()});
  drawer.addEventListener('click',e=>{
    if(e.target!==drawer)return;
    const b=drawer.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)drawer.close();
  });
  window.addEventListener('pagehide',dismiss);
  window.addEventListener('pageshow',e=>{if(e.persisted){dismiss();draw()}});
  window.addEventListener('popstate',()=>{
    dismiss();
    if(location.search===renderedSearch)return;
    lang=linkLanguage()||cfg.defaultLang;draw();
  });
  draw();
  document.body.classList.add('ready');
  meter.ready();
  const hash=location.hash.slice(1);
  if(hash && $(hash))$(hash).scrollIntoView({block:'start'});
}
  boot();
})();
