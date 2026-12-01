/* =========================================================
   2026 부동산학 전공기반비교과프로그램 특강 — main.js
   확정 데이터는 아래 CONFIG 한 곳에서 관리합니다.
   index.html에도 같은 값이 기본 텍스트로 들어 있으니(JS 미작동 대비),
   값을 바꾸면 index.html의 해당 문구와 JSON-LD도 함께 바꿔 주세요.
   ========================================================= */
const CONFIG = {
  event: {
    programLabel: "부동산학 AI전공기반비교과프로그램",
    publicLabel: "누구나 참여 가능한 공개특강",
    title: "AI 시대의 부동산과 새로운 기회",
    series: "AI & REAL ESTATE : SEASON 2",
    host: "한양사이버대학교 부동산학과",
    format: "ZOOM 실시간 온라인 특강",
    target: "한양사이버대학교 부동산학과 재학생 및 부동산·AI에 관심 있는 누구나",
    fee: "", // [확인 필요] 비어 있으면 참가비 항목·FAQ 숨김
    totalSessions: "총 2회, 180분",
  },
  sessions: [
    {
      day: "DAY 01", date: "2026-12-16", weekday: "수",
      start: "2026-12-16T20:00:00+09:00", end: "2026-12-16T21:30:00+09:00",
      topic: "AI 시대, 부동산을 아는 사람이 부를 만든다",
      speaker: "김승환", speakerTitle: "한양사이버대학교 부동산학과 겸임교수",
      speakerPhoto: "assets/img/speaker-kim.jpg",
      speakerBio: [], // [확인 필요] 약력 문장을 넣으면 표시
      zoom: { meetingId: "823 7075 6963", passcode: "7890",
        url: "https://us06web.zoom.us/j/82370756963?pwd=AaBTVoAibrHLUhJvKoYyKw4FY2NVZT.1" },
    },
    {
      day: "DAY 02", date: "2026-12-17", weekday: "목",
      start: "2026-12-17T20:00:00+09:00", end: "2026-12-17T21:30:00+09:00",
      topic: "부동산에도 먼저 온 미래",
      speaker: "최우현", // [확인 필요] 원자료에 '최루현' 표기도 있음 — README 확인 항목에 기록
      speakerTitle: "공감랩 이사, 감정평가사",
      speakerPhoto: "assets/img/speaker-choi.jpg",
      speakerBio: [], // [확인 필요] 약력 문장을 넣으면 표시
      zoom: { meetingId: "876 6619 7640", passcode: "7890",
        url: "https://us06web.zoom.us/j/87666197640?pwd=DTTQUPDazH8WIbFy2DmO3IgPctqUnH.1" },
    },
  ],
  agenda: [
    { min: 5, item: "개회 및 진행 안내" },
    { min: 55, item: "본 강의" },
    { min: 15, item: "실시간 질의응답" },
    { min: 10, item: "학과 소개 및 2027학년도 신·편입생 모집 안내" },
    { min: 5, item: "설문·상담 신청 안내 및 폐회" },
  ],
  admission: {
    term: "2027-1학기 신·편입생 모집",
    schedule: [
      { label: "지원서 작성 및 서류 제출", value: "2026.12.1 ~ 2027.1.14" },
      { label: "합격 발표", value: "2027.1.20" },
      { label: "기본등록금 납부", value: "2027.1.20 ~ 1.22" },
      { label: "수강신청", value: "2027.2.11 ~ 2.17" },
      { label: "개강", value: "2027.3.2" },
    ],
    deadline: "2027-01-14T23:59:00+09:00",
    phone: "02-2290-0082", phoneHours: "평일 09:00~22:00, 주말 09:00~18:00",
  },
  department: {
    tracks: ["부동산자산관리", "부동산개발·분양", "부동산중개·경매·세무"],
    licenses: ["공인중개사", "주택관리사", "감정평가사", "CPM·자산관리사", "경매권리분석사"],
    eventPhone: "02-2290-0937",
  },
  links: {
    university: "https://www.hycu.ac.kr/",
    department: "https://www.hycu.ac.kr/user/maSnEx/goMain/30046/index.do",
    admission: "https://go.hycu.ac.kr/user/index.do",
    emailCounsel: "https://go.hycu.ac.kr/user/enCnsl/go/emCnsl/index.do",
    preRegister: "", // [확인 필요] 비어 있으면 신청 버튼 숨김
  },
  options: { showZoomDetails: true, timezone: "Asia/Seoul" },
};

(function () {
  "use strict";

  const MIN = 60 * 1000;
  const DAY = 24 * 60 * MIN;
  const KST_OFFSET = 9 * 60 * MIN; // Asia/Seoul은 일광절약시간이 없어 +9시간 고정
  const ENTRY_BEFORE = 30 * MIN;    // 시작 30분 전(19:30)부터 '지금 입장하기'
  const TBD = "[확인 필요]";

  document.documentElement.classList.remove("no-js");

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const getPath = (path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), CONFIG);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isExternal = (url) => /^https?:\/\//.test(url);

  /* ---------- 1. 시각: ?now=2026-12-16T19:45 (한국 시간으로 해석) ---------- */
  const loadedAt = Date.now();
  let simulatedBase = null;
  (function parseNowParam() {
    const raw = new URLSearchParams(location.search).get("now");
    if (!raw) return;
    let iso = raw.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) iso += "T00:00";
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(iso)) iso += ":00";
    if (!/(Z|[+-]\d{2}:?\d{2})$/.test(iso)) iso += "+09:00";
    const t = Date.parse(iso);
    if (!Number.isNaN(t)) {
      simulatedBase = t;
      const note = document.createElement("p");
      note.className = "test-banner";
      note.setAttribute("role", "note");
      note.textContent = "테스트 모드: 한국 시간 " + raw + " 기준으로 표시 중";
      note.style.cssText = "margin:0;padding:6px 16px;background:#36516C;color:#F8FAFC;font-size:14px;text-align:center;";
      document.body.insertBefore(note, document.body.firstChild);
    }
  })();
  const now = () => (simulatedBase == null ? Date.now() : simulatedBase + (Date.now() - loadedAt));

  const kstDayIndex = (ms) => Math.floor((ms + KST_OFFSET) / DAY);
  const ddayLabel = (target, current) => {
    const d = kstDayIndex(target) - kstDayIndex(current);
    return d > 0 ? "D-" + d : d === 0 ? "D-DAY" : "D+" + -d;
  };
  const remainText = (ms) => {
    const totalMin = Math.max(0, Math.ceil(ms / MIN));
    const d = Math.floor(totalMin / 1440);
    const h = Math.floor((totalMin % 1440) / 60);
    const m = totalMin % 60;
    const parts = [];
    if (d) parts.push(d + "일");
    if (d || h) parts.push(h + "시간");
    parts.push(m + "분");
    return parts.join(" ");
  };
  const whenText = (s) => {
    const [y, mo, d] = s.date.split("-");
    return `${y}. ${Number(mo)}. ${Number(d)}(${s.weekday}) ${s.start.slice(11, 16)}~${s.end.slice(11, 16)}`;
  };

  const sessions = CONFIG.sessions.map((s) => ({ ...s, startMs: Date.parse(s.start), endMs: Date.parse(s.end) }));
  const deadlineMs = Date.parse(CONFIG.admission.deadline);
  const showZoom = CONFIG.options.showZoomDetails !== false;

  /* ---------- 2. CONFIG → 화면 반영 ---------- */
  function applyConfig() {
    $$("[data-bind]").forEach((el) => {
      const v = getPath(el.dataset.bind);
      if (typeof v === "string") {
        el.textContent = v;
        el.classList.toggle("tbd", v.includes(TBD));
      }
    });
    // 참가비가 비어 있으면 '참가비' 항목과 FAQ를 숨김(항목은 제거해 표 배치가 어긋나지 않게 함)
    $$("[data-fee-row]").forEach((el) => {
      if (CONFIG.event.fee) el.hidden = false;
      else if (el.classList.contains("fact")) el.remove();
    });
    $$("[data-bind-href]").forEach((el) => {
      const v = getPath(el.dataset.bindHref);
      if (typeof v === "string" && v) el.setAttribute("href", v);
    });
    $$("[data-bind-tel]").forEach((el) => {
      const v = getPath(el.dataset.bindTel);
      if (v) el.setAttribute("href", "tel:" + v.replace(/[^0-9+]/g, ""));
    });
    $$("[data-when]").forEach((el) => {
      const s = sessions[Number(el.dataset.when)];
      if (s) el.textContent = whenText(s);
    });

    // 연사 약력
    $$("[data-bio]").forEach((ul) => {
      const s = sessions[Number(ul.dataset.bio)];
      if (!s) return;
      const bio = (s.speakerBio || []).filter((b) => b && b.trim());
      ul.innerHTML = bio
        .map((b) => `<li${b.includes(TBD) ? ' class="tbd"' : ""}>${esc(b)}</li>`)
        .join("");
      ul.hidden = bio.length === 0;
    });

    // 연사 사진: 파일이 있을 때만 이니셜 원형을 사진으로 교체
    $$("[data-photo]").forEach((box) => {
      const s = sessions[Number(box.dataset.photo)];
      if (!s || !s.speakerPhoto) return;
      const img = new Image();
      img.onload = () => {
        img.alt = s.speaker + " 연사 사진";
        img.width = 96; img.height = 96;
        box.replaceChildren(img);
      };
      img.src = s.speakerPhoto;
    });

    // 진행 순서
    const list = $("#agenda-list");
    const bar = $(".agenda-bar");
    if (list) {
      let t = 20 * 60;
      const first = sessions[0];
      if (first) t = Number(first.start.slice(11, 13)) * 60 + Number(first.start.slice(14, 16));
      const fmt = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
      list.innerHTML = CONFIG.agenda
        .map((a) => {
          const row = `<li><span class="agenda-time tnum">${fmt(t)}</span><span class="agenda-item">${esc(a.item)}</span><span class="agenda-min tnum">${a.min}분</span></li>`;
          t += a.min;
          return row;
        })
        .join("");
    }
    if (bar) {
      bar.innerHTML = CONFIG.agenda
        .map((a) => `<span style="flex:${Number(a.min)}">${a.min >= 10 ? a.min + "분" : ""}</span>`)
        .join("");
    }

    // 학과 트랙·자격
    const tracks = $("#track-list");
    if (tracks) {
      tracks.innerHTML = CONFIG.department.tracks
        .map((t, i) => `<article class="card track-card"><p class="card-num tnum" aria-hidden="true">TRACK ${String(i + 1).padStart(2, "0")}</p><h3 class="card-title">${esc(t)}</h3></article>`)
        .join("");
    }
    const lic = $("#license-list");
    if (lic) lic.innerHTML = CONFIG.department.licenses.map((l) => `<li>${esc(l)}</li>`).join("");

    // 모집 일정
    const sch = $("#admission-schedule");
    if (sch) {
      sch.innerHTML = CONFIG.admission.schedule
        .map((r) => `<tr><th scope="row">${esc(r.label)}</th><td class="tnum">${esc(r.value)}</td></tr>`)
        .join("");
    }

    // ZOOM 정보 노출 여부
    $$(".zoom-only").forEach((el) => (el.hidden = !showZoom));
    $$(".zoom-notice").forEach((el) => (el.hidden = showZoom));

    // JS가 있어야 동작하는 버튼 노출
    $$(".js-only").forEach((el) => (el.hidden = false));

    // 외부 링크는 새 탭 + noopener
    $$("a[href]").forEach((a) => {
      if (isExternal(a.getAttribute("href"))) {
        a.target = "_blank";
        a.rel = "noopener";
      }
    });
  }

  /* ---------- 3. 시점 전환 ---------- */
  function getPhase(t) {
    const [s1, s2] = sessions;
    if (t < s1.startMs - ENTRY_BEFORE) return { id: "pre" };
    if (t < s1.endMs) return { id: "live", idx: 0 };
    if (t < s2.startMs - ENTRY_BEFORE) return { id: "between" };
    if (t < s2.endMs) return { id: "live", idx: 1 };
    return { id: "post" };
  }

  function setLink(el, label, href) {
    if (!el) return;
    el.textContent = label;
    el.setAttribute("href", href);
    if (isExternal(href)) {
      el.target = "_blank";
      el.rel = "noopener";
    } else {
      el.removeAttribute("target");
      el.removeAttribute("rel");
    }
  }

  function render() {
    const t = now();
    const phase = getPhase(t);
    const ddayEl = $("#hero-dday");
    const liveEl = $("#hero-live");
    const statusEl = $("#hero-status");
    const mainBtn = $("#hero-main");
    const subBtn = $("#hero-sub");
    const barBtn = $("#bar-main");

    let main = { label: "참여 방법 보기", href: "#join" };
    let sub = { label: "프로그램 보기", href: "#program" };
    let dday = "";
    let live = false;
    let status = "";

    if (phase.id === "pre") {
      const s = sessions[0];
      main = CONFIG.links.preRegister
        ? { label: "사전 신청하기", href: CONFIG.links.preRegister }
        : { label: "참여 방법 보기", href: "#join" };
      dday = ddayLabel(s.startMs, t);
      status = `${s.day} 시작까지 ${remainText(s.startMs - t)}`;
    } else if (phase.id === "live") {
      const s = sessions[phase.idx];
      main = { label: `${s.day} 지금 입장하기`, href: showZoom ? s.zoom.url : "#join" };
      sub = { label: "회의 ID·암호 보기", href: "#join" };
      live = true;
      status = t < s.startMs
        ? `${s.day} 곧 시작합니다 · ${s.start.slice(11, 16)} 시작`
        : `${s.day} 진행 중 · ${s.end.slice(11, 16)} 종료`;
    } else if (phase.id === "between") {
      const [s1, s2] = sessions;
      main = { label: `${s2.day} 참여 방법 보기`, href: "#join" };
      dday = ddayLabel(s2.startMs, t);
      status = `${s1.day} 종료 · ${s2.day} 시작까지 ${remainText(s2.startMs - t)}`;
    } else {
      sub = { label: "입학 상담 안내", href: "#admission" };
      if (t <= deadlineMs) {
        main = { label: "2027-1학기 원서 접수하기", href: CONFIG.links.admission };
        dday = "원서 마감 " + ddayLabel(deadlineMs, t);
      } else {
        main = { label: "입학지원센터 바로가기", href: CONFIG.links.admission };
      }
    }

    setLink(mainBtn, main.label, main.href);
    setLink(subBtn, sub.label, sub.href);
    setLink(barBtn, main.label, main.href);
    if (ddayEl) { ddayEl.textContent = dday; ddayEl.hidden = !dday; }
    if (liveEl) liveEl.hidden = !live;
    if (statusEl && statusEl.textContent !== status) statusEl.textContent = status;

    // 회차별 상태 배지
    sessions.forEach((s, i) => {
      const badge = $(`[data-state="${i}"]`);
      const card = $(`.session-card[data-session="${i}"]`);
      let label = "", cls = "";
      if (t >= s.endMs) { label = "종료"; cls = "is-done"; }
      else if (t >= s.startMs - ENTRY_BEFORE) { label = "LIVE"; cls = "is-live"; }
      if (badge) {
        badge.textContent = label;
        badge.className = "session-state" + (cls ? " " + cls : "");
        badge.hidden = !label; // 시작 전에는 배지를 표시하지 않음
      }
      if (card) card.classList.toggle("is-done", cls === "is-done");
    });
  }

  /* ---------- 4. 복사 ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
    }
    return legacyCopy(text);
  }
  function legacyCopy(text) {
    return new Promise((resolve, reject) => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0;";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(new Error("copy failed")); }
      catch (e) { reject(e); }
      finally { ta.remove(); }
    });
  }
  function initCopy() {
    const status = $("#copy-status");
    $$("[data-copy]").forEach((btn) => {
      btn.setAttribute("aria-label", btn.dataset.label + " 복사");
      btn.addEventListener("click", () => {
        const value = getPath(btn.dataset.copy) || "";
        copyText(value)
          .then(() => {
            if (status) status.textContent = `${btn.dataset.label}(${value})를 복사했습니다.`;
            btn.textContent = "복사됨";
            btn.classList.add("is-copied");
            setTimeout(() => { btn.textContent = "복사"; btn.classList.remove("is-copied"); }, 2000);
          })
          .catch(() => {
            if (status) status.textContent = `복사하지 못했습니다. ${btn.dataset.label}: ${value}`;
          });
      });
    });
  }

  /* ---------- 5. 캘린더(.ics) ---------- */
  const icsEscape = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  const icsDate = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  function foldLine(line) {
    // RFC 5545: 한 줄 75바이트 이하로 접기
    const enc = new TextEncoder();
    const out = [];
    let cur = "", bytes = 0;
    for (const ch of line) {
      const b = enc.encode(ch).length;
      if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ""; bytes = 0; }
      cur += ch; bytes += b;
    }
    out.push(cur);
    return out.join("\r\n ");
  }
  function buildIcs(s, i) {
    const desc = [
      `${CONFIG.event.title} ${s.day}`,
      `주제: ${s.topic}`,
      `연사: ${s.speaker} (${s.speakerTitle})`,
      `주관: ${CONFIG.event.host}`,
    ];
    if (showZoom) {
      desc.push(`ZOOM 입장: ${s.zoom.url}`, `회의 ID: ${s.zoom.meetingId}`, `암호: ${s.zoom.passcode}`, "19:50부터 입장할 수 있습니다.");
    }
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//HYCU Real Estate//AI Real Estate Lecture 2026//KO",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:hycu-realestate-2026-day0${i + 1}@hycu-lecture`,
      `DTSTAMP:${icsDate(Date.now())}`,
      `DTSTART:${icsDate(s.startMs)}`,
      `DTEND:${icsDate(s.endMs)}`,
      `SUMMARY:${icsEscape(`[${s.day}] ${CONFIG.event.title} — ${s.topic}`)}`,
      `DESCRIPTION:${icsEscape(desc.join("\n"))}`,
      `LOCATION:${icsEscape(showZoom ? "ZOOM " + s.zoom.url : "ZOOM 온라인")}`,
    ];
    if (showZoom) lines.push(`URL:${s.zoom.url}`);
    lines.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:특강 시작 10분 전", "TRIGGER:-PT10M", "END:VALARM", "END:VEVENT", "END:VCALENDAR");
    return lines.map(foldLine).join("\r\n") + "\r\n";
  }
  function initIcs() {
    $$("[data-ics]").forEach((btn) => {
      const i = Number(btn.dataset.ics);
      const s = sessions[i];
      if (!s) return;
      btn.setAttribute("aria-label", `${s.day} 일정을 캘린더 파일(.ics)로 받기`);
      btn.addEventListener("click", () => {
        const blob = new Blob([buildIcs(s, i)], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `hycu-realestate-lecture-${s.day.replace(/\s+/g, "").toLowerCase()}.ics`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    });
  }

  /* ---------- 6. 메뉴 ---------- */
  function initNav() {
    const toggle = $(".nav-toggle");
    const nav = $("#site-nav");
    if (!toggle || !nav) return;
    const label = $(".sr-only", toggle);
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      if (label) label.textContent = open ? "메뉴 닫기" : "메뉴 열기";
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 768px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
  }

  // 현재 구역 메뉴 표시
  function initScrollSpy() {
    const map = {
      hero: null, about: "about", program: "program", speakers: "program",
      join: "join", agenda: "join", department: "admission", admission: "admission", faq: "admission",
    };
    const links = $$("[data-nav]");
    if (!("IntersectionObserver" in window) || !links.length) return;
    const setActive = (key) => links.forEach((a) => {
      if (a.dataset.nav === key) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) setActive(map[en.target.id]); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
  }

  // 본문 바로가기: 포커스를 main으로 이동
  function initSkipLink() {
    const skip = $(".skip-link");
    const main = $("#main");
    if (skip && main) skip.addEventListener("click", () => main.focus({ preventScroll: true }));
  }

  /* ---------- 실행 ---------- */
  applyConfig();
  render();
  initCopy();
  initIcs();
  initNav();
  initScrollSpy();
  initSkipLink();
  setInterval(render, 60 * 1000);
})();
