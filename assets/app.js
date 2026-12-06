
(function () {
  "use strict";
  var NOOP = (function () { var f = function () {}; var p = new Proxy(f, { get: function (t, k) { if (k === Symbol.toPrimitive) return function () { return 0; }; if (k === "length") return 0; if (k === Symbol.iterator) return [][Symbol.iterator]; return p; }, set: function () { return true; }, apply: function () { return p; } }); return p; })();
  var $ = function (s, r) { return ((r && r !== NOOP) ? r : document).querySelector(s) || NOOP; };
  var $$ = function (s, r) { return Array.prototype.slice.call(((r && r !== NOOP) ? r : document).querySelectorAll(s)); };
  var won = function (n) { return "₩" + Math.round(n).toLocaleString("ko-KR"); };
  function jong(w) { var c = w.charCodeAt(w.length - 1) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : 0; }
  var eul = function (w) { return w + (jong(w) ? "을" : "를"); };
  var euro = function (w) { var j = jong(w); return w + (j && j !== 8 ? "으로" : "로"); };

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(msg) {
    $("#toastMsg").textContent = msg;
    var t = $("#toast");
    t.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-show"); }, 2200);
  }

  /* ---------- nav sheet ---------- */
  var sheet = $("#sheet"), openBtn = $("#menuOpen");
  function setSheet(open) {
    sheet.classList.toggle("is-open", open);
    openBtn.setAttribute("aria-expanded", String(open));
    openBtn.setAttribute("aria-label", open ? "전체 메뉴 닫기" : "전체 메뉴 열기");
    document.documentElement.classList.toggle("menu-open", open);
  }
  openBtn.addEventListener("click", function () { setSheet(!sheet.classList.contains("is-open")); });
  $$("a", sheet).forEach(function (a) { a.addEventListener("click", function () {
    setSheet(false);
    if (a.getAttribute("href") === location.hash) setTimeout(route, 0);
  }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheet.classList.contains("is-open")) { setSheet(false); openBtn.focus(); } });
  document.addEventListener("click", function (e) { if (sheet.classList.contains("is-open") && !e.target.closest(".nav")) setSheet(false); });
  $("#scrim").addEventListener("click", function () { setSheet(false); });

  /* ---------- plans ---------- */
  var PLANS = {
    solo: [
      { id: "day", name: "일일권", desc: "필요한 날만 라운지 이용", price: 15000, unit: "일", perPerson: true },
      { id: "free", name: "자유석", desc: "라운지 어디든 매일", price: 250000, unit: "월", perPerson: true },
      { id: "fixed", name: "고정석", desc: "2F 나만의 책상과 수납장", price: 350000, unit: "월", perPerson: true, badge: "가장 많이 골라요" }
    ],
    team: [
      { id: "room1", name: "1인실", desc: "문 닫히는 나만의 방", price: 550000, unit: "월" },
      { id: "room4", name: "4인실", desc: "작은 팀의 첫 사무실", price: 1600000, unit: "월" },
      { id: "room10", name: "10인실", desc: "회의 테이블까지 들어가요", price: 3800000, unit: "월" }
    ],
    address: [
      { id: "virtual", name: "비상주 오피스", desc: "사업자 주소와 우편 수령", price: 44000, unit: "월" }
    ]
  };
  var DEFAULTS = { solo: "fixed", team: "room1", address: "virtual" };
  var DISCOUNT = { 1: 0, 6: 0.05, 12: 0.1 };
  var state = { group: "solo", plan: "fixed", people: 1, term: 1 };

  var PROMO = 0.5;
  function promoOn() { return state.plan === "free"; }

  function findPlan(id) {
    for (var g in PLANS) for (var i = 0; i < PLANS[g].length; i++) if (PLANS[g][i].id === id) return { group: g, plan: PLANS[g][i] };
    return null;
  }

  function renderPlans() {
    var box = $("#plans");
    box.innerHTML = PLANS[state.group].map(function (p) {
      var on = p.id === state.plan;
      return '<button type="button" class="plan" role="radio" data-plan="' + p.id + '" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '">' +
        '<span class="plan__radio" aria-hidden="true"></span>' +
        '<span><span class="plan__name">' + p.name + (p.badge ? ' <span class="badge">' + p.badge + "</span>" : "") + "</span>" +
        '<span class="plan__desc">' + p.desc + "</span></span>" +
        (p.id === "free" && promoOn()
          ? '<span class="plan__price"><s><span class="sr-only">정가 </span>' + won(p.price) + '</s><b>' + won(p.price * PROMO) + "</b><span>첫 달 · 1인</span></span></button>"
          : '<span class="plan__price"><b>' + won(p.price) + "</b><span>/" + p.unit + (p.perPerson ? " · 1인" : "") + "</span></span></button>");
    }).join("");
    $$("#groupSeg button").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.group === state.group)); });
  }

  function calc() {
    var p = findPlan(state.plan).plan;
    var people = p.perPerson ? state.people : 1;
    var isDay = p.unit === "일";
    $("#people").textContent = state.people + "명";
    $("#minus").disabled = state.people <= 1;
    $("#plus").disabled = state.people >= 10;
    $("#stepper").hidden = !p.perPerson;
    $("#peopleHint").textContent = p.perPerson ? "일일권·자유석·고정석에 적용돼요" : state.group === "team" ? "팀 요금은 인원과 무관해요" : "주소만 요금은 인원과 무관해요";
    $("#promoBanner").hidden = !promoOn();
    $("#promoRow").hidden = !promoOn();
    $("#termRow").classList.toggle("is-disabled", isDay);
    $$("#termSeg button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.dataset.term === state.term)); });
    if (isDay) {
      var day = p.price * people;
      $("#monthlyLabel").textContent = "1일 예상 금액";
      $("#totalLabel").textContent = "총 금액 (1일)";
      $("#monthly").textContent = won(day);
      $("#total").textContent = won(day);
    } else {
      var monthly = p.price * people * (1 - DISCOUNT[state.term]);
      $("#monthlyLabel").textContent = "월 예상 금액";
      var off = promoOn() ? monthly * PROMO : 0;
      $("#totalLabel").textContent = "총 금액 (" + state.term + "개월" + (off ? ", 첫 달 할인 반영" : "") + ")";
      $("#monthly").textContent = won(monthly);
      $("#promoAmt").textContent = "−" + won(off);
      $("#total").textContent = won(monthly * state.term - off);
    }
    var cta = $("#planCta");
    cta.textContent = euro(p.name) + " 투어 예약하기";
    cta.setAttribute("href", "/tour/?plan=" + p.id);
  }

  function selectGroup(g, planId) {
    state.group = g;
    state.plan = planId || DEFAULTS[g];
    renderPlans();
    calc();
  }

  $("#groupSeg").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-group]");
    if (b && b.dataset.group !== state.group) selectGroup(b.dataset.group);
  });
  $("#plans").addEventListener("click", function (e) {
    var b = e.target.closest(".plan");
    if (!b) return;
    state.plan = b.dataset.plan;
    renderPlans();
    calc();
    $('.plan[data-plan="' + state.plan + '"]').focus();
    toast(eul(findPlan(state.plan).plan.name) + " 선택했어요");
  });
  $("#plans").addEventListener("keydown", function (e) {
    var list = PLANS[state.group], i = list.findIndex(function (p) { return p.id === state.plan; });
    var d = (e.key === "ArrowDown" || e.key === "ArrowRight") ? 1 : (e.key === "ArrowUp" || e.key === "ArrowLeft") ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    state.plan = list[(i + d + list.length) % list.length].id;
    renderPlans(); calc();
    $('.plan[data-plan="' + state.plan + '"]').focus();
  });
  $("#minus").addEventListener("click", function () { if (state.people > 1) { state.people--; calc(); } });
  $("#plus").addEventListener("click", function () { if (state.people < 10) { state.people++; calc(); } });
  $("#termSeg").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-term]");
    if (b) { state.term = +b.dataset.term; calc(); }
  });

  /* ---------- space filter ---------- */
  $("#spaceFilter").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-filter]");
    if (!b) return;
    var f = b.dataset.filter;
    $$("#spaceFilter button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    $$("#spaces .space").forEach(function (c) { c.hidden = !(f === "all" || c.dataset.cat === f); });
  });

  /* ---------- benefits: D-day ---------- */
  function today0() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function renderDday() {
    var t = today0();
    $$("[data-dday]").forEach(function (b) {
      var p = b.dataset.dday.split("-");
      var diff = Math.round((new Date(+p[0], p[1] - 1, +p[2]) - t) / 864e5);
      b.textContent = diff > 0 ? "D-" + diff : diff === 0 ? "오늘" : "종료";
      b.classList.toggle("badge--grey", diff < 0);
    });
  }

  /* ---------- help: copy ---------- */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.dataset.copy;
      var ok = function () { toast(v + " 복사했어요"); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(ok, ok);
      else ok();
    });
  });

  /* ---------- tour form ---------- */
  var TOUR_PLANS = ["day", "free", "fixed", "room1", "room4", "room10", "virtual"];
  var SIZES = ["1명", "2~4명", "5~10명", "10명 이상"];
  var TIMES = ["10:00", "11:00", "14:00", "16:00", "18:00"];
  var WD = ["일", "월", "화", "수", "목", "금", "토"];
  var LAST = 6;
  var tour = {};
  var tForm = $("#tourForm"), tNext = $("#tourNext"), tPrev = $("#tourPrev");
  var tName = $("#tName"), tPhone = $("#tPhone");
  var PHONE_RE = /^010-\d{4}-\d{4}$/;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function chip(val, label, sub) {
    return '<button type="button" class="chip" data-val="' + val + '" aria-pressed="false">' + label + (sub ? '<span class="x-sep"> · </span><small>' + sub + "</small>" : "") + "</button>";
  }
  function iso(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function dateText(v) {
    var p = v.split("-"), d = new Date(+p[0], p[1] - 1, +p[2]);
    return (d.getMonth() + 1) + "월 " + d.getDate() + "일 (" + WD[d.getDay()] + ")";
  }
  $("#sizeChips").innerHTML = SIZES.map(function (s) { return chip(s, s); }).join("");
  $("#planChips").innerHTML = TOUR_PLANS.map(function (id) { return chip(id, findPlan(id).plan.name); }).join("");
  $("#timeChips").innerHTML = TIMES.map(function (t) { return chip(t, t); }).join("");
  function renderDates() {
    var t = today0(), out = [];
    for (var i = 1; i <= 14; i++) {
      var d = new Date(t); d.setDate(t.getDate() + i);
      if (d.getDay() !== 0) out.push(chip(iso(d), (d.getMonth() + 1) + "/" + d.getDate(), WD[d.getDay()] + (i === 1 ? " · 내일" : "")));
    }
    $("#dateChips").innerHTML = out.join("");
  }

  function fmtPhone(v) {
    var d = v.replace(/\D/g, "").slice(0, 11);
    if (d.length < 4) return d;
    if (d.length < 8) return d.slice(0, 3) + "-" + d.slice(3);
    return d.slice(0, 3) + "-" + d.slice(3, 7) + "-" + d.slice(7);
  }
  function phoneError(final) {
    var d = tour.phone.replace(/\D/g, ""), msg = "";
    if (d.length >= 3 && d.slice(0, 3) !== "010") msg = "010으로 시작하는 휴대폰 번호를 입력해 주세요";
    else if (final && d.length && !PHONE_RE.test(tour.phone)) msg = "휴대폰 번호 11자리를 모두 입력해 주세요";
    $("#tPhoneErr").textContent = msg;
    tPhone.setAttribute("aria-invalid", String(!!msg));
  }

  function valid(step) {
    switch (step) {
      case 1: return tour.name.trim().length >= 2;
      case 2: return PHONE_RE.test(tour.phone);
      case 3: return !!tour.size;
      case 4: return !!tour.plan;
      case 5: return !!(tour.date && tour.time);
      default: return true;
    }
  }

  function syncChips() {
    $$(".chips[data-key]", tForm).forEach(function (g) {
      var v = tour[g.dataset.key];
      $$(".chip", g).forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.val === v)); });
    });
  }

  function renderSummary() {
    var rows = [
      [1, "이름", tour.name.trim()],
      [2, "연락처", tour.phone],
      [3, "인원", tour.size],
      [4, "관심 요금제", tour.plan ? findPlan(tour.plan).plan.name : ""],
      [5, "희망 일시", tour.date ? dateText(tour.date) + " " + tour.time : ""]
    ];
    $("#tourSummary").innerHTML = rows.map(function (r) {
      return '<button type="button" class="row row--btn" data-goto="' + r[0] + '" aria-label="' + r[1] + " 고치기: " + esc(r[2]) + '">' +
        '<span class="row__d">' + r[1] + '</span><span class="row__r val">' + esc(r[2]) + '<svg class="i" aria-hidden="true"><use href="#i-chev"/></svg></span></button>';
    }).join("");
  }

  function updateTour() {
    var s = tour.step;
    $$(".tstep", tForm).forEach(function (el) { el.hidden = +el.dataset.step !== s; });
    $("#tourProgress").setAttribute("aria-valuenow", String(s));
    $("#tourCount").textContent = s + " / " + LAST;
    tPrev.hidden = s === 1;
    tNext.textContent = s === LAST ? "예약 신청하기" : "다음";
    tNext.disabled = !valid(s);
    if (s === 2) $("#tNameEcho").textContent = tour.name.trim() + "님, ";
    if (s === LAST) renderSummary();
  }

  function goStep(s) {
    tour.step = s;
    updateTour();
    window.scrollTo(0, 0);
    var target = s === 1 ? tName : s === 2 ? tPhone : $('.tstep[data-step="' + s + '"] .tstep__q');
    target.focus({ preventScroll: true });
  }

  var EVENTS = { "year-end-networking": "연말 네트워킹 데이", "tax-seminar": "스타트업 세무 기초 세미나", "demo-day": "입주사 데모데이" };
  function resetTour(planParam, eventParam) {
    tour = { step: 1, name: "", phone: "", size: "", plan: "", date: "", time: "", event: EVENTS[eventParam] || "" };
    $("#tourEvent").textContent = tour.event ? "신청 행사: " + tour.event : "";
    $("#tourFrom").hidden = !tour.event;
    if (planParam) {
      if (TOUR_PLANS.indexOf(planParam) >= 0) tour.plan = planParam;
      else if (DEFAULTS[planParam]) tour.plan = DEFAULTS[planParam];
    }
    tName.value = ""; tPhone.value = "";
    $("#tNameErr").textContent = ""; $("#tPhoneErr").textContent = "";
    tPhone.removeAttribute("aria-invalid");
    renderDates();
    syncChips();
    tForm.hidden = false;
    $("#tourDone").hidden = true;
    updateTour();
  }

  tName.addEventListener("input", function () { tour.name = tName.value; tNext.disabled = !valid(1); });
  tPhone.addEventListener("input", function () {
    var f = fmtPhone(tPhone.value);
    tPhone.value = f;
    tour.phone = f;
    phoneError(PHONE_RE.test(f) || f.replace(/\D/g, "").length >= 11);
    tNext.disabled = !valid(2);
  });
  tPhone.addEventListener("blur", function () { phoneError(true); });

  tForm.addEventListener("click", function (e) {
    var c = e.target.closest(".chip");
    if (c) {
      var g = c.closest(".chips[data-key]");
      tour[g.dataset.key] = c.dataset.val;
      syncChips();
      tNext.disabled = !valid(tour.step);
      return;
    }
    var row = e.target.closest("[data-goto]");
    if (row) goStep(+row.dataset.goto);
  });
  tPrev.addEventListener("click", function () { if (tour.step > 1) goStep(tour.step - 1); });
  tForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!valid(tour.step)) { if (tour.step === 2) phoneError(true); return; }
    if (tour.step < LAST) { goStep(tour.step + 1); return; }
    /* 샘플: 아무것도 전송하지 않아요 */
    tForm.hidden = true;
    $("#tourDone").hidden = false;
    window.scrollTo(0, 0);
    $("#doneTitle").focus({ preventScroll: true });
  });

  /* ---------- home ---------- */
  var homeReduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var homeTabs = $$("#homeTabs [role=tab]");
  function selectTab(t, focus) {
    homeTabs.forEach(function (b) {
      var on = b === t;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) t.focus();
  }
  $("#homeTabs").addEventListener("click", function (e) {
    var b = e.target.closest("[role=tab]");
    if (b) selectTab(b);
  });
  $("#homeTabs").addEventListener("keydown", function (e) {
    var i = homeTabs.indexOf(document.activeElement);
    if (i < 0) return;
    var n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? homeTabs.length - 1 : null;
    if (n === null) return;
    e.preventDefault();
    selectTab(homeTabs[(n + homeTabs.length) % homeTabs.length], true);
  });

  var rail = $("#homeRail"), railPrev = $("#railPrev"), railNext = $("#railNext");
  function railBtns() {
    var max = rail.scrollWidth - rail.clientWidth - 2;
    railPrev.disabled = rail.scrollLeft <= 2;
    railNext.disabled = rail.scrollLeft >= max;
    $("#railWrap").classList.toggle("is-end", rail.scrollLeft >= max);
  }
  function railStep(d) {
    var c = rail.querySelector(".x-card");
    var w = c ? c.getBoundingClientRect().width + 16 : rail.clientWidth;
    rail.scrollBy({ left: d * w, behavior: homeReduce ? "auto" : "smooth" });
  }
  railPrev.addEventListener("click", function () { railStep(-1); });
  railNext.addEventListener("click", function () { railStep(1); });
  rail.addEventListener("scroll", railBtns, { passive: true });

  var homeBar = $("#homeBar"), homeHero = $("#homeHero"), homeFinal = $("#homeFinal");
  var onHome = false, barTick = false;
  function updBar() {
    barTick = false;
    if (!onHome) { homeBar.classList.remove("is-show"); return; }
    var show = homeHero.getBoundingClientRect().bottom < 0 && homeFinal.getBoundingClientRect().top > window.innerHeight - 40;
    homeBar.classList.toggle("is-show", show);
  }
  window.addEventListener("scroll", function () { if (!barTick) { barTick = true; requestAnimationFrame(updBar); } }, { passive: true });
  window.addEventListener("resize", function () { updBar(); railBtns(); });
  function homeRoute(on) {
    onHome = on;
    document.documentElement.classList.toggle("x-on-home", on);
    if (on) { renderDday(); requestAnimationFrame(railBtns); }
    updBar();
  }

  /* ---------- router ---------- */
  var pages = $$(".page");
  var routes = pages.map(function (p) { return p.dataset.route; });

  function parse() {
    var h = location.pathname.replace(/index\.html$/, "") + location.search;
    var q = h.indexOf("?");
    var path = q >= 0 ? h.slice(0, q) : h;
    var params = new URLSearchParams(q >= 0 ? h.slice(q + 1) : "");
    if (path.length > 1) path = path.replace(/\/$/, "");
    return { path: path, params: params };
  }

  function route() {
    var r = parse();
    if (routes.indexOf(r.path) < 0) { location.replace("/"); return; r = { path: "/", params: new URLSearchParams() }; }
    pages.forEach(function (p) { p.classList.toggle("is-active", p.dataset.route === r.path); });
    var active = pages[routes.indexOf(r.path)];
    document.title = active.dataset.title;
    $$("[data-link]").forEach(function (a) {
      var on = a.dataset.link === r.path;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });

    var plan = r.params.get("plan");
    if (r.path === "/pricing") {
      if (plan && PLANS[plan]) selectGroup(plan);
      else if (plan && findPlan(plan)) selectGroup(findPlan(plan).group, plan);
      else { renderPlans(); calc(); }
    }
    if (r.path === "/tour") resetTour(plan, r.params.get("event"));
    if (r.path === "/benefits") renderDday();
    homeRoute(r.path === "/");
    $("#ctaBar").hidden = r.path !== "/pricing";
    window.scrollTo(0, 0);

    var to = r.params.get("to");
    var anchor = to && /^[a-z-]+$/.test(to) ? active.querySelector("#" + to + "[data-anchor]") : null;
    if (anchor) {
      if (anchor.classList.contains("space") && anchor.hidden) {
        $$("#spaceFilter button").forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.filter === "all")); });
        $$("#spaces .space").forEach(function (c) { c.hidden = false; });
      }
      var go = function () {
        var top = anchor.getBoundingClientRect().top + window.pageYOffset - $(".nav").offsetHeight - 16;
        window.scrollTo(0, Math.max(0, top));
      };
      requestAnimationFrame(function () { requestAnimationFrame(go); });
      setTimeout(go, 400);
    }
  }

  window.addEventListener("hashchange", route);
  renderPlans();
  calc();
  route();

  /* ---------- skip link ---------- */
  $(".x-skip").addEventListener("click", function (e) {
    e.preventDefault();
    var m = $("#main");
    m.focus({ preventScroll: true });
    m.scrollIntoView();
  });

  /* ---------- scroll reveal ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$(".x-rv, .block, .space, .choose a").forEach(function (el) {
      el.classList.add("x-reveal");
      io.observe(el);
    });
    document.documentElement.classList.add("x-reveal-on");
  }
})();
