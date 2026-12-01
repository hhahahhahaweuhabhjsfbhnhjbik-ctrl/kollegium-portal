#!/usr/bin/env node
/**
 * Browserless smoke test for the redesigned portal and its API-backed views.
 *
 * Run with: node tools/smoke-ui.mjs
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (relative) => readFile(path.join(root, relative), "utf8");
const moduleFiles = [
  "web/js/data/rp-practice.js",
  "web/js/data/rp-interviews.js",
  "web/js/data/rp-interviews-extra.js",
  "web/js/data/config.js",
  "web/js/core/dom.js",
  "web/js/app.js"
];

function toClassicScript(sources) {
  return sources.map((source) => source
    .replace(/^[ \t]*import\s+[\s\S]*?from\s+["'][^"']+["'];?[ \t]*$/gm, "")
    .replace(/^[ \t]*import\s+["'][^"']+["'];?[ \t]*$/gm, "")
    .replace(/^[ \t]*export\s*\{[^}]*\}\s*from\s*["'][^"']+["'];?[ \t]*$/gm, "")
    .replace(/^export\s+(async\s+function|function|class|const|let|var)\s/gm, "$1 ")
    .replace(/^export\s*\{[^}]*\};?[ \t]*$/gm, "")
  ).join("\n;\n");
}

const user = {
  id: 1,
  username: "gka",
  displayName: "Александр Волков",
  role: "ГКА",
  status: "active",
  memberProfileComplete: true,
  discordLinked: true,
  discordAvatarUrl: "https://cdn.discordapp.com/avatars/123456789012345678/avatar-hash.png?size=128"
};
const profile = {
  id: 1,
  display_name: user.displayName,
  role: user.role,
  character_full_name: "Александр Волков",
  passport_number: "TEST-12345",
  member_position: "ГКА",
  phone_number: "+1 (555) 123-4567",
  discord_email: "gka@sa.com",
  forum_profile_url: "https://forum.gta5rp.com/members/gka.1/",
  approved_call_count: 7,
  member_since: "2025-01-15"
};
const attorney = {
  id: 2,
  display_name: "Елена Петрова",
  role: "Адвокат",
  average_rating: 4.5,
  cases_closed: 3,
  calls: 2,
  bails: 1,
  lawsuit_count: 2,
  document_count: 5,
  score: 8
};
const award = {
  title: "Мастер допроса",
  description: "Награда Коллегии",
  created_at: "2025-06-01"
};
const responses = {
  "/api/auth/me": { user, csrfToken: "test-csrf" },
  "/api/profile": { profile, awards: [award], achievements: [], memberProfileComplete: true },
  "/api/discord/status": {
    configured: true,
    botConfigured: true,
    botCanDm: true,
    linked: true,
    username: "gka"
  },
  "/api/notifications": {
    notifications: [{
      id: 12,
      notification_type: "activity_report_review",
      title: "Отчёт одобрен",
      body: "Вызов CALL-101 одобрен ГКА.",
      href: "/page/reports",
      created_at: "2026-01-15 12:00:00",
      read_at: null
    }],
    unreadCount: 1,
    discordDmEnabled: true
  },
  "/api/notifications/read-all": { ok: true },
  "/api/activity-reports": {
    canReview: true,
    reports: [{
      id: 101,
      report_type: "call",
      occurred_at: "2026-01-15",
      reference: "CALL-101",
      details: "Подтверждённый вызов.",
      status: "pending",
      decision: "",
      reporter_name: "Елена Петрова",
      reporter_role: "Адвокат"
    }]
  },
  "/api/activity-reports/101": { ok: true, status: "approved" },
  "/api/auth/logout": { ok: true },
  "/api/applications": { applications: [] },
  "/api/applications-career": { applications: [] },
  "/api/trainee-path": {
    currentStage: 1,
    videoConfigured: false,
    videoDurationSeconds: 0,
    videoPositionSeconds: 0,
    videoCompleted: false,
    videoError: "Видео ещё не загружено.",
    quizPassed: false,
    quizScore: null,
    quizAttempts: 0,
    passedSubjects: [],
    allExamsPassed: false,
    caseUnlocked: false,
    caseStatus: "",
    caseDecision: "",
    caseConclusion: "",
    caseReviewComment: "",
    promotionUnlocked: false,
    applicationStatus: "",
    applicationId: null,
    case: null
  },
  "/api/trainee-path/cases/queue": { cases: [] },
  "/api/promotion-queue": { candidates: [], completed: [] },
  "/api/exams/law-progress": {
    available: false,
    stageRole: "ГКА",
    passedSubjects: [],
    lawyerCallsRequired: 0,
    message: "Тесты доступны сотрудникам на карьерном этапе."
  },
  "/api/exams/history": {
    exams: [
      {
        id: 2,
        track: "law:uk",
        title: "Уголовный кодекс",
        score: 4,
        total: 5,
        passed: true,
        created_at: "2026-02-14 12:00:00",
        questions: [{
          question: "Какой срок установлен?",
          selectedAnswer: "Правильный вариант",
          correctAnswer: "Правильный вариант",
          correct: true
        }]
      },
      {
        id: 1,
        track: "Юрист",
        title: "Проверка знаний · Юрист",
        score: 2,
        total: 5,
        passed: false,
        created_at: "2026-01-10 12:00:00",
        questions: [{
          question: "Как поступить?",
          selectedAnswer: "Неверный вариант",
          correctAnswer: "Верный вариант",
          correct: false
        }]
      }
    ]
  },
  "/api/lawsuits": { lawsuits: [] },
  "/api/members": {
    members: [{
      id: 2,
      display_name: "Новый сотрудник",
      username: "staff.login",
      role: "Стажер КА",
      status: "pending",
      document_count: 0,
      lawsuit_count: 0
    }]
  },
  "/api/personnel-audits": {
    weekStart: "2026-01-12",
    formula: {
      base: 50,
      document: 3.2,
      lawsuit: 7,
      call: 1.5,
      bail: 2,
      prosecutorComplaint: 2,
      reprimand: 18,
      manualCriterion: 5,
      missingReport: 5
    },
    recommendations: [
      { minimum: 85, decision: "К повышению" },
      { minimum: 50, decision: "Оставить" },
      { minimum: 30, decision: "Предупреждение" },
      { minimum: 15, decision: "Выговор" },
      { minimum: 0, decision: "Уволить" }
    ],
    requiredReports: [
      { key: "documents", label: "документы" },
      { key: "lawsuits", label: "иски" },
      { key: "calls", label: "вызовы" },
      { key: "bails", label: "залоги" },
      { key: "prosecutorComplaints", label: "жалобы в прокуратуру" }
    ],
    members: [{
      id: 2,
      display_name: "Новый сотрудник",
      username: "staff.login",
      role: "Стажер КА",
      status: "pending",
      week_documents: 0,
      week_lawsuits: 0,
      week_calls: 0,
      week_bails: 0,
      week_prosecutor_complaints: 0,
      week_reprimands: 0,
      total_documents: 0,
      total_lawsuits: 0,
      total_calls: 0,
      total_bails: 0,
      total_prosecutor_complaints: 0,
      total_reprimands: 0,
      score: 50,
      recommendation: "Оставить",
      audit_id: 205,
      audit_status: "pending",
      audit_version: 1,
      audit_comment: "",
      criteria: { discipline: 3, activity: 3, documents: 3, rpQuality: 3 },
      last_audit_at: null
    }],
    events: [],
    historicalAudits: []
  },
  "/api/photozot": {
    photos: [
      { label: "LSPD · фото 1", group_key: "lspd", group_label: "LSPD", url: "/photozot/lspd-1.png" },
      { label: "Федеральная тюрьма · фото 1", group_key: "ft", group_label: "Федеральная тюрьма", url: "/photozot/ft-1.png" }
    ]
  },
  "/api/reprimands": { reprimands: [] },
  "/api/analytics": {
    period: "7",
    trend: [{ period: "2026-01-01", members: 1, lawsuits: 2, documents: 3, requests: 1, promotions: 0, reprimands: 0 }]
  },
  "/api/attorneys": { attorneys: [
    attorney,
    { ...attorney, id: 3, display_name: "Иван Сергеев" },
    { ...attorney, id: 4, display_name: "Пётр Иванов" }
  ] },
  "/api/giveaway": {
    enabled: true,
    canManage: true,
    prize: 300000,
    weekStart: "2026-01-12",
    weekEnd: "2026-01-18",
    totalPoints: 21,
    participantCount: 6,
    standings: [
      { rank: 1, userId: 2, displayName: "Елена Петрова", role: "Адвокат", points: 6, calls: 2, bails: 1 },
      ...[5, 4, 3, 2, 1].map((points, index) => ({
        rank: index + 2,
        userId: index + 3,
        displayName: `Участник премии ${index + 2}`,
        role: "Адвокат",
        points,
        calls: 0,
        bails: 0,
        lawsuits: 0
      }))
    ]
  },
  "/api/promotion-practice": {
    eligible: true,
    stageRole: "Юрист",
    slots: [],
    applicationId: null,
    submittedAt: "",
    lawBundle: true,
    lawyerPromotionPath: true,
    passedLawSubjects: [],
    rpPracticeCompletedCaseIds: [],
    rpPracticeCases: [],
    rpPracticeRequiredCount: 0,
    evidenceCompletedCount: 0,
    evidenceRequiredCount: 2,
    practiceComplete: false,
    canSubmit: false,
    readinessMessage: "",
    generalRpPracticeCases: [],
    generalRpPracticeCompletedCaseIds: [],
    generalRpPracticeRequiredCount: 18,
    canRequestInterview: false,
    interviewReady: false
  },
  "/api/career-path": {
    started: true,
    tutorialSeen: true,
    role: "Юрист",
    passedSubjects: [],
    allTestsPassed: true,
    lawsReviewed: true,
    completedCaseIds: [],
    requiredCaseCount: 0,
    generalRpPracticeCompletedCaseIds: [],
    generalRpPracticeRequiredCount: 18,
    completedEvidenceCount: 0,
    requiredEvidenceCount: 2,
    practiceSubmitted: false,
    lawyerPromotionPath: true,
    interviewReady: false,
    interviewPromptDismissed: false,
    canRequestInterview: false
  },
  "/api/profiles/2": {
    profile: {
      id: attorney.id,
      display_name: attorney.display_name,
      role: attorney.role,
      average_rating: attorney.average_rating,
      review_count: 2,
      closed_case_count: 3,
      lawsuit_count: 2,
      profile_bio: "Опытный адвокат."
    },
    reviews: [{ rating: 5, comment: "Помогла разобраться.", created_at: "2025-05-01" }]
  },
  "/api/laws": { laws: { ak: { available: true } } },
  "/api/laws/ak": {
    name: "ak.txt",
    text: "Статья 7.3. Полномочия должностного лица.\nСтатья 2.7.3. Иная норма.",
    sourceNote: "Файл: laws/ak.txt"
  },
  "/api/reports": { period: "2026-01", rows: [], totals: {} }
};

const problems = [];
const requested = [];
const activityReportBodies = [];
const completedRpCaseIds = new Set();
let createdCustomCase = null;
const audioTones = [];
let fortuneSpeechCalls = 0;
let failAttorneyRanking = false;
let resolveAiAssistantResponse;
const virtualConsole = new VirtualConsole();
virtualConsole.on("jsdomError", (error) => problems.push(`jsdom: ${error.message}`));
virtualConsole.on("error", (...args) => problems.push(`console.error: ${args.join(" ")}`));

const html = await read("advokate.html");
const css = await read("web/css/base.css");
const themeCss = await read("web/css/theme.css");
const auditCss = await read("web/css/audit.css");
if (/<(?:button|input|select|textarea)\b[^>]*\bon(?:click|input|change|submit)=/i.test(html)) {
  problems.push("В HTML остался встроенный обработчик события.");
}
const dom = new JSDOM(html, {
  url: "http://127.0.0.1:3000/",
  runScripts: "outside-only",
  pretendToBeVisual: true,
  virtualConsole
});
const { window } = dom;
const { document } = window;
window.matchMedia = () => ({ matches: false });
window.SpeechSynthesisUtterance = class {};
window.speechSynthesis = { speak() { fortuneSpeechCalls += 1; } };
window.HTMLElement.prototype.scrollIntoView = function scrollIntoView() {};
window.HTMLDialogElement.prototype.showModal = function showModal() { this.setAttribute("open", ""); };
window.HTMLDialogElement.prototype.close = function close() { this.removeAttribute("open"); };
window.AudioContext = class {
  constructor() {
    this.currentTime = 0;
    this.state = "running";
    this.destination = {};
  }
  createOscillator() {
    const oscillator = {
      type: "",
      frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {},
      start() { audioTones.push(this.type); },
      stop() {}
    };
    return oscillator;
  }
  createGain() {
    return {
      gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {}
    };
  }
};
window.addEventListener("error", (event) => problems.push(`window.error: ${event.message}`));
window.addEventListener("unhandledrejection", (event) =>
  problems.push(`unhandledrejection: ${event.reason?.message || event.reason}`)
);
window.fetch = async (input, options = {}) => {
  const url = new URL(typeof input === "string" ? input : input.url, "http://127.0.0.1:3000");
  const method = options.method || "GET";
  requested.push(`${method} ${url.pathname}`);
  if (url.pathname === "/api/attorneys" && failAttorneyRanking) {
    return { ok: false, status: 503, json: async () => ({ error: "Рейтинг временно недоступен." }) };
  }
  if (url.pathname === "/api/activity-reports" && method === "POST") {
    activityReportBodies.push(JSON.parse(options.body));
  }
  let payload = responses[url.pathname];
  if (url.pathname === "/api/applications" && url.searchParams.get("career") === "1") {
    payload = responses["/api/applications-career"];
  }
  if (url.pathname === "/api/ai-assistant" && method === "POST") {
    payload = await new Promise((resolve) => { resolveAiAssistantResponse = resolve; });
  } else if (url.pathname === "/api/rp-practice/completions") {
    payload = { completedCaseIds: [...completedRpCaseIds] };
  } else if (url.pathname === "/api/rp-practice/answer" && method === "POST") {
    const body = JSON.parse(options.body);
    const correct = body.caseId === "rp_easy_01" && body.answerIndex === 1;
    if (correct) completedRpCaseIds.add(body.caseId);
    payload = {
      correct,
      completed: correct || completedRpCaseIds.has(body.caseId),
      explanation: correct ? "Точный ответ." : "Ответ неверный."
    };
  } else if (url.pathname === "/api/rp-custom-cases" && method === "POST") {
    createdCustomCase = {
      id: "custom-401",
      title: "Личный учебный кейс",
      subtitle: "Разговор с офицером",
      copName: "Офицер Miller",
      copDept: "LSDP",
      ownerId: user.id,
      ownerName: user.displayName,
      status: "private",
      custom: true,
      completed: false,
      startNode: "start",
      questions: [{ text: "Вопрос", options: ["Да", "Нет", "Позже"] }],
      nodes: {
        start: {
          copText: "Опишите обстоятельства дела.",
          choices: [{ text: "Представить позицию защиты", next: "end", delta: 5, debrief: "Ответ принят." }]
        },
        end: { isEnd: true, won: true, copText: "Разговор завершён." }
      }
    };
    payload = { case: createdCustomCase };
  } else if (url.pathname === "/api/rp-custom-cases") {
    payload = { cases: createdCustomCase ? [createdCustomCase] : [] };
  } else if (url.pathname === "/api/notifications/preferences" && method === "PATCH") {
    const preference = JSON.parse(options.body);
    responses["/api/notifications"].discordDmEnabled = preference.discordDmEnabled;
    payload = preference;
  }
  if (payload === undefined) {
    problems.push(`Необработанный запрос API: ${url.pathname}`);
    return { ok: false, status: 404, json: async () => ({ error: "not found" }) };
  }
  return { ok: true, status: 200, json: async () => payload };
};

const sources = await Promise.all(moduleFiles.map((file) => read(file)));
try {
  window.eval(toClassicScript(sources));
} catch (error) {
  problems.push(`Ошибка выполнения модулей: ${error.message}`);
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
for (let attempt = 0; attempt < 100; attempt += 1) {
  if (!document.querySelector("#app-shell")?.classList.contains("hidden") &&
      document.querySelector("#kpiCalls")?.textContent === "6") break;
  await wait(20);
}

const check = (condition, message) => { if (!condition) problems.push(message); };
check(!document.querySelector("#app-shell")?.classList.contains("hidden"), "Портал не открылся после авторизации.");
check(document.querySelector("#active-user-name")?.textContent === user.displayName, "Имя активного пользователя не показано.");
check(document.querySelector("#user-avatar img")?.getAttribute("src") === user.discordAvatarUrl &&
  document.querySelector("#welcome-avatar img")?.getAttribute("src") === user.discordAvatarUrl,
"Discord-аватар должен отображаться в шапке и приветственном блоке.");
check(document.querySelector("#user-avatar")?.classList.contains("holiday-avatar") &&
  !document.querySelector("#welcome-avatar")?.classList.contains("holiday-avatar"),
"Венок должен оставаться только у аватара в шапке, а не в приветственной карточке.");
check(document.querySelector("#welcome-calls")?.textContent === "7", "Подтверждённые вызовы профиля не загрузились.");
check(document.querySelector("#network-notice")?.open &&
  Boolean(window.localStorage.getItem(`portal-network-notice:${user.id}`)),
  "Сетевое уведомление должно появляться при входе на главную и сохранять время показа.");
failAttorneyRanking = true;
await window.navigate("dashboard");
check(document.querySelector("#kpiCalls")?.textContent === "6" &&
  document.querySelector("#dashboard-attorneys")?.textContent.includes("Рейтинг временно недоступен."),
"Сбой рейтинга не должен ломать главную страницу и должен показывать понятную ошибку.");
failAttorneyRanking = false;
await window.navigate("dashboard");
check(document.querySelector("#kpiCalls")?.textContent === "6" &&
  document.querySelector("#kpiActivityTitle")?.textContent === "Активность за 7 дней",
"Сводка активности за неделю не загрузилась.");
check(document.querySelector('.sidebar-scroll [data-view="dashboard"] use')?.getAttribute("href") ===
  "/web/icons-sprite.svg#icon-01_overview", "Иконка главной должна использовать переданный SVG-спрайт.");
check(document.querySelector('link[rel="icon"]')?.getAttribute("href") === "/assets/site-icon.png",
  "Вкладка сайта должна использовать присланную иконку.");
check(document.querySelector(".auth-brand img")?.getAttribute("src") === "/assets/site-icon.png" &&
  document.querySelector(".brand-mark img")?.getAttribute("src") === "/assets/site-icon.png",
"Иконка сайта должна отображаться на входе и в шапке.");
const contentArea = document.querySelector(".content-area");
check([...document.querySelectorAll(".page-view")].every((section) => section.parentElement === contentArea),
  "Все страницы должны оставаться внутри основной области контента.");
check(!document.querySelector('[data-view="trainee-cases"]')?.classList.contains("hidden"),
  "Очередь ожиданий решения должна быть видна руководству.");
await window.navigate("trainee-cases");
check(document.querySelector("#view-trainee-cases")?.classList.contains("active") &&
  document.querySelector("#trainee-case-review-list")?.textContent.includes("Новых кейсов пока нет") &&
  document.querySelector("#career-application-review-list")?.textContent.includes("Нет заявок, ожидающих решения."),
"Страница ожиданий решения должна загружать пустую очередь кейсов без ошибки.");
await window.navigate("dashboard");
check(!document.querySelector("#register-invite") &&
  document.querySelector('#registration-kind option[value="staff"]')?.textContent.includes("после одобрения"),
"Регистрация сотрудника не должна требовать код приглашения и должна объяснять ожидание одобрения.");
check(!document.querySelector("#register-email") &&
  !document.querySelector("#globalSearch") &&
  !document.querySelector(".global-search"),
"Email не должен быть в регистрации, а общий поиск — в верхней панели.");
check(!document.querySelector("#discord-dm-enabled") &&
  document.querySelector("#discord-dm-toggle") &&
  document.querySelector("#discord-unlink"),
"Настройки Discord должны использовать переключатель и отдельную кнопку отвязки вместо чекбокса.");
check(document.querySelector("#audit-test-notifications")?.classList.contains("hidden"),
  "Тестовые уведомления аудита должны быть скрыты для аккаунтов, кроме yyte.");
check(document.querySelector(".quick-actions-panel"), "На главной должны быть быстрые переходы.");
check(css.includes(".rp-phone-conversation .ifruit-messages::-webkit-scrollbar-thumb") &&
  css.includes("scrollbar-color: #45516a #0b101b"),
"Полоса прокрутки телефона должна быть оформлена в тёмной теме.");
check([...document.querySelectorAll("#lawsuit-template option")].map((option) => option.value).join(",") ===
  "lawsuit-supreme,lawsuit-federal,motion-supreme,motion-federal,rehabilitation,appeal",
"В форме иска должны остаться шесть поддерживаемых видов документов.");
check([...document.querySelectorAll("#activity-report-type option")].map((option) => option.value).join(",") === "call,bail",
"В ручной отчётности должны быть вызов и залог.");
const sidebar = document.querySelector("#sidebar");
check(!sidebar?.querySelector(".sidebar-scroll [data-view='rating'], .sidebar-scroll [data-view='audit'], .sidebar-scroll [data-view='awards'], .sidebar-scroll [data-view='reports']") &&
  sidebar?.querySelector(".sidebar-footer [data-view='rating']") &&
  sidebar?.querySelector(".sidebar-footer [data-view='audit']") &&
  sidebar?.querySelector(".sidebar-footer [data-view='awards']") &&
  sidebar?.querySelector(".sidebar-scroll [data-view='giveaway']") &&
  sidebar?.querySelector(".sidebar-footer [data-view='reports']"),
"Премии должны быть среди основных разделов, а рейтинги и отчёты — в нижнем блоке сайдбара.");
check(document.querySelector("#audit-search")?.closest("#view-audit") &&
  auditCss.includes(".audit-table-wrap {") &&
  auditCss.includes("overflow-y: auto"),
"Поиск и вертикальная прокрутка должны быть размещены в кадровом аудите.");
const networkNotice = document.querySelector("#network-notice");
networkNotice.close();
window.localStorage.removeItem(`portal-network-notice:${user.id}`);
await window.navigate("rating");
const ratingHeaders = [...document.querySelectorAll("#view-rating th")].map((header) => header.textContent.trim());
const ratingRow = [...document.querySelectorAll("#ratingTableBody tr:first-child td")].map((cell) => cell.textContent.trim());
check(ratingHeaders.slice(3).join(",") === "Вызовы,Залоги,Иски,Баллы" &&
  ratingRow.slice(3).join(",") === "2,1,2,8.0",
"Рейтинг должен показывать вызовы, залоги, иски и баллы в этом порядке.");
check(!networkNotice.open, "Сетевое уведомление не должно показываться вне главной страницы.");
await window.navigate("dashboard");
check(networkNotice.open, "Сетевое уведомление должно появиться при возвращении на главную.");
networkNotice.close();
await window.navigate("dashboard");
check(!networkNotice.open, "Сетевое уведомление не должно показываться повторно в течение часа.");
const topAttorneyCards = [...document.querySelectorAll("#dashboard-attorneys .attorney-card")];
check(topAttorneyCards.map((card) => card.querySelector(".attorney-avatar img")?.getAttribute("src")).join(",") ===
  "/assets/role-senior-attorney.png,/assets/role-attorney.png,/assets/role-lawyer.png" &&
  topAttorneyCards[0]?.querySelector(".attorney-stats")?.textContent.includes("Вызовы") &&
  topAttorneyCards[0]?.querySelector(".attorney-stats")?.textContent.includes("Залоги"),
"Карточки топ-3 должны показывать нужные аватары и вызовы с залогами.");
const careerButton = document.querySelector("#careerBranchBtn");
const careerSubmenu = document.querySelector("#careerSubmenu");
check(careerButton?.textContent.includes("Начало пути"), "Раздел обучения должен называться «Начало пути».");
check(careerSubmenu?.textContent.includes("Тесты") &&
  careerSubmenu.textContent.includes("Практика РП") &&
  careerSubmenu.textContent.includes("Мой путь"), "Подветки пути, экзаменов и практики не отображаются.");
check(document.querySelector("#view-career") && document.querySelector("#career-path-tasks") &&
  document.querySelector("[data-action='start-career-path']"),
"Страница «Мой путь» и кнопка старта должны быть в интерфейсе.");
careerButton?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await wait(5);
check(careerButton?.getAttribute("aria-expanded") === "false" && !careerSubmenu?.classList.contains("open"),
  "Подветка «Начало пути» не сворачивается.");
careerButton?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await wait(5);
check(careerButton?.getAttribute("aria-expanded") === "true" && careerSubmenu?.classList.contains("open"),
  "Подветка «Начало пути» не раскрывается.");
const approvedBadge = document.createElement("div");
approvedBadge.innerHTML = window.statusBadge("approved");
check(approvedBadge.querySelector('use')?.getAttribute("href") ===
  "/web/icons-sprite.svg#icon-17_check_approved", "Статус «Одобрено» должен отображаться своей иконкой.");
check(document.querySelector(".attorney-card")?.textContent.includes("Елена Петрова"), "Рейтинг адвокатов на главной не отображается.");
document.querySelector('[data-action="attorney-profile"]')?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await wait(25);
check(requested.some((entry) => entry === "GET /api/profiles/2"), "Карточка адвоката не загрузила его профиль.");
check(document.querySelector("#document-dialog-body")?.textContent.includes("Опытный адвокат."),
  "Профиль адвоката не открылся из главной.");
document.querySelector('[data-action="close-document"]')?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));

const views = [...new Set([...document.querySelectorAll("[data-view]")]
  .filter((button) => !button.classList.contains("hidden"))
  .map((button) => button.dataset.view))];
const practiceNav = document.querySelector("#practice-nav");
check(!practiceNav?.classList.contains("hidden") && !practiceNav?.disabled &&
  practiceNav?.getAttribute("aria-disabled") === "false" && practiceNav?.dataset.view === "practice",
"Практика должна быть доступна активному сотруднику с правами руководителя.");
check(document.querySelectorAll(".rp-practice-controls [data-level]").length === 3 &&
  [...document.querySelectorAll(".lawyer-promotion-practice-only")]
    .every((element) => element.classList.contains("hidden")) &&
  Boolean(document.querySelector("#rp-practice-content")),
  "Три уровня кейсов должны быть скрыты от сотрудников, не повышающихся с юриста до адвоката.");
check(!document.querySelector("#law-test-subject") &&
  document.querySelector("#law-exam-buttons") && document.querySelector(".law-exam-grid"),
"Тесты по кодексам должны отображаться кнопками без выпадающего списка.");
for (const view of views) {
  await window.navigate(view);
  await wait(25);
  check(document.querySelector(`#view-${view}`)?.classList.contains("active"), `Экран «${view}» не открылся.`);
}
check(document.querySelector('[data-view="awards"] .nav-label')?.textContent.trim() === "Профиль" &&
  document.querySelector("#member-profile-position")?.readOnly &&
  document.querySelector("#member-profile-position")?.value === "ГКА",
"Профиль должен показывать должность из роли аккаунта без ручного выбора.");
responses["/api/applications-career"].applications = [{
  id: 401,
  type: "exam",
  stage_role: "Юрист",
  requested_role: "Адвокат",
  status: "pending",
  user_id: 2,
  display_name: "Новый сотрудник",
  career_path_type: "lawyer-interview",
  interview_status: "ready",
  career_requirements_complete: true,
  promotion_data: { practiceSubmittedAt: "2026-01-12 12:00:00" },
  promotion_practice: [],
  general_rp_practice_cases: [],
  general_rp_practice_required_count: 18,
  general_rp_practice_completed_count: 18
}, {
  id: 402,
  type: "exam",
  stage_role: "Стажер КА",
  requested_role: "Юрист",
  status: "pending",
  user_id: 2,
  display_name: "Стажёр с незавершённым маршрутом",
  career_path_type: "trainee-legacy",
  career_requirements_complete: false,
  promotion_data: { practiceSubmittedAt: "2026-01-12 12:00:00" }
}];
await window.navigate("audit");
const auditSearch = document.querySelector("#audit-search");
auditSearch.value = "pending";
auditSearch.dispatchEvent(new window.Event("input", { bubbles: true }));
check(document.querySelectorAll("#auditTableBody tr").length === 1 &&
  document.querySelector("#audit-member-count")?.textContent.includes("1 из 1"),
"Поиск кадрового аудита должен находить аккаунт по статусу.");
auditSearch.value = "staff.login";
auditSearch.dispatchEvent(new window.Event("input", { bubbles: true }));
check(document.querySelectorAll("#auditTableBody tr").length === 1,
"Поиск кадрового аудита должен находить аккаунт по логину.");
auditSearch.value = "нет совпадений";
auditSearch.dispatchEvent(new window.Event("input", { bubbles: true }));
check(document.querySelector("#audit-member-count")?.textContent.includes("0 из 1"),
"Поиск кадрового аудита должен сообщать, если совпадений нет.");
auditSearch.value = "";
auditSearch.dispatchEvent(new window.Event("input", { bubbles: true }));
const pendingAuditFilter = document.querySelector("#audit-pending-review");
pendingAuditFilter.checked = true;
pendingAuditFilter.dispatchEvent(new window.Event("change", { bubbles: true }));
check(document.querySelector("#audit-pending-accounts")?.textContent.includes("Новый сотрудник") &&
  document.querySelector("#audit-pending-accounts [data-action='audit-open-pending-account']") &&
  !document.querySelector("#audit-pending-accounts")?.classList.contains("hidden") &&
  document.querySelector("#audit-pending-applications")?.textContent.includes("Заявка #401") &&
  !document.querySelector("#audit-pending-applications")?.textContent.includes("Заявка #402"),
"Фильтр ожидания должен показывать регистрации для одобрения и скрывать незавершённые карьерные заявки.");
document.querySelector("#audit-pending-accounts [data-action='audit-open-pending-account']")
  ?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await wait(25);
check(document.querySelector('#audit-drawer [data-action="update-member-status"]')?.textContent.trim() === "Одобрить",
"Кнопка ожидающей регистрации должна открывать карточку с действием одобрения доступа.");
await window.closeAuditDrawer();
pendingAuditFilter.checked = false;
pendingAuditFilter.dispatchEvent(new window.Event("change", { bubbles: true }));
await window.navigate("giveaway");
check(requested.includes("GET /api/giveaway") &&
  document.querySelector("#giveaway-ranking")?.textContent.includes("Елена Петрова") &&
  document.querySelector("#giveaway-total-points")?.textContent.includes("21") &&
  document.querySelectorAll("#giveaway-ranking .giveaway-ranking-row").length === 6 &&
  !document.querySelector("#giveaway-ranking .giveaway-ranking-row:last-child .giveaway-ranking-prize") &&
  !document.querySelector("#giveaway-admin-panel")?.classList.contains("hidden"),
"Страница премии должна показывать всех набравших баллы, но оставлять премии только первым пяти.");
await window.navigate("practice");
await window.enterSession({
  user: { ...user, role: "Юрист", discordLinked: false, discordAvatarUrl: "" },
  csrfToken: "test-csrf"
});
check([...document.querySelectorAll(".lawyer-promotion-practice-only")]
  .every((element) => !element.classList.contains("hidden")),
"Юристу должна быть доступна практика повышения до адвоката.");
await window.navigate("practice");
check(document.querySelectorAll(".rp-level-progress").length === 3 &&
  document.querySelectorAll(".rp-level-completion").length === 3,
"У каждого уровня должны отображаться полоса и счётчик прогресса.");
for (const level of ["rp_easy", "rp_medium", "rp_hard"]) {
  document.querySelector(`.rp-practice-controls [data-level="${level}"]`)?.dispatchEvent(
    new window.MouseEvent("click", { bubbles: true })
  );
  await wait(10);
  check(document.querySelectorAll("#rp-practice-content .rp-case-card").length === 6 &&
    document.querySelectorAll("#rp-practice-content .rp-case-option").length === 18,
  `${level} должен открывать шесть кейсов с тремя вариантами ответа.`);
}

document.querySelector('.rp-practice-controls [data-level="rp_easy"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
let firstPracticeCard = document.querySelector("#rp-practice-content .rp-case-card");
firstPracticeCard.querySelector('[data-index="0"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
await wait(10);
firstPracticeCard = document.querySelector("#rp-practice-content .rp-case-card");
check(!firstPracticeCard.classList.contains("is-completed") &&
  firstPracticeCard.querySelector(".rp-case-explanation.is-incorrect"),
"Неверный ответ не должен закрывать RP-кейс.");
firstPracticeCard.querySelector('[data-index="1"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
await wait(10);
firstPracticeCard = document.querySelector("#rp-practice-content .rp-case-card");
check(firstPracticeCard.classList.contains("is-completed") &&
  [...firstPracticeCard.querySelectorAll(".rp-case-option")].every((button) => button.disabled),
"Верный ответ должен закрыть кейс и отключить его варианты.");
check(document.querySelector('.rp-practice-controls [data-level="rp_easy"]')?.classList.contains("is-progress") &&
  document.querySelector('.rp-practice-controls [data-level="rp_easy"] [data-level-completion]')?.textContent ===
    "1/6 пройдено",
"После прохождения кейса уровень должен обновить полосу и счётчик прогресса.");
await window.navigate("practice");
document.querySelector('.rp-practice-controls [data-level="rp_easy"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
check(document.querySelector("#rp-practice-content .rp-case-card")?.classList.contains("is-completed"),
"Пройденный RP-кейс должен оставаться закрытым после повторной загрузки раздела.");

await window.enterSession({
  user: { ...user, discordLinked: false, discordAvatarUrl: "" },
  csrfToken: "test-csrf"
});
document.querySelector('[data-action="open-rp-phone"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
await wait(10);
check(!document.querySelector("#rp-phone-dialog")?.classList.contains("hidden") &&
  document.querySelectorAll("#rp-phone-case-picker .rp-phone-scenario").length === 4 &&
  document.querySelector("#rp-phone-title")?.textContent === "AI Case" &&
  document.querySelector('.rp-phone-status-icons svg[aria-label="Wi-Fi"]') &&
  document.querySelector(".rp-phone-battery"),
"Интерактивный обзвон должен открываться отдельно на весь экран с выбором сценария.");
const rpScenarioTitles = [...document.querySelectorAll("#rp-phone-case-picker .rp-phone-scenario strong")]
  .map((element) => element.textContent);
check(rpScenarioTitles.includes("Адвокат в КПЗ: допуск, договор и залог") &&
  rpScenarioTitles.includes("Допрос под давлением: тайна и иммунитет"),
"Новые RP-кейсы должны отображаться читаемым русским текстом.");
check([...document.querySelectorAll("#rp-phone-case-picker .rp-scenario-index")]
  .map((element) => element.textContent).join(",") === "01,02,03,04",
"Нумерация кейсов в телефоне должна быть единообразной и двузначной.");
const originalRandom = window.Math.random;
window.Math.random = () => 0;
document.querySelector('#rp-phone-case-picker [data-case-id="case_lspd_kpz"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
await wait(10);
window.Math.random = originalRandom;
check(document.querySelector("#rp-phone-messages .msg-cop") &&
  document.querySelectorAll("#rp-phone-choices .choice-reply-btn").length === 3,
"Сценарий телефона должен показывать реплику офицера и варианты ответа.");
const initialRpChoices = [...document.querySelectorAll("#rp-phone-choices .choice-reply-btn")];
const correctInitialChoice = initialRpChoices.find((button) =>
  button.textContent.includes("Вызов принят вовремя"));
check(correctInitialChoice?.dataset.index === "2",
"Правильный вариант встроенного AI Case не должен закрепляться в первой позиции.");
initialRpChoices.find((button) => button.textContent.includes("Ну ладно, раз 6 минут прошло"))
  ?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
await wait(10);
check(document.querySelector("#rp-phone-mood")?.textContent.includes("Ухмыляется") &&
  document.querySelector("#rp-phone-messages")?.textContent.includes("сам всё признал") &&
  audioTones.includes("triangle"),
"Ошибочный ответ должен вести по своей ветке и вызывать ухмылку офицера.");
document.querySelector('[data-action="close-rp-phone"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
document.querySelector('[data-action="open-rp-phone"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
check(document.querySelector("#rp-phone-messages")?.textContent.includes("сам всё признал"),
"Закрытие и повторное открытие телефона должно сохранять текущий диалог.");
([...document.querySelectorAll("#rp-phone-choices .choice-reply-btn")].find((button) =>
  button.textContent.includes("Стоп. Ожидание адвоката")))?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
await wait(10);
check(document.querySelector("#rp-phone-messages")?.textContent.includes("Предоставь комнату") &&
  document.querySelector("#rp-phone-mood")?.textContent.includes("Злится"),
"Перемешивание вариантов не должно менять связанный с каждым ответом сюжет.");
([...document.querySelectorAll("#rp-phone-choices .choice-reply-btn")].find((button) =>
  button.textContent.includes("Запись обязаны показать")))?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
await wait(10);
check(document.querySelector("#rp-phone-mood")?.textContent.includes("Злится"),
"Правильный ответ должен вызывать злость офицера.");
check(audioTones.includes("sawtooth"), "Правильный ответ должен воспроизводить звук злой реакции.");
check(document.querySelector("#rp-phone-choices")?.textContent.includes("Назад к делам") &&
  document.querySelector("#rp-phone-choices")?.textContent.includes("Повторить диалог") &&
  document.querySelector(".rp-phone-end-actions .rp-phone-repeat") &&
  document.querySelector("#rp-phone-messages")?.textContent.includes("доверитель освобождён"),
"Интерактивный сценарий должен завершаться развязкой и отдельными действиями.");
document.querySelector("#rp-phone-sound-toggle")?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
check(document.querySelector("#rp-phone-sound-toggle")?.getAttribute("aria-pressed") === "false" &&
  document.querySelector("#rp-phone-sound-toggle")?.textContent.includes("выключен"),
"Звуковые эффекты должны отключаться отдельной кнопкой.");
document.querySelector('#rp-phone-choices [data-action="rp-phone-back"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
check(!document.querySelector("#rp-phone-case-picker")?.classList.contains("hidden") &&
  document.querySelectorAll("#rp-phone-case-picker .rp-phone-scenario").length === 4,
"Кнопка «Назад к делам» должна сразу возвращать к выбору кейса без перезагрузки.");
document.querySelector('#rp-phone-case-picker [data-case-id="case_fib_interrogation"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
await wait(10);
check(document.querySelector("#rp-phone-subtitle")?.textContent.includes("FIB") &&
  document.querySelector("#rp-phone-messages .msg-cop"),
"После возврата можно сразу выбрать и открыть другое дело.");
document.querySelector('[data-action="close-rp-phone"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
document.querySelector('[data-action="open-rp-phone"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
await wait(10);
document.querySelector('#rp-phone-choices [data-action="rp-phone-back"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
document.querySelector('#rp-phone-case-picker [data-action="create-rp-custom-case"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
check(document.querySelector("#rp-phone-dialog")?.classList.contains("hidden") &&
  !document.querySelector("#document-dialog")?.classList.contains("hidden"),
"При открытии формы личного AI Case телефон должен закрываться.");
const personalCaseForm = document.querySelector("#rp-custom-case-form");
personalCaseForm.querySelector("[name='details']").value = "Офицер задержал доверителя для проверки обстоятельств.";
personalCaseForm.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
await wait(20);
check(requested.includes("POST /api/rp-custom-cases") &&
  document.querySelector("#document-dialog")?.classList.contains("hidden") &&
  !document.querySelector("#rp-phone-dialog")?.classList.contains("hidden") &&
  document.querySelector("#rp-phone-title")?.textContent === "Офицер Miller" &&
  !document.querySelector("#rp-phone-choices")?.textContent.includes("Опубликовать"),
"Создание личного AI Case должно отправить форму и открыть созданный диалог без публикации.");
document.querySelector('[data-action="close-rp-phone"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);

await window.navigate("laws");
const lawsSearch = document.querySelector("#lawsSearch");
lawsSearch.value = "7.3";
lawsSearch.dispatchEvent(new window.Event("input", { bubbles: true }));
await wait(10);
check(document.querySelectorAll("#lawsSearchResults .law-search-result").length === 1 &&
  document.querySelector("#lawsSearchResults")?.textContent.includes("Источник: ak.txt") &&
  !document.querySelector("#lawsSearchResults")?.textContent.includes("2.7.3"),
"Поиск статьи 7.3 должен показывать источник и не путать её с 2.7.3.");

check(document.querySelector("#lawsuit-preview-code")?.textContent.includes("[TABLE width=\"100%\"]"),
  "BBCode-форма должна показывать предпросмотр.");
check(document.querySelector("#lawsuit-form")?.children[0]?.classList.contains("lawsuit-editor") &&
  document.querySelector("#lawsuit-form")?.children[1]?.classList.contains("lawsuit-forum-panel"),
  "Редактор документа должен располагаться рядом с визуальным предпросмотром форума.");
check(document.querySelector("#lawsuit-forum-preview img")?.getAttribute("src") === "/assets/law-association-seal.png",
  "В предпросмотре должна отображаться присланная печать.");
const claimantField = document.querySelector('#lawsuit-fields [data-lawsuit-field="claimant"]');
claimantField.value = 'Тестовый Истец <img src=x onerror="alert(1)">';
claimantField.dispatchEvent(new window.Event("input", { bubbles: true }));
check(document.querySelector("#lawsuit-preview-code")?.textContent.includes("Тестовый Истец"),
  "Предпросмотр BBCode должен обновляться при вводе.");
check(document.querySelector("#lawsuit-forum-preview")?.textContent.includes('Тестовый Истец <img src=x onerror="alert(1)">') &&
  document.querySelectorAll("#lawsuit-forum-preview img").length === 1,
  "Визуальный предпросмотр должен обновляться при вводе и выводить пользовательский текст безопасно.");
for (const template of [
  "lawsuit-supreme", "lawsuit-federal", "motion-supreme", "motion-federal",
  "rehabilitation", "appeal"
]) {
  const selector = document.querySelector("#lawsuit-template");
  selector.value = template;
  selector.dispatchEvent(new window.Event("change", { bubbles: true }));
  check(Boolean(document.querySelector("#lawsuit-forum-preview .forum-preview-page h2")?.textContent.trim()) &&
    document.querySelector("#lawsuit-forum-preview img")?.getAttribute("src") === "/assets/law-association-seal.png",
    `Визуальный предпросмотр шаблона «${template}» не отобразился.`);
}

for (const [route, view] of [
  ["/page/iski", "lawsuits"],
  ["/page/rating", "rating"],
  ["/page/audit", "audit"],
  ["/page/exams", "tests"],
  ["/page/reports", "reports"]
]) {
  dom.reconfigure({ url: `http://127.0.0.1:3000${route}` });
  await window.enterSession({
    user: { ...user, discordLinked: false, discordAvatarUrl: "" },
    csrfToken: "test-csrf"
  });
  check(document.querySelector(`#view-${view}`)?.classList.contains("active"),
    `Прямой маршрут ${route} должен открывать раздел «${view}» даже без привязки Discord.`);
}
responses["/api/career-path"] = {
  started: true,
  tutorialSeen: true,
  role: "Юрист",
  passedSubjects: [],
  allTestsPassed: true,
  lawsReviewed: true,
  completedCaseIds: [],
  requiredCaseCount: 0,
  generalRpPracticeCompletedCaseIds: [],
  generalRpPracticeRequiredCount: 18,
  completedEvidenceCount: 0,
  requiredEvidenceCount: 2,
  practiceSubmitted: false,
  lawyerPromotionPath: true,
  interviewReady: false,
  interviewPromptDismissed: false,
  canRequestInterview: false
};
dom.reconfigure({ url: "http://127.0.0.1:3000/page/laws" });
await window.enterSession({
  user: { ...user, role: "Юрист", discordLinked: false, discordAvatarUrl: "" },
  csrfToken: "test-csrf"
});
check(document.querySelector("#view-laws")?.classList.contains("active") &&
  !document.querySelector("#practice-nav")?.disabled,
"Карьерная практика должна разблокироваться из раздела законов после загрузки выполненного прогресса юриста.");
check([...document.querySelectorAll(".lawyer-promotion-practice-only")]
  .every((element) => !element.classList.contains("hidden")),
"Юристу должна быть доступна практика повышения до адвоката.");
await window.enterSession({
  user: { ...user, role: "Стажер КА", discordLinked: false, discordAvatarUrl: "" },
  csrfToken: "test-csrf"
});
check([...document.querySelectorAll(".lawyer-promotion-practice-only")]
  .every((element) => element.classList.contains("hidden")),
"Стажёру должна быть скрыта практика повышения до адвоката.");
check(document.body.classList.contains("trainee-learning-mode") &&
  !document.querySelector("#trainee-path-view")?.classList.contains("hidden") &&
  document.querySelector("#career-path-legacy")?.classList.contains("hidden") &&
  !window.viewIsAllowed("dashboard") && !window.viewIsAllowed("tests"),
"Для стажёра должен открываться только новый маршрут обучения без доступа к обычным разделам.");
dom.reconfigure({ url: "http://127.0.0.1:3000/page/reports" });
await window.enterSession({
  user: { ...user, discordLinked: false, discordAvatarUrl: "" },
  csrfToken: "test-csrf"
});
check(!document.querySelector("#user-avatar img") &&
  document.querySelector("#user-avatar")?.textContent === "АВ",
"Если Discord не привязан, аватар должен возвращаться к инициалам.");
document.querySelector("#auditTableBody [data-audit-open]")?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
const approveButton = document.querySelector('#audit-drawer [data-action="update-member-status"]');
check(approveButton?.textContent.trim() === "Одобрить" && approveButton.dataset.status === "active",
  "ГКА должен одобрять новые аккаунты из кадрового аудита.");
check(document.querySelectorAll("#audit-drawer .audit-criterion-button").length === 20 &&
  document.querySelector("#audit-drawer .audit-criterion-button.is-selected")?.textContent === "3",
"Панель кадрового аудита должна давать руководству четыре шкалы корректировки критериев 1–5.");
document.querySelector('#audit-drawer [data-action="audit-set-criterion"][data-criterion="discipline"][data-value="4"]')
  ?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
check(document.querySelector("#reprimand-member")?.isConnected,
  "Перерисовка критериев не должна отсоединять форму выговора от кадрового аудита.");
check(document.querySelector("#audit-drawer .audit-score-ring strong")?.textContent === "55%",
"Изменение ручного критерия должно сразу пересчитывать отображаемый процент.");
document.querySelector('#audit-drawer [data-action="audit-set-criterion"][data-criterion="discipline"][data-value="3"]')
  ?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await window.closeAuditDrawer();
Object.assign(responses["/api/personnel-audits"].members[0], {
  status: "active",
  member_version: 1,
  audit_id: null,
  audit_status: null,
  audit_version: null,
  audit_comment: "",
  criteria: {}
});
await window.loadAudit();
document.querySelector("#auditTableBody [data-audit-open]")?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
check(document.querySelectorAll("#audit-drawer .audit-decision-button").length === 5 &&
  document.querySelectorAll("#audit-drawer .audit-criterion-button").length === 20 &&
  document.querySelector('#audit-drawer [data-action="save-personnel-audit"]') &&
  document.querySelector('#audit-drawer [data-action="approve-personnel-audit"]') &&
  !document.querySelector("#audit-drawer").textContent.includes("Сначала запустите автоаудит"),
"Решение и четыре критерия должны редактироваться сразу, даже до общего автоаудита недели.");

check(document.querySelector("#awardsGrid .award-card")?.textContent.includes("Мастер допроса"), "Награда из профиля не отображается.");
check(document.querySelector("#discord-dm-toggle")?.textContent.trim() === "Выключить уведомления" &&
  document.querySelector("#discord-dm-toggle")?.classList.contains("is-enabled"),
"При включённых ЛС должна отображаться зелёная кнопка их отключения.");
document.querySelector("#discord-dm-toggle")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await wait(15);
check(document.querySelector("#discord-dm-toggle")?.textContent.trim() === "Включить уведомления" &&
  document.querySelector("#discord-dm-toggle")?.classList.contains("is-disabled"),
"После отключения ЛС должна отображаться красная кнопка обратного включения.");
document.querySelector("#discord-dm-toggle")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await wait(15);
check(document.querySelector("#discord-dm-toggle")?.textContent.trim() === "Выключить уведомления" &&
  document.querySelector("#discord-dm-toggle")?.classList.contains("is-enabled"),
"Повторное нажатие должно включить ЛС и вернуть зелёную кнопку.");
const examAttempts = [...document.querySelectorAll("#exam-history-list .exam-attempt")];
const examStats = [...document.querySelectorAll("#exam-history-summary .exam-history-stat")]
  .map((item) => `${item.querySelector("span")?.textContent}:${item.querySelector("strong")?.textContent}`);
check(examAttempts.length === 2 &&
  examAttempts[0].classList.contains("is-passed") &&
  examAttempts[0].textContent.includes("4 / 5") &&
  examAttempts[1].classList.contains("is-failed") &&
  examStats.includes("Всего попыток:2") &&
  examStats.includes("Сдано:1") &&
  examAttempts[0].querySelector(".exam-attempt-details")?.open &&
  examAttempts[0].textContent.includes("Правильный вариант"),
"История экзаменов должна показывать попытки, результат, статус и разбор ответов.");
responses["/api/discord/status"] = {
  configured: false,
  botConfigured: false,
  botCanDm: false,
  linked: false
};
await window.loadDiscordSettings();
check(requested.some((entry) => entry === "GET /api/laws"), "Экран законов не запросил данные сервера.");
check(requested.some((entry) => entry === "GET /api/reports"), "Экран отчётности не запросил серверный отчёт.");
window.switchLawsTab("zones");
await wait(15);
check(document.querySelectorAll("#photozotTabs [role='tab']").length === 2 &&
  document.querySelectorAll("#photozotContainer .photozot-card").length === 1,
"Фотографии территорий должны отображаться раздельными категориями.");
document.querySelector("#photozotTabs [data-group='ft']")?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
await wait(10);
check(document.querySelector("#photozotContainer")?.textContent.toLocaleLowerCase("ru").includes("федеральная тюрьма"),
  "Выбор категории должен показывать только её фото.");
const photoTrigger = document.querySelector("#photozotContainer .photozot-card a");
const photoViewer = document.querySelector("#photo-viewer");
photoTrigger.focus();
photoTrigger.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
await wait(10);
check(!photoViewer?.classList.contains("hidden") &&
  document.querySelector("#photo-viewer-image")?.getAttribute("src")?.includes("ft-1.png") &&
  document.body.classList.contains("photo-viewer-open"),
"Нажатие на фото должно открывать просмотр поверх размытого фона.");
document.querySelector("#photo-viewer-close")?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
check(photoViewer?.classList.contains("hidden") && !document.body.classList.contains("photo-viewer-open") &&
  document.activeElement === photoTrigger,
"Крестик должен закрывать просмотр и возвращать фокус к фотографии.");
photoTrigger.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
await wait(10);
document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
check(photoViewer?.classList.contains("hidden"), "Escape должен закрывать просмотр фото.");
check(document.querySelector("#activity-report-list .activity-report-card")?.textContent.includes("CALL-101") &&
  document.querySelector('#activity-report-list [data-status="approved"]'),
"ГКА должен видеть индивидуальные отчёты и управлять их одобрением.");
window.updateActivityReportProfileGate(false);
check(document.querySelector("#activity-report-form")?.classList.contains("hidden") &&
  !document.querySelector("#member-profile-report-restriction")?.classList.contains("hidden") &&
  !document.querySelector("#profile-required-badge")?.classList.contains("hidden"),
"Форма отчёта и красный маркер должны скрывать доступ до заполнения профиля.");
window.updateActivityReportProfileGate(true);
check(!document.querySelector("#activity-report-form")?.classList.contains("hidden") &&
  document.querySelector("#profile-required-badge")?.classList.contains("hidden"),
"После заполнения профиля отчётная форма должна открываться, а маркер исчезать.");
document.querySelector('#activity-report-list [data-status="approved"]')?.dispatchEvent(
  new window.MouseEvent("click", { bubbles: true })
);
await wait(15);
check(requested.includes("PATCH /api/activity-reports/101"),
  "Одобрение отчёта ГКА не отправило решение на сервер.");
check(document.querySelector("#discord-connect")?.disabled &&
  document.querySelector("#discord-status-message")?.textContent.includes("OAuth"),
"Не настроенная Discord-привязка должна объясняться без видимости успешного подключения.");
document.querySelector("#notification-toggle")?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await wait(10);
check(!document.querySelector("#notification-panel")?.classList.contains("hidden") &&
  document.querySelector("#notification-count")?.textContent === "1" &&
  document.querySelector("#notification-list")?.textContent.includes("Отчёт одобрен"),
"Центр уведомлений не показал непрочитанное уведомление.");
document.querySelector('[data-action="read-all-notifications"]')?.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
await wait(10);
check(requested.includes("POST /api/notifications/read-all"), "Команда «Прочитать все» не вызвала API.");
document.querySelector("#activity-report-type").value = "call";
document.querySelector("#activity-report-type").dispatchEvent(new window.Event("change", { bubbles: true }));
document.querySelector("#activity-report-date").value = "2026-01-15";
document.querySelector("#activity-report-details").value = "Проверка отправки жалобы.";
check(!document.querySelector("#activity-report-link") &&
  !document.querySelector("#activity-report-link-field"),
"В форме сдачи отчёта не должно быть поля ссылки на вызов.");
const reportImage = new window.File([
  new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])
], "report.png", { type: "image/png" });
const pasteEvent = new window.Event("paste", { bubbles: true, cancelable: true });
Object.defineProperty(pasteEvent, "clipboardData", {
  value: { items: [{ type: "image/png", getAsFile: () => reportImage }] }
});
document.dispatchEvent(pasteEvent);
await wait(10);
check(!document.querySelector("#activity-report-photo-preview")?.classList.contains("hidden"),
  "Вставленное через Ctrl+V фото должно сразу появиться в предпросмотре.");
check(document.querySelector("#activity-report-photo-preview img")?.getAttribute("src")?.startsWith("data:image/png;base64,"),
  "Предпросмотр фото должен использовать загруженное содержимое, а не временный URL.");
await window.submitActivityReport({ preventDefault() {} });
check(requested.includes("POST /api/activity-reports"), "Форма отчёта не отправила отдельную запись.");
check(activityReportBodies[0]?.reportType === "call" && activityReportBodies[0]?.photo?.name === "report.png" &&
  !("referenceUrl" in activityReportBodies[0]),
  "Отчёт о вызове должен отправлять фото без ссылки.");
document.querySelector("#activity-report-type").value = "bail";
document.querySelector("#activity-report-type").dispatchEvent(new window.Event("change", { bubbles: true }));
check(!document.querySelector("#activity-report-reference") &&
  document.querySelector("#activity-report-form")?.textContent.includes("Нумерация будет назначена автоматически") &&
  !document.querySelector("#activity-report-photo-field")?.classList.contains("hidden") &&
  document.querySelector("#activity-report-details-field")?.classList.contains("hidden") &&
  !document.querySelector("#activity-report-photo")?.required &&
  document.querySelector("#activity-report-form")?.checkValidity(),
"Номер отчёта должен назначаться автоматически, а для залога нужны скриншот и необязательное описание.");
document.querySelector("#activity-report-date").value = "2026-01-16";
document.querySelector("#activity-report-details").value = "Залог принят и зарегистрирован.";
await window.setActivityReportPhoto(reportImage);
await window.submitActivityReport({ preventDefault() {} });
check(activityReportBodies[1]?.reportType === "bail" &&
  activityReportBodies[1]?.photo?.name === "report.png" && activityReportBodies[1]?.details === "",
  "Отчёт о залоге должен отправлять скриншот без текстового описания.");
const insertAiButton = document.querySelector('[data-action="insert-ai-facts"]');
check(insertAiButton.disabled, "Перенос документа ИИ должен быть недоступен до ответа.");
document.querySelector("#ai-lawsuit-question").value = "Меня незаконно задержали.";
const aiRequest = window.askAiAssistant("lawsuit");
await wait(0);
check(insertAiButton.disabled && insertAiButton.textContent.includes("Ожидайте") &&
  document.querySelector("#ai-lawsuit-status")?.getAttribute("aria-busy") === "true",
"Во время подготовки ответа перенос в форму должен быть отключён и показан статус ожидания.");
resolveAiAssistantResponse({
  answer: "{\"facts\":\"Я был задержан. Правовая оценка: статья 12.8 Уголовного кодекса.\"}",
  mode: "lawsuit",
  document: {
    template: "lawsuit-supreme",
    title: "Незаконное задержание",
    facts: "Я был задержан. Правовая оценка: статья 12.8 Уголовного кодекса.",
    claims: "Рассмотреть иск"
  },
  cooldownSeconds: 0
});
await aiRequest;
check(!insertAiButton.disabled && insertAiButton.textContent === "Вставить в форму" &&
  document.querySelector("#ai-lawsuit-status")?.getAttribute("aria-busy") === null,
"Перенос в форму должен стать доступен только после готового ответа ИИ.");
document.querySelector("#ai-lawsuit-question").value = "Какая статья применяется?";
const lawsuitQuestionRequest = window.askAiAssistant("lawsuit");
await wait(0);
resolveAiAssistantResponse({
  answer: "Система исков предназначена только для подготовки исковых документов. Используйте ИИ-помощник в разделе «Законодательство».",
  mode: "lawsuit",
  document: null,
  cooldownSeconds: 0
});
await lawsuitQuestionRequest;
check(insertAiButton.disabled && insertAiButton.textContent === "Только для готового иска" &&
  document.querySelector("#ai-lawsuit-answer")?.textContent.includes("разделе «Законодательство»"),
"В системе исков нельзя вставлять консультационный ответ как текст иска, вопрос направляется к консультанту по законам.");
document.querySelector("#ai-laws-question").value = "Какие документы нужно подготовить?";
const lawOrb = document.querySelector("#ai-laws-orb");
const lawQuestionRequest = window.askAiAssistant("laws");
await wait(0);
check(lawOrb?.getAttribute("src") === "/assets/holiday-law-oracle.gif",
  "Во время ответа консультанта по законам должен анимироваться хрустальный шар.");
resolveAiAssistantResponse({ answer: "Подготовьте необходимые документы.", mode: "laws", cooldownSeconds: 0 });
await lawQuestionRequest;
check(lawOrb?.getAttribute("src") === "/assets/holiday-law-oracle-still.png",
  "После ответа консультанта хрустальный шар должен вернуться к статичному изображению.");
const careerApplication = {
  id: 44,
  type: "exam",
  user_id: 2,
  stage_role: "Стажер КА",
  requested_role: "Юрист",
  status: "pending",
  display_name: "Кандидат",
  details: "Практика повышения",
  promotion_data: { lawTests: ["ak", "uk", "pk"], practiceSubmittedAt: "2026-01-15T12:00:00.000Z" },
  career_law_passed_subjects: ["ak"],
  rp_practice_cases: [{ id: "base-case", title: "Базовый кейс", completed: false }],
  rp_practice_completed_count: 0,
  rp_practice_required_count: 3,
  promotion_practice: [],
  career_requirements_complete: false
};
window.renderAppeals([careerApplication]);
const careerChecklist = document.querySelector("#appealsList .career-requirements");
check(careerChecklist?.querySelector(".career-requirement.is-complete")?.textContent.includes("Тест АК") &&
  careerChecklist?.querySelectorAll(".career-requirement.is-missing").length >= 4 &&
  !document.querySelector('[data-action="review-career-promotion"]'),
"Неполная заявка должна показывать выполненные/невыполненные пункты и не предлагать решение.");
window.renderAppeals([{
  ...careerApplication,
  career_law_passed_subjects: ["ak", "uk", "pk"],
  rp_practice_cases: [
    { id: "base-case-1", title: "Базовый кейс 1", completed: true },
    { id: "base-case-2", title: "Базовый кейс 2", completed: true },
    { id: "base-case-3", title: "Базовый кейс 3", completed: true }
  ],
  rp_practice_completed_count: 3,
  career_requirements_complete: true
}]);
check(document.querySelectorAll('[data-action="review-career-promotion"]').length === 2 &&
  document.querySelector("#appealsList .career-requirement.is-missing") === null,
"Полная заявка должна показывать все выполненные условия и действия для рассмотрения.");
const traineePathExample = {
  currentStage: 1,
  memberProfileComplete: false,
  memberProfile: {
    characterFullName: "",
    passportNumber: "",
    position: "Стажер КА",
    phone: "",
    forumProfileUrl: ""
  },
  videoConfigured: false,
  videoDurationSeconds: 0,
  videoPositionSeconds: 0,
  videoCompleted: false,
  videoError: "Видео ещё не загружено.",
  quizPassed: false,
  quizScore: null,
  quizAttempts: 0,
  passedSubjects: [],
  allExamsPassed: false,
  caseUnlocked: false,
  caseStatus: "",
  caseDecision: "",
  caseReviewComment: "",
  promotionUnlocked: false,
  applicationStatus: "",
  applicationId: null,
  case: null
};
window.renderTraineeLearningPath(traineePathExample);
check(document.querySelectorAll(".trainee-step:not(:disabled)").length === 1 &&
  document.querySelector("#trainee-profile-form") &&
  !document.querySelector("#trainee-video") &&
  document.querySelector(".trainee-overall-progress").textContent.includes("0 из 6 этапов"),
"Стажёр должен сначала заполнить профиль, и только после этого открывается видео.");
const initialTraineePathResponse = responses["/api/trainee-path"];
responses["/api/trainee-path"] = {
  ...initialTraineePathResponse,
  currentStage: 2,
  memberProfileComplete: true,
  memberProfile: traineePathExample.memberProfile
};
document.querySelector("#trainee-profile-name").value = "Стажёр Тестовый";
document.querySelector("#trainee-profile-passport").value = "TEST-123";
document.querySelector("#trainee-profile-phone").value = "+1 (555) 123-4567";
document.querySelector("#trainee-profile-forum-url").value =
  "https://forum.gta5rp.com/members/trainee.123/";
window.updateActivityReportProfileGate(false);
await window.saveTraineeRequiredProfile();
check(document.querySelector("#profile-required-badge").classList.contains("hidden") &&
  document.querySelector("#trainee-stage-content").textContent.includes("Видео-лекция") &&
  document.querySelector("#toast").textContent.includes("Открыт следующий этап"),
"После сохранения данных снимается индикатор профиля и отображается верное сообщение о переходе к видео.");
responses["/api/trainee-path"] = initialTraineePathResponse;
const traineeProfileCompleteExample = {
  ...traineePathExample,
  memberProfileComplete: true,
  memberProfile: {
    characterFullName: "Стажёр",
    passportNumber: "TEST-123",
    position: "Стажер КА",
    phone: "+1 (555) 123-4567",
    forumProfileUrl: "https://forum.gta5rp.com/members/trainee.123/"
  }
};
window.renderTraineeLearningPath({
  ...traineeProfileCompleteExample,
  currentStage: 2,
  videoConfigured: true,
  videoDurationSeconds: 120,
  videoPositionSeconds: 0,
  videoEligibleToComplete: false
});
const traineeProgressLabel = document.querySelector(".trainee-overall-progress").textContent;
const traineeProgressWidth = Number.parseFloat(
  document.querySelector(".trainee-overall-track > span").style.width
);
check(traineeProgressLabel.includes("1 из 6 этапов") &&
  Math.abs(traineeProgressWidth - 100 / 6) < 0.01,
"Прогресс маршрута должен учитывать все шесть этапов.");
check(!document.querySelector("#trainee-video")?.hasAttribute("controls") &&
  document.querySelector('[data-action="rewind-trainee-video"]') &&
  document.querySelector('[data-action="toggle-trainee-mute"]') &&
  document.querySelector("#trainee-video-volume")?.value === "100" &&
  document.querySelector("#trainee-video-complete")?.disabled,
"Видео без полосы перемотки должно иметь отмотку и управление звуком, а подтверждение — быть закрыто до просмотра.");
window.renderTraineeLearningPath({
  ...traineeProfileCompleteExample,
  currentStage: 2,
  videoConfigured: true,
  videoDurationSeconds: 120,
  videoPositionSeconds: 108,
  videoEligibleToComplete: true
});
check(!document.querySelector("#trainee-video-complete")?.disabled &&
  document.querySelector('.trainee-step[data-stage="3"]')?.disabled,
"После 90% просмотра появляется ручное подтверждение, но этап вопросов не открывается автоматически.");
window.renderTraineeLearningPath({
  ...traineeProfileCompleteExample,
  currentStage: 3,
  videoConfigured: true,
  videoDurationSeconds: 120,
  videoCompleted: true
});
check(!document.querySelector('.trainee-step[data-stage="3"]')?.disabled &&
  document.querySelector('.trainee-step[data-stage="4"]')?.disabled,
"Этап вопросов открывается только после просмотра видео, а тесты остаются закрыты.");
window.renderTraineeLearningPath({
  ...traineeProfileCompleteExample,
  currentStage: 4,
  videoConfigured: true,
  videoDurationSeconds: 120,
  videoCompleted: true,
  quizPassed: true
});
check(!document.querySelector('.trainee-step[data-stage="4"]')?.disabled &&
  document.querySelector('.trainee-step[data-stage="5"]')?.disabled &&
  window.viewIsAllowed("tests"),
"Тесты доступны после зачёта видео-викторины, IC-кейс закрыт до сдачи трёх кодексов.");
window.renderTraineeLearningPath({
  ...traineeProfileCompleteExample,
  currentStage: 5,
  videoConfigured: true,
  videoDurationSeconds: 120,
  videoCompleted: true,
  quizPassed: true,
  allExamsPassed: true,
  passedSubjects: ["ak", "uk", "pk"],
  caseUnlocked: true,
  case: { title: "Учебный кейс", description: "Описание.", decisions: ["Решение 1", "Решение 2"] }
});
check(!document.querySelector('.trainee-step[data-stage="5"]')?.disabled &&
  document.querySelector('.trainee-step[data-stage="6"]')?.disabled &&
  !document.querySelector("#trainee-case-conclusion"),
"Заявка на повышение остаётся закрытой, пока наставник не примет кейс.");
window.renderTraineeLearningPath({
  ...traineeProfileCompleteExample,
  currentStage: 6,
  videoConfigured: true,
  videoDurationSeconds: 120,
  videoCompleted: true,
  quizPassed: true,
  allExamsPassed: true,
  passedSubjects: ["ak", "uk", "pk"],
  caseUnlocked: true,
  caseStatus: "accepted",
  case: { title: "Учебный кейс", description: "Описание.", decisions: ["Решение 1", "Решение 2"] }
});
check(!document.querySelector('.trainee-step[data-stage="6"]')?.disabled &&
  Boolean(document.querySelector('[data-action="submit-trainee-promotion"]')),
"Заявка на повышение открывается только после принятого наставником IC-кейса.");
window.renderTraineeCaseQueue([{
  user_id: 52,
  display_name: "<img src=x onerror=alert(1)>",
  username: "trainee-52",
  role: "Стажер КА",
  case_decision: "Сначала уточнить факты.",
  case_submitted_at: "2026-11-30 12:00:00"
}]);
check(document.querySelectorAll(".trainee-review-card").length === 1 &&
  document.querySelector(".trainee-review-card h3")?.textContent === "<img src=x onerror=alert(1)>" &&
  !document.querySelector(".trainee-review-card img") &&
  document.querySelectorAll('[data-action="review-trainee-case"]').length === 2,
"Очередь проверки безопасно показывает данные стажёра и даёт действия принять/вернуть кейс.");
window.renderTraineeCaseQueue([]);
check(document.querySelector("#trainee-case-review-list")?.textContent.includes("Новых кейсов пока нет"),
"Очередь проверки показывает понятное пустое состояние.");
window.renderCareerPath({
  role: "Юрист",
  passedSubjects: [],
  allTestsPassed: true,
  lawsReviewed: true,
  completedCaseIds: [],
  requiredCaseCount: 0,
  generalRpPracticeCompletedCaseIds: [],
  generalRpPracticeRequiredCount: 18,
  completedEvidenceCount: 0,
  requiredEvidenceCount: 2,
  practiceSubmitted: false,
  lawyerPromotionPath: true,
  canRequestInterview: false,
  interviewReady: false
});
check(document.querySelector('[data-action="career-path-open-ai"]')?.textContent.includes("Открыть AI Case") &&
  !document.querySelector("#open-rp-phone")?.disabled &&
  document.querySelector("#career-path-tasks")?.textContent.includes("0/18") &&
  Boolean(document.querySelector('[data-target="general"]')),
"Юрист должен иметь постоянный доступ к AI Case и видеть прогресс ситуационных кейсов.");
window.renderCareerPath({
  role: "Юрист",
  passedSubjects: [],
  allTestsPassed: true,
  lawsReviewed: true,
  completedCaseIds: [],
  requiredCaseCount: 0,
  generalRpPracticeCompletedCaseIds: Array.from({ length: 18 }, (_, index) => `rp-${index}`),
  generalRpPracticeRequiredCount: 18,
  completedEvidenceCount: 2,
  requiredEvidenceCount: 2,
  practiceSubmitted: false,
  lawyerPromotionPath: true,
  canRequestInterview: true,
  interviewReady: false
});
check(Boolean(document.querySelector('[data-action="career-interview-ready"]')) &&
  !document.querySelector("#topbar-career-interview-ready")?.classList.contains("hidden") &&
  !document.querySelector('[data-target="submit"]'),
"После 18 кейсов и двух вызовов юристу открывается готовность к обзвону, а не обычная заявка.");
let confirmLogout = false;
window.confirm = () => confirmLogout;
await window.logout();
check(!requested.includes("POST /api/auth/logout"), "Отмена подтверждения не должна завершать сессию.");
confirmLogout = true;
await window.logout();
check(requested.includes("POST /api/auth/logout") &&
  !document.querySelector("#auth-screen")?.classList.contains("hidden"),
"Подтверждённый выход не завершил сессию.");
document.querySelector("#daily-fortune-trigger").click();
check(!document.querySelector("#daily-fortune-message")?.classList.contains("hidden") &&
  document.querySelector("#daily-fortune-message")?.textContent.trim().length > 0 &&
  document.querySelector("#daily-fortune-trigger")?.disabled &&
  fortuneSpeechCalls === 0,
"Клик по снеговику должен показать предсказание текстом и не включать озвучивание.");
const appSource = await read("web/js/app.js");
const fortuneSource = appSource.match(/const dailyFortunes = \[([\s\S]*?)\n\];/);
const fortuneCount = fortuneSource?.[1].match(/^\s+"/gm)?.length || 0;
check(fortuneCount === 50, `Ожидалось ровно 50 ежедневных предсказаний, найдено: ${fortuneCount}.`);
check(document.querySelector(".holiday-garland") &&
  document.querySelector("#page-loading img")?.getAttribute("src") === "/assets/holiday-books-loading.gif" &&
  document.querySelector("#user-avatar")?.classList.contains("holiday-avatar"),
"Гирлянда, навигационная GIF и венок профиля должны быть встроены в портал.");

console.log(JSON.stringify({
  ok: problems.length === 0,
  modules: moduleFiles,
  views: views.length,
  apiCalls: requested.length,
  problems
}, null, 2));
dom.window.close();
process.exit(problems.length ? 1 : 0);
