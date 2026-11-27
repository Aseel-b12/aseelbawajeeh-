/* =====================================================================
   app.js — المنطق: اللغة، العرض، النموذج، الحركات
   ===================================================================== */
(function () {
  "use strict";

  var S = window.SITE;
  var LANG_KEY = "aseel_lang";
  var lang = "ar";
  var loadedAt = Date.now();
  var lastStatus = null; // { type, key, withMail }

  /* ---------- أيقونات (SVG مضمّنة) ---------- */
  var ICONS = {
    layout: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2.2.6 3.5 2.6 3.5 5.5"/>',
    code: '<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
    devices: '<rect x="2.5" y="5" width="14" height="10" rx="2"/><path d="M6 19h7M9.5 15v4"/><rect x="18" y="9" width="4" height="10" rx="1.2"/>',
    repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    mail: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M3 7l9 6 9-6"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    pin: '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5-10-5z"/><path d="M6 11.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-4.5"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>',
    tech: '<path d="M4 17l6-6-6-6M12 19h8"/>',
    heart: '<path d="M12 20s-7.5-4.6-9.3-9.3C1.6 7.5 3.6 4.5 6.7 4.5c1.9 0 3.3 1 5.3 3.1 2-2.1 3.4-3.1 5.3-3.1 3.1 0 5.1 3 4 6.2C19.500 15.400 12 20 12 20z"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
    check: '<path d="M5 12.5l4.500 4.500L19 7.500"/>'
  };
  function icon(name, cls) {
    return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }
  function get(obj, path) {
    return path.split(".").reduce(function (o, k) { return o && o[k]; }, obj);
  }

  /* ---------- اللغة ---------- */
  function initialLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved === "ar" || saved === "en") return saved;
    } catch (e) {}
    return "ar"; // العربية هي الافتراضية
  }

  function setLang(l, persist) {
    lang = l;
    if (persist) { try { localStorage.setItem(LANG_KEY, l); } catch (e) {} }
    var L = S[lang];
    var html = document.documentElement;
    html.lang = lang;
    html.dir = L.dir;
    document.title = L.meta.title;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", L.meta.description);
    $("langBtn").textContent = L.langBtn;
    $("langBtn").setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية");
    $("toTop").setAttribute("aria-label", L.toTop);
    $("profileImg") && $("profileImg").setAttribute("alt", L.hero.photoAlt);

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = get(L, el.getAttribute("data-i18n"));
      if (typeof v === "string") el.textContent = v;
    });

    renderAbout(L); renderSkills(L); renderProjects(L); renderExperience(L);
    renderEducation(L); renderServices(L); renderContactInfo(L); renderServiceOptions(L);
    renderFooter(L);
    clearErrors();
    if (lastStatus) showStatus(lastStatus.type, lastStatus.key, lastStatus.withMail);
    observeReveal();
  }

  /* ---------- عرض الأقسام ---------- */
  function head(title, sub) {
    return '<div class="section__head reveal"><h2>' + esc(title) + "</h2>" + (sub ? "<p>" + esc(sub) + "</p>" : "") + "</div>";
  }

  function renderAbout(L) {
    $("aboutBox").innerHTML = head(L.about.title) +
      '<div class="about reveal">' + L.about.paras.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>";
  }

  function chips(list) {
    return '<div class="chips">' + list.map(function (t) { return '<span class="chip">' + esc(t) + "</span>"; }).join("") + "</div>";
  }
  function renderSkills(L) {
    var k = L.skills;
    $("skillsBox").innerHTML = head(k.title) +
      '<div class="skills">' +
      '<div class="card reveal"><h3>' + icon("tech") + esc(k.techTitle) + "</h3>" + chips(k.tech) + "</div>" +
      '<div class="card reveal"><h3>' + icon("heart") + esc(k.softTitle) + "</h3>" + chips(k.soft) + "</div>" +
      "</div>";
  }

  function projectImage(p, L) {
    if (p.image) {
      return '<img src="' + esc(p.image) + '" alt="' + esc(p[lang].title) + '" loading="lazy">';
    }
    return '<div class="project__ph"><div>' + icon("image") + "<span>" + esc(L.projectsUi.placeholder) + "</span></div></div>";
  }
  function renderProjects(L) {
    var u = L.projectsUi;
    var cards = S.projects.map(function (p, i) {
      var t = p[lang];
      var viewBtn = p.url
        ? '<a class="btn btn--primary btn--sm" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' + esc(u.view) + "</a>"
        : '<span class="btn btn--primary btn--sm" aria-disabled="true">' + esc(u.soon) + "</span>";
      return '<article class="project reveal">' +
        '<div class="project__img">' + projectImage(p, L) + "</div>" +
        '<div class="project__body"><h3>' + esc(t.title) + "</h3><p>" + esc(t.desc) + "</p>" +
        '<div class="tags" dir="ltr">' + p.tech.map(function (x) { return '<span class="tag">' + esc(x) + "</span>"; }).join("") + "</div>" +
        '<div class="project__actions">' + viewBtn +
        '<button type="button" class="btn btn--ghost btn--sm" data-project="' + i + '">' + esc(u.details) + "</button></div></div></article>";
    }).join("");
    $("projectsBox").innerHTML = head(u.title, u.sub) + '<div class="projects">' + cards + "</div>";
    $("projectsBox").querySelectorAll("[data-project]").forEach(function (b) {
      b.addEventListener("click", function () { openModal(parseInt(b.getAttribute("data-project"), 10)); });
    });
  }

  function renderExperience(L) {
    var items = L.experience.items.map(function (it) {
      var body = "";
      if (it.points) body = "<ul>" + it.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>";
      else if (it.text) body = "<p>" + esc(it.text) + "</p>";
      return '<div class="t-item reveal"><h3>' + esc(it.org) + '</h3><div class="t-role">' + esc(it.role) + "</div>" +
        (it.date ? '<span class="t-date">' + esc(it.date) + "</span>" : "") + body + "</div>";
    }).join("");
    $("experienceBox").innerHTML = head(L.experience.title) + '<div class="timeline">' + items + "</div>";
  }

  function renderEducation(L) {
    var e = L.education;
    $("educationBox").innerHTML = head(e.title) +
      '<div class="edu"><div class="card degree reveal">' + icon("cap") +
      '<span class="label">' + esc(e.degreeLabel) + '</span><span class="value">' + esc(e.degree) + "</span></div>" +
      '<div><h3 class="reveal" style="margin-bottom:14px;color:var(--teal)">' + esc(e.coursesTitle) + "</h3>" +
      '<div class="courses">' + e.courses.map(function (c) { return '<div class="course reveal">' + icon("star") + "<span>" + esc(c) + "</span></div>"; }).join("") + "</div></div></div>";
  }

  function renderServices(L) {
    $("servicesBox").innerHTML = head(L.services.title) + '<div class="services">' +
      L.services.items.map(function (s) {
        return '<div class="card service reveal"><div class="service__icon">' + icon(s.icon) + "</div><h3>" + esc(s.title) + "</h3><p>" + esc(s.desc) + "</p></div>";
      }).join("") + "</div>";
  }

  function renderContactInfo(L) {
    var c = L.contact, cfg = S.config;
    $("contactInfo").innerHTML =
      '<a class="info-card" href="mailto:' + esc(cfg.email) + '"><span class="ic">' + icon("mail") + '</span><span><small>' + esc(c.emailLabel) + '</small><b dir="ltr">' + esc(cfg.email) + "</b></span></a>" +
      '<a class="info-card" href="tel:' + esc(cfg.phone) + '"><span class="ic">' + icon("phone") + '</span><span><small>' + esc(c.phoneLabel) + '</small><b dir="ltr">' + esc(cfg.phone) + "</b></span></a>" +
      '<div class="info-card"><span class="ic">' + icon("pin") + '</span><span><small>' + esc(c.locationLabel) + "</small><b>" + esc(c.location) + "</b></span></div>";
  }

  function renderServiceOptions(L) {
    var sel = $("f_service"), cur = sel.selectedIndex;
    var opts = '<option value="">' + esc(L.contact.servicePlaceholder) + "</option>" +
      L.services.items.map(function (s, i) { return '<option value="s' + i + '">' + esc(s.title) + "</option>"; }).join("") +
      '<option value="other">' + esc(L.contact.other) + "</option>";
    sel.innerHTML = opts;
    if (cur > 0) sel.selectedIndex = cur; // يحافظ على الاختيار عند تبديل اللغة
  }

  function renderFooter(L) {
    var links = ["about", "skills", "projects", "experience", "education", "services", "contact"];
    $("footerLinks").innerHTML = links.map(function (k) { return '<a href="#' + k + '">' + esc(L.nav[k]) + "</a>"; }).join("");
    $("copyright").textContent = "© " + S.config.year + " Aseel Bawajeeh — " + L.footer.rights;
  }

  /* ---------- نافذة التفاصيل ---------- */
  var lastFocus = null;
  function openModal(i) {
    var p = S.projects[i], L = S[lang], t = p[lang];
    lastFocus = document.activeElement;
    var link = p.url ? '<a class="btn btn--primary btn--sm" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' + esc(L.projectsUi.view) + "</a>" : "";
    $("modalBody").innerHTML =
      '<div class="project__img">' + projectImage(p, L) + "</div>" +
      '<div class="modal__text"><h3 id="modalTitle">' + esc(t.title) + "</h3><p>" + esc(t.details || t.desc) + "</p>" +
      '<div class="tags" dir="ltr">' + p.tech.map(function (x) { return '<span class="tag">' + esc(x) + "</span>"; }).join("") + "</div>" + link + "</div>";
    $("modal").hidden = false;
    document.body.style.overflow = "hidden";
    $("modal").querySelector(".modal__close").focus();
  }
  function closeModal() {
    $("modal").hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- النموذج ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function clearErrors() {
    document.querySelectorAll(".field").forEach(function (f) { f.classList.remove("invalid"); });
    document.querySelectorAll("[data-err]").forEach(function (e) { e.textContent = ""; });
  }
  function setErr(name, msg) {
    var el = document.querySelector('[data-err="' + name + '"]');
    if (el) { el.textContent = msg; el.parentElement.classList.add("invalid"); }
  }
  function validate(f) {
    var c = S[lang].contact, ok = true;
    clearErrors();
    ["name", "email", "service", "subject", "message"].forEach(function (k) {
      if (!f[k].value.trim()) { setErr(k, c.errRequired); ok = false; }
    });
    if (f.email.value.trim() && !EMAIL_RE.test(f.email.value.trim())) { setErr("email", c.errEmail); ok = false; }
    if (f.message.value.trim() && f.message.value.trim().length < 10) { setErr("message", c.errMin); ok = false; }
    return ok;
  }

  function showStatus(type, key, withMail) {
    var el = $("formStatus");
    lastStatus = { type: type, key: key, withMail: withMail };
    el.className = "status show " + (type === "ok" ? "ok" : "fail");
    el.textContent = S[lang].contact[key];
    if (withMail) {
      el.appendChild(document.createTextNode(" "));
      var a = document.createElement("a");
      a.href = "mailto:" + S.config.email;
      a.textContent = S.config.email;
      a.setAttribute("dir", "ltr");
      el.appendChild(a);
    }
  }

  function onSubmit(ev) {
    ev.preventDefault();
    var form = ev.target, btn = $("sendBtn"), c = S[lang].contact;
    lastStatus = null; $("formStatus").className = "status";

    // حماية: حقل فخ الروبوتات (يجب أن يكون فارغاً) — نتظاهر بالنجاح دون إرسال
    if (form._gotcha.value) { showStatus("ok", "success"); form.reset(); return; }
    if (!validate(form)) { var bad = form.querySelector(".invalid input, .invalid select, .invalid textarea"); bad && bad.focus(); return; }

    // حماية: إرسال سريع جداً (سلوك روبوت) أو تكرار خلال 30 ثانية
    if ((Date.now() - loadedAt) / 1000 < S.config.minFillSeconds) { showStatus("fail", "spam"); return; }
    try {
      var last = parseInt(localStorage.getItem("aseel_last_send") || "0", 10);
      if (Date.now() - last < 30000) { showStatus("fail", "spam"); return; }
    } catch (e) {}

    if (!S.config.formEndpoint || /YOUR_FORM_ID/.test(S.config.formEndpoint)) {
      showStatus("fail", "notConfigured", true);
      return;
    }

    var svcText = form.service.options[form.service.selectedIndex].text;
    var payload = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      service: svcText,
      subject: form.subject.value.trim(),
      message: form.message.value.trim(),
      _subject: "[Portfolio] " + form.subject.value.trim(),
      _gotcha: ""
    };

    btn.disabled = true;
    var old = btn.textContent; btn.textContent = c.sending;

    fetch(S.config.formEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      showStatus("ok", "success");
      form.reset(); renderServiceOptions(S[lang]);
      try { localStorage.setItem("aseel_last_send", String(Date.now())); } catch (e) {}
    }).catch(function () {
      showStatus("fail", "error", true);
    }).then(function () {
      btn.disabled = false; btn.textContent = old;
    });
  }

  /* ---------- حركات الظهور ---------- */
  var io = null;
  function observeReveal() {
    var els = document.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
      }, { threshold: 0.12 });
    }
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- التمرير والقائمة ---------- */
  function onScroll() {
    var y = window.scrollY;
    $("nav").classList.toggle("scrolled", y > 10);
    $("toTop").classList.toggle("show", y > 500);
    var current = "";
    document.querySelectorAll("main section[id]").forEach(function (s) {
      if (s.getBoundingClientRect().top <= 120) current = s.id;
    });
    document.querySelectorAll("#menu a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  }

  /* ---------- التشغيل ---------- */
  function init() {
    $("langBtn").addEventListener("click", function () { setLang(lang === "ar" ? "en" : "ar", true); });
    $("burger").addEventListener("click", function () {
      var open = $("menu").classList.toggle("open");
      $("burger").setAttribute("aria-expanded", String(open));
    });
    $("menu").addEventListener("click", function (e) {
      if (e.target.tagName === "A") { $("menu").classList.remove("open"); $("burger").setAttribute("aria-expanded", "false"); }
    });
    $("toTop").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    $("modal").addEventListener("click", function (e) { if (e.target.hasAttribute("data-close")) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("modal").hidden) closeModal(); });
    $("contactForm").addEventListener("submit", onSubmit);
    window.addEventListener("scroll", onScroll, { passive: true });

    setLang(initialLang(), false);
    onScroll();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
