const STORAGE_KEY = "four-account-finance-v4";
const CHAT_STORAGE_KEY = "four-account-finance-chat-v1";
const LEGACY_KEYS = ["four-account-finance-v3", "four-account-finance-v2", "four-account-finance-v1"];
const LIST_NAMES = ["accounts", "income", "expenses", "assets", "liabilities", "annual", "monthlyHistory", "transactions", "budgets", "goals", "categoryRules"];
const APP_SCHEMA_VERSION = 2;
const BACKUP_KEY_PREFIX = `${STORAGE_KEY}-backup`;
const SYSTEM_FIELDS = ["source", "sourceFile", "importedAt", "updatedAt", "owner", "schemaVersion"];
const DEFAULT_OWNER = "공동";
const MANUAL_SOURCE = "manual";

const roleOptions = ["급여통장", "생활비통장", "연간지출통장", "투자통장", "예비자금", "교육자금", "기타"];
const ownerOptions = ["공동", "남편", "아내", "자녀"];
const expenseTypes = ["공적지출", "고정지출", "변동지출", "저축", "부채상환"];
const assetTypes = ["예비자금", "투자자금", "연금/청약", "부동산", "기타자산"];
const liabilityTypes = ["주택대출", "신용대출", "기타부채"];
const chartColors = ["#f2b84b", "#ef7f45", "#d95757", "#15a37b", "#3687d9", "#16a7b5", "#7b6fd6"];
const incomeColors = ["#f2b84b", "#ef9a3d", "#e8643f", "#d95757"];
const expenseColors = ["#15a37b", "#16a7b5", "#3687d9", "#2d6fb8", "#6ab7c8"];
const neutralColors = ["#7b6fd6", "#8a99a8", "#b8a5d9"];

const tableSchemas = {
  accounts: ["owner", "role", "name", "balance", "note"],
  income: ["owner", "name", "amount", "note"],
  expenses: ["owner", "type", "name", "amount", "due", "account"],
  assets: ["type", "owner", "name", "amount"],
  liabilities: ["type", "owner", "name", "amount"],
  annual: ["category", "name", "annualAmount", "months", "account"],
  monthlyHistory: ["month", "income", "expense", "saving", "netWorth"],
  transactions: ["date", "time", "owner", "kind", "category", "subcategory", "description", "amount", "currency", "method", "memo", "month"],
  budgets: ["category", "budgetAmount", "note"],
  goals: ["owner", "name", "type", "targetAmount", "currentAmount", "deadline", "monthlyContribution", "note"],
  categoryRules: ["keyword", "type", "owner", "account", "note"]
};

const sheetLabels = {
  accounts: "통장관리",
  income: "수입",
  expenses: "지출저축",
  assets: "자산",
  liabilities: "부채",
  annual: "연간지출",
  monthlyHistory: "월별기록",
  transactions: "거래내역",
  budgets: "예산",
  goals: "목표",
  categoryRules: "분류규칙"
};

const fieldLabels = {
  id: "ID",
  owner: "소유자",
  role: "통장역할",
  name: "이름",
  balance: "잔액",
  note: "비고",
  amount: "금액",
  type: "유형",
  due: "결제일",
  account: "통장",
  category: "분류",
  annualAmount: "연간금액",
  months: "나눌개월",
  month: "월",
  income: "수익",
  expense: "지출",
  saving: "저축",
  netWorth: "순자산",
  budgetAmount: "예산금액",
  targetAmount: "목표금액",
  currentAmount: "현재금액",
  monthlyContribution: "월적립",
  deadline: "목표일",
  keyword: "키워드"
};

const sheetToTable = Object.fromEntries(Object.entries(sheetLabels).map(([table, label]) => [label, table]));
const numericFields = ["amount", "balance", "annualAmount", "months", "income", "expense", "saving", "netWorth", "budgetAmount", "targetAmount", "currentAmount", "monthlyContribution"];
const transactionFilterDefaults = {
  month: "all",
  kind: "all",
  category: "all",
  method: "all",
  search: "",
  uncategorized: false
};

const demoData = {
  reviewMonth: "2026-05",
  accounts: [
    { owner: "공동", role: "생활비통장", name: "샘플 생활비 계좌", balance: 7200000, note: "월 생활비 운영" },
    { owner: "공동", role: "연간지출통장", name: "샘플 연간지출 계좌", balance: 1100000, note: "비정기 지출 적립" },
    { owner: "공동", role: "투자통장", name: "샘플 투자 계좌", balance: 8200000, note: "투자 대기금" },
    { owner: "공동", role: "예비자금", name: "샘플 예비자금", balance: 13000000, note: "비상금과 단기자금" }
  ],
  income: [
    { owner: "공동", name: "주 수입", amount: 4200000, note: "세후 기준 샘플" },
    { owner: "공동", name: "부 수입", amount: 1500000, note: "추가 수입 샘플" },
    { owner: "공동", name: "기타 수입", amount: 100000, note: "" }
  ],
  expenses: [
    { type: "공적지출", name: "소득세/연금/보험", amount: 620000, due: "급여일", account: "급여통장" },
    { type: "부채상환", name: "주택대출상환원리금", amount: 478911, due: "매월 26일", account: "생활비통장" },
    { type: "고정지출", name: "보험료", amount: 224010, due: "매월 5일", account: "급여통장" },
    { type: "고정지출", name: "자동차 렌트비", amount: 573900, due: "매월 5일", account: "급여통장" },
    { type: "변동지출", name: "가족 생활비", amount: 1600000, due: "상시", account: "생활비통장" },
    { type: "변동지출", name: "교육/자녀비", amount: 270000, due: "월초", account: "생활비통장" },
    { type: "저축", name: "노후자금", amount: 300000, due: "급여일", account: "투자통장" },
    { type: "저축", name: "교육자금", amount: 170000, due: "급여일", account: "투자통장" },
    { type: "저축", name: "미래자금", amount: 1200000, due: "급여일", account: "투자통장" }
  ],
  assets: [
    { type: "예비자금", owner: "공동", name: "샘플 현금성 자산", amount: 25000000 },
    { type: "투자자금", owner: "공동", name: "샘플 투자 자산", amount: 48000000 },
    { type: "연금/청약", owner: "공동", name: "샘플 장기 자산", amount: 32000000 },
    { type: "부동산", owner: "공동", name: "샘플 부동산", amount: 0 }
  ],
  liabilities: [
    { type: "주택대출", owner: "공동", name: "주택담보대출", amount: 0 },
    { type: "신용대출", owner: "공동", name: "신용대출", amount: 0 }
  ],
  annual: [
    { category: "교육", name: "어린이집 행사/현장학습", annualAmount: 612700, months: 12, account: "연간지출통장" },
    { category: "차량", name: "자동차세/정비 예비", annualAmount: 900000, months: 12, account: "연간지출통장" },
    { category: "가족", name: "명절/기념일", annualAmount: 1200000, months: 12, account: "연간지출통장" }
  ],
  monthlyHistory: [
    { month: "2025-12", income: 5400000, expense: 3880000, saving: 1350000, netWorth: 76000000 },
    { month: "2026-01", income: 5550000, expense: 4010000, saving: 1420000, netWorth: 78500000 },
    { month: "2026-02", income: 5700000, expense: 3720000, saving: 1510000, netWorth: 81200000 },
    { month: "2026-03", income: 5800000, expense: 4190000, saving: 1580000, netWorth: 83900000 },
    { month: "2026-04", income: 5750000, expense: 3920000, saving: 1650000, netWorth: 86500000 },
    { month: "2026-05", income: 5800000, expense: 4210000, saving: 1670000, netWorth: 89200000 }
  ],
  budgets: [
    { category: "공적지출", budgetAmount: 650000, note: "세금/연금/보험 등" },
    { category: "고정지출", budgetAmount: 900000, note: "보험료, 렌트비 등" },
    { category: "변동지출", budgetAmount: 1800000, note: "생활비와 교육비" },
    { category: "부채상환", budgetAmount: 500000, note: "대출상환" },
    { category: "저축", budgetAmount: 1600000, note: "노후/교육/미래자금" },
    { category: "연간지출 적립", budgetAmount: 230000, note: "비정기 지출 월 환산" }
  ],
  goals: [
    { owner: "공동", name: "비상금 3개월치", type: "예비자금", targetAmount: 15000000, currentAmount: 0, deadline: "2026-12-31", monthlyContribution: 500000, note: "월 필수지출 기준" },
    { owner: "공동", name: "연간지출 완충금", type: "연간지출", targetAmount: 3000000, currentAmount: 0, deadline: "2026-12-31", monthlyContribution: 250000, note: "자동차/명절/보험 갱신 대비" }
  ],
  categoryRules: [
    { keyword: "온라인몰", type: "변동지출", owner: "공동", account: "생활비통장", note: "생활비성 소비" },
    { keyword: "보험료", type: "고정지출", owner: "공동", account: "급여통장", note: "반복 보험료" },
    { keyword: "대출상환", type: "부채상환", owner: "공동", account: "생활비통장", note: "대출 원리금" },
    { keyword: "연금", type: "저축", owner: "공동", account: "투자통장", note: "노후자금" }
  ]
};

let state = loadState();
let chatMessages = loadChatMessages();
let filters = {
  owner: "all",
  expenseType: "all",
  assetType: "all",
  accountRole: "all",
  period: "all"
};
let transactionFilters = { ...transactionFilterDefaults };
let pendingImportPreview = null;

const formatWon = (value) =>
  new Intl.NumberFormat("ko-KR", { style: "currency", currency: "KRW", maximumFractionDigits: 0 }).format(Number(value) || 0);
const formatShortWon = (value) => `${Math.round((Number(value) || 0) / 10000).toLocaleString("ko-KR")}만`;
const formatPercent = (value) => `${Math.round((Number(value) || 0) * 100)}%`;
const sum = (items, key) => items.reduce((total, item) => total + (Number(item[key]) || 0), 0);
const byType = (items, type) => items.filter((item) => item.type === type);
const uniqueValues = (values) => [...new Set(values.filter(Boolean))];

function freshDemoData() {
  const copy = JSON.parse(JSON.stringify(demoData));
  for (const listName of LIST_NAMES) {
    copy[listName] = copy[listName].map((item) => ({ id: crypto.randomUUID(), ...item }));
  }
  return copy;
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY) || LEGACY_KEYS.map((key) => localStorage.getItem(key)).find(Boolean);
  if (!saved) return applyPendingImports(freshDemoData(), "");
  try {
    return applyPendingImports(normalizeState(JSON.parse(saved)), saved);
  } catch {
    return applyPendingImports(freshDemoData(), "");
  }
}

function applyPendingImports(baseState, savedText) {
  const imports = window.MKWW_PENDING_IMPORTS || [];
  if (!imports.length) return baseState;

  let nextState = normalizeState(baseState);
  let changed = false;
  const importedSources = new Set(nextState.importedSources || []);
  const importHistory = Array.isArray(nextState.importHistory) ? nextState.importHistory.slice() : [];

  for (const imported of imports) {
    const meta = normalizeImportMeta(imported?.meta || {});
    const source = meta.source;
    const owner = meta.owner;
    const alreadyHasTransactions = (nextState.transactions || []).some((row) => row.source === source);
    if (!source || (importedSources.has(source) && alreadyHasTransactions)) continue;

    const payload = normalizeImportedPayload(imported, meta);
    nextState = {
      ...nextState,
      reviewMonth: meta.reviewMonth || nextState.reviewMonth,
      accounts: mergeImportedList(nextState.accounts, payload.accounts, source, owner),
      income: mergeImportedList(nextState.income, payload.income, source, owner),
      expenses: mergeImportedList(nextState.expenses, payload.expenses, source, owner),
      assets: mergeImportedList(nextState.assets, payload.assets, source, owner),
      liabilities: mergeImportedList(nextState.liabilities, payload.liabilities, source, owner),
      annual: mergeImportedList(nextState.annual, payload.annual, source, owner),
      budgets: mergeImportedList(nextState.budgets, payload.budgets, source, owner),
      categoryRules: mergeImportedList(nextState.categoryRules, payload.categoryRules, source, owner),
      monthlyHistory: mergeImportedList(nextState.monthlyHistory, payload.monthlyHistory, source, owner, (row) => `${row.owner || owner || DEFAULT_OWNER}|${row.month}`),
      importedSources: [...importedSources, source],
      importHistory: [{ ...meta, summary: summarizeImportedPayload(payload) }, ...importHistory].slice(0, 20),
      lastImport: meta
    };
    importedSources.add(source);
    changed = true;
  }

  if (changed) {
    if (savedText) createBackup("auto-import");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  }
  return nextState;
}

function normalizeImportMeta(meta) {
  return {
    owner: meta.owner || DEFAULT_OWNER,
    source: meta.source || `import-${Date.now()}`,
    sourceFile: meta.sourceFile || "",
    reviewMonth: meta.reviewMonth || "",
    importedAt: meta.importedAt || new Date().toISOString(),
    schemaVersion: APP_SCHEMA_VERSION
  };
}

function normalizeImportedPayload(imported, meta) {
  const payload = {};
  for (const listName of LIST_NAMES) {
    payload[listName] = Array.isArray(imported?.[listName])
      ? imported[listName].map((item) => normalizeItem(listName, {
        ...item,
        owner: item.owner || meta.owner,
        source: item.source || meta.source,
        sourceFile: item.sourceFile || meta.sourceFile,
        importedAt: item.importedAt || meta.importedAt
      }))
      : [];
  }
  return payload;
}

function mergeImportedList(currentRows = [], incomingRows = [], source, owner, keyFn = null) {
  if (!incomingRows.length) return currentRows || [];
  const sourceFreeRows = (currentRows || []).filter((row) => row.source !== source);
  const keyed = new Map();
  for (const row of sourceFreeRows) keyed.set(keyFn ? keyFn(row) : row.id, row);
  for (const row of incomingRows) keyed.set(keyFn ? keyFn(row) : row.id, row);
  return [...keyed.values()];
}

function summarizeImportedPayload(payload) {
  return Object.fromEntries(LIST_NAMES.map((listName) => [listName, payload[listName]?.length || 0]));
}

function loadChatMessages() {
  const saved = localStorage.getItem(CHAT_STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  }
  return [
    {
      role: "assistant",
      text: "운영 채팅창입니다. 파일 정리 계획, 지출 분류 기준, 월말 점검 메모를 남겨둘 수 있습니다.\n\n실제 거래내역 분석이 필요하면 이 채팅 내용을 참고해서 Codex 대화창에 파일을 올리고, 앱 업로드용 Excel 생성을 요청하면 됩니다.",
      at: new Date().toISOString()
    }
  ];
}

function saveChatMessages() {
  localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatMessages));
}

function normalizeState(input) {
  const base = freshDemoData();
  const normalized = { ...base, ...input };
  normalized.schemaVersion = APP_SCHEMA_VERSION;
  normalized.importedSources = Array.isArray(input.importedSources) ? input.importedSources : [];
  normalized.importHistory = Array.isArray(input.importHistory) ? input.importHistory : [];
  for (const listName of LIST_NAMES) {
    normalized[listName] = Array.isArray(input[listName])
      ? input[listName].map((item) => normalizeItem(listName, item))
      : base[listName].map((item) => normalizeItem(listName, item));
  }
  return normalized;
}

function saveState() {
  state.schemaVersion = APP_SCHEMA_VERSION;
  state.updatedAt = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function normalizeItem(listName, item = {}) {
  const next = {
    id: item.id || crypto.randomUUID(),
    source: item.source || MANUAL_SOURCE,
    schemaVersion: item.schemaVersion || APP_SCHEMA_VERSION,
    ...item
  };
  if (["accounts", "income", "expenses", "assets", "liabilities", "monthlyHistory", "transactions", "goals", "categoryRules"].includes(listName)) {
    next.owner = next.owner || DEFAULT_OWNER;
  }
  for (const key of tableSchemas[listName] || []) {
    if (numericFields.includes(key)) next[key] = Number(next[key]) || 0;
    else if (next[key] == null) next[key] = "";
  }
  return next;
}

function createBackup(reason = "manual") {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return null;
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const key = `${BACKUP_KEY_PREFIX}-${stamp}`;
  localStorage.setItem(key, saved);
  localStorage.setItem(`${BACKUP_KEY_PREFIX}-latest`, saved);
  const index = JSON.parse(localStorage.getItem(`${BACKUP_KEY_PREFIX}-index`) || "[]");
  index.unshift({ key, reason, at: new Date().toISOString() });
  localStorage.setItem(`${BACKUP_KEY_PREFIX}-index`, JSON.stringify(index.slice(0, 10)));
  return key;
}

function calculate(data = getFilteredData()) {
  const grossIncome = sum(data.income, "amount");
  const publicExpense = sum(byType(data.expenses, "공적지출"), "amount");
  const realIncome = Math.max(grossIncome - publicExpense, 0);
  const fixedExpense = sum(byType(data.expenses, "고정지출"), "amount");
  const variableExpense = sum(byType(data.expenses, "변동지출"), "amount");
  const debtPayment = sum(byType(data.expenses, "부채상환"), "amount");
  const saving = sum(byType(data.expenses, "저축"), "amount");
  const annualMonthly = data.annual.reduce((total, item) => total + (Number(item.annualAmount) || 0) / (Number(item.months) || 12), 0);
  const totalAssets = sum(data.assets, "amount");
  const totalLiabilities = sum(data.liabilities, "amount");
  const netWorth = totalAssets - totalLiabilities;
  const coreExpense = fixedExpense + variableExpense + debtPayment + annualMonthly;
  const totalOutflow = coreExpense + saving;
  const monthlyGap = realIncome - totalOutflow;
  const emergencyAsset = sum(data.assets.filter((item) => item.type === "예비자금"), "amount");
  const emergencyMonths = coreExpense > 0 ? emergencyAsset / coreExpense : 0;
  const savingRate = realIncome > 0 ? saving / realIncome : 0;
  const fixedRate = realIncome > 0 ? fixedExpense / realIncome : 0;
  const variableRate = realIncome > 0 ? variableExpense / realIncome : 0;
  const debtRate = realIncome > 0 ? debtPayment / realIncome : 0;
  const liabilityRate = totalAssets > 0 ? totalLiabilities / totalAssets : 0;
  return {
    grossIncome,
    publicExpense,
    realIncome,
    fixedExpense,
    variableExpense,
    debtPayment,
    saving,
    annualMonthly,
    totalAssets,
    totalLiabilities,
    netWorth,
    coreExpense,
    totalOutflow,
    monthlyGap,
    emergencyAsset,
    emergencyMonths,
    savingRate,
    fixedRate,
    variableRate,
    debtRate,
    liabilityRate
  };
}

function getHealth(calc) {
  let score = 100;
  if (calc.savingRate < 0.2) score -= 18;
  if (calc.emergencyMonths < 3) score -= 22;
  if (calc.fixedRate > 0.35) score -= 12;
  if (calc.variableRate > 0.35) score -= 12;
  if (calc.debtRate > 0.25) score -= 14;
  if (calc.monthlyGap < 0) score -= 22;
  score = Math.max(score, 0);
  const tone = score >= 78 ? "good" : score >= 55 ? "warn" : "risk";
  const label = score >= 78 ? "안정" : score >= 55 ? "주의" : "위험";
  return { score, tone, label };
}

function render() {
  saveState();
  saveChatMessages();
  document.querySelector("#reviewMonth").value = state.reviewMonth;
  renderSlicers();
  renderDataIntegrity();
  renderDashboard();
  renderTables();
  renderTransactionAnalysis();
  renderTimeline();
  renderClosing();
  renderBudget();
  renderMonthlyReport();
  renderReview();
  renderChat();
}

function renderDataIntegrity() {
  const host = document.querySelector("#dashboard");
  if (!host) return;
  let panel = document.querySelector("#dataIntegrityPanel");
  if (!panel) {
    panel = document.createElement("section");
    panel.id = "dataIntegrityPanel";
    panel.className = "panel data-integrity-panel";
    const metricGrid = document.querySelector("#metricGrid");
    if (metricGrid) metricGrid.insertAdjacentElement("afterend", panel);
    else host.prepend(panel);
  }
  const report = getDataIntegrityReport();
  const latest = state.lastImport;
  const latestImportLabel = latest?.importedAt
    ? new Date(latest.importedAt).toLocaleString("ko-KR", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    : "없음";
  panel.innerHTML = `
    <div class="panel-header">
      <h3>데이터 안정화 상태</h3>
      <span class="status-pill ${report.issues.length ? "warn" : "good"}">${report.issues.length ? `${report.issues.length}개 점검 필요` : "정상"}</span>
    </div>
    <div class="signal-grid">
      <div class="signal"><strong>${state.schemaVersion || APP_SCHEMA_VERSION}</strong><span>스키마 버전</span></div>
      <div class="signal"><strong>${(state.importedSources || []).length}</strong><span>등록된 출처</span></div>
      <div class="signal"><strong>${report.backups}</strong><span>최근 백업</span></div>
      <div class="signal"><strong>${latest?.owner || "없음"}</strong><span>최근 반영</span></div>
      <div class="signal"><strong>${escapeHtml(report.transactionRange)}</strong><span>거래 기간</span></div>
      <div class="signal"><strong>${escapeHtml(report.snapshotRange)}</strong><span>시계열 기간</span></div>
      <div class="signal"><strong>${report.uncategorizedTransactions.toLocaleString("ko-KR")}건</strong><span>미분류 거래</span></div>
      <div class="signal"><strong>${report.hasCurrentSnapshot ? "완료" : "미적용"}</strong><span>${state.reviewMonth} 스냅샷</span></div>
    </div>
    <div class="summary-list">
      <div class="summary-item"><span>최근 반영 시각</span><strong>${latestImportLabel}</strong></div>
      <div class="summary-item"><span>최근 거래 월</span><strong>${escapeHtml(report.latestTransactionMonth)}</strong></div>
      <div class="summary-item"><span>최근 스냅샷 월</span><strong>${escapeHtml(report.latestSnapshotMonth)}</strong></div>
      <div class="summary-item"><span>소유자 커버리지</span><strong>${escapeHtml(report.ownerCoverage)}</strong></div>
    </div>
    <ul class="action-list">
      ${report.issues.length ? report.issues.map((issue) => `<li>${escapeHtml(issue)}</li>`).join("") : "<li>소유자, 출처, 숫자 필드, 중복 ID 점검을 통과했습니다.</li>"}
      ${latest ? `<li>최근 파일: ${escapeHtml(latest.sourceFile || latest.source || "")}</li>` : ""}
    </ul>
    <div class="panel-header">
      <h3>최근 반영 이력</h3>
      <span class="label">${report.recentImports.length ? `${report.recentImports.length}건` : "없음"}</span>
    </div>
    <ul class="action-list">
      ${report.recentImports.length
        ? report.recentImports.map((item) => `<li>${escapeHtml(item.importedAtLabel)} · ${escapeHtml(item.owner || DEFAULT_OWNER)} · ${escapeHtml(item.sourceFile || item.source || "-")}</li>`).join("")
        : "<li>반영 이력이 없습니다.</li>"}
    </ul>
    <div class="topbar-actions">
      <button id="downloadLatestBackup" type="button">최근 백업 다운로드</button>
      <button id="restoreLatestBackup" class="secondary-action" type="button">최근 백업 복원</button>
    </div>
  `;
}

function getDataIntegrityReport() {
  const issues = [];
  const seenIds = new Set();
  let duplicateIds = 0;
  let missingOwner = 0;
  let missingSource = 0;
  let invalidNumbers = 0;
  const transactionRows = state.transactions || [];
  const snapshotRows = state.monthlyHistory || [];
  const transactionMonths = uniqueValues(transactionRows.map((item) => item.month).filter(Boolean)).sort();
  const snapshotMonths = uniqueValues(snapshotRows.map((item) => item.month).filter(Boolean)).sort();
  const uncategorizedTransactions = transactionRows.filter((item) => ["", "미분류", "기타"].includes(String(item.category || "").trim())).length;
  const owners = uniqueValues([
    ...state.accounts.map((item) => item.owner),
    ...state.income.map((item) => item.owner),
    ...state.expenses.map((item) => item.owner),
    ...state.assets.map((item) => item.owner),
    ...state.liabilities.map((item) => item.owner),
    ...transactionRows.map((item) => item.owner)
  ].filter(Boolean));
  const hasCurrentSnapshot = snapshotRows.some((item) => item.month === state.reviewMonth);

  for (const listName of LIST_NAMES) {
    for (const item of state[listName] || []) {
      if (seenIds.has(item.id)) duplicateIds += 1;
      seenIds.add(item.id);
      if (["accounts", "income", "expenses", "assets", "liabilities", "monthlyHistory", "transactions", "goals"].includes(listName) && !item.owner) missingOwner += 1;
      if (!item.source) missingSource += 1;
      for (const key of tableSchemas[listName] || []) {
        if (numericFields.includes(key) && Number.isNaN(Number(item[key]))) invalidNumbers += 1;
      }
    }
  }

  if (duplicateIds) issues.push(`중복 ID ${duplicateIds}건이 있습니다.`);
  if (missingOwner) issues.push(`소유자 미지정 데이터 ${missingOwner}건이 있습니다.`);
  if (missingSource) issues.push(`출처 미기록 데이터 ${missingSource}건이 있습니다.`);
  if (invalidNumbers) issues.push(`숫자 변환이 필요한 값 ${invalidNumbers}건이 있습니다.`);
  if (!snapshotRows.length) issues.push("월별 시계열 데이터가 없습니다.");
  if (!hasCurrentSnapshot) issues.push(`${state.reviewMonth} 스냅샷이 저장되지 않았습니다.`);
  if (!transactionMonths.length) issues.push("거래 월 데이터가 없습니다.");
  if (transactionMonths.length && transactionMonths[transactionMonths.length - 1] !== state.reviewMonth) {
    issues.push(`최근 거래 월이 ${transactionMonths[transactionMonths.length - 1]}로 기준 월 ${state.reviewMonth}과 다릅니다.`);
  }
  if (uncategorizedTransactions) issues.push(`미분류 거래가 ${uncategorizedTransactions}건 있습니다.`);

  let backups = 0;
  try {
    backups = JSON.parse(localStorage.getItem(`${BACKUP_KEY_PREFIX}-index`) || "[]").length;
  } catch {
    backups = 0;
  }
  if (!backups) issues.push("복원 가능한 최근 백업이 없습니다.");

  const recentImports = (state.importHistory || []).slice(0, 5).map((item) => ({
    ...item,
    importedAtLabel: item.importedAt
      ? new Date(item.importedAt).toLocaleString("ko-KR", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      : "시간 없음"
  }));

  return {
    issues,
    backups,
    uncategorizedTransactions,
    hasCurrentSnapshot,
    latestTransactionMonth: transactionMonths[transactionMonths.length - 1] || "없음",
    latestSnapshotMonth: snapshotMonths[snapshotMonths.length - 1] || "없음",
    transactionRange: getMonthRange(transactionRows),
    snapshotRange: getMonthRange(snapshotRows),
    ownerCoverage: owners.length ? owners.join(", ") : "없음",
    recentImports
  };
}

function renderDashboardLegacy() {
  const data = getFilteredData();
  const calc = calculate(data);
  const health = getHealth(calc);
  const metrics = [
    ["순자산", formatWon(calc.netWorth), `자산 ${formatWon(calc.totalAssets)} / 부채 ${formatWon(calc.totalLiabilities)}`],
    ["실수입", formatWon(calc.realIncome), `공적지출 제외: ${formatWon(calc.publicExpense)}`],
    ["월 잔여금", formatWon(calc.monthlyGap), calc.monthlyGap >= 0 ? "배분 가능한 현금흐름" : "지출 구조 조정 필요"],
    ["예비자금", `${calc.emergencyMonths.toFixed(1)}개월`, `기준 지출 ${formatWon(calc.coreExpense)}`]
  ];
  document.querySelector("#metricGrid").innerHTML = metrics.map(([label, value, note]) => `
    <article class="metric-card">
      <div class="metric-label">${label}</div>
      <div class="metric-value">${value}</div>
      <div class="metric-note">${note}</div>
    </article>`).join("");

  const status = document.querySelector("#cashflowStatus");
  status.className = `status-pill status-${health.tone}`;
  status.textContent = `${health.label} ${health.score}점`;

  renderDashboardHero(calc, health);
  renderCashflowChart(calc);
  renderDonut("assetDonut", groupByAmount(data.assets, "type", "amount"), calc.totalAssets, neutralColors);
  renderDonut("expenseDonut", [
    ["공적지출", calc.publicExpense],
    ["고정지출", calc.fixedExpense],
    ["변동지출", calc.variableExpense],
    ["부채상환", calc.debtPayment],
    ["저축", calc.saving],
    ["연간지출 적립", calc.annualMonthly]
  ], calc.publicExpense + calc.totalOutflow, expenseColors);
  renderLine("trendLine", getTimelineRows(), [
    ["income", "수익", incomeColors[0]],
    ["expense", "지출", expenseColors[2]],
    ["saving", "저축", incomeColors[2]]
  ]);
  renderMix("accountRoleChart", groupByAmount(data.accounts, "role", "balance").sort((a, b) => b[1] - a[1]), sum(data.accounts, "balance"), ["violet", "cyan", "blue", "green", "gold"]);
  renderBuckets(calc);
  renderActions(calc);
}

function renderDashboardHeroLegacy(calc, health) {
  const title = document.querySelector("#dashboardHeroTitle");
  const copy = document.querySelector("#dashboardHeroCopy");
  const signals = document.querySelector("#dashboardSignals");
  if (!title || !copy || !signals) return;

  const gapText = calc.monthlyGap >= 0
    ? `잔여금 ${formatWon(calc.monthlyGap)}을 목적 통장에 배분할 수 있습니다.`
    : `현금흐름이 ${formatWon(Math.abs(calc.monthlyGap))} 부족합니다.`;
  const emergencyText = calc.emergencyMonths >= 3
    ? `예비자금은 ${calc.emergencyMonths.toFixed(1)}개월치로 안정권입니다.`
    : `예비자금은 ${calc.emergencyMonths.toFixed(1)}개월치라 보강이 필요합니다.`;

  title.textContent = `${health.label} 상태 · ${gapText}`;
  copy.textContent = `${emergencyText} 저축률은 ${formatPercent(calc.savingRate)}이며, 고정/변동지출 구조를 함께 확인하세요.`;

  const signalRows = [
    ["재무 점수", `${health.score}점`, health.tone],
    ["저축률", formatPercent(calc.savingRate), calc.savingRate >= 0.2 ? "good" : "warn"],
    ["예비자금", `${calc.emergencyMonths.toFixed(1)}개월`, calc.emergencyMonths >= 3 ? "good" : "warn"],
    ["월 잔여금", formatWon(calc.monthlyGap), calc.monthlyGap >= 0 ? "good" : "risk"]
  ];
  signals.innerHTML = signalRows.map(([label, value, tone]) => `
    <div class="signal-card ${tone}">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join("");
}

function renderCashflowChartLegacy(calc) {
  const items = [
    ["총수입", calc.grossIncome, "in"],
    ["공적지출", calc.publicExpense, "out"],
    ["실수입", calc.realIncome, "in"],
    ["생활/고정/부채", calc.coreExpense, "out"],
    ["저축", calc.saving, "save"],
    ["잔여금", calc.monthlyGap, "balance"]
  ];
  const max = Math.max(...items.map(([, value]) => Math.abs(value)), 1);
  document.querySelector("#cashflowChart").innerHTML = items.map(([label, value, type]) => {
    const height = Math.max((Math.abs(value) / max) * 170, 8);
    return `<div class="flow-item ${type}">
      <div class="flow-bar" style="height:${height}px"></div>
      <div class="flow-label">${label}</div>
      <div class="flow-value">${formatWon(value)}</div>
    </div>`;
  }).join("");
}

function renderDonut(targetId, rows, total, colors = chartColors) {
  const filtered = rows.filter(([, value]) => Number(value) > 0);
  const target = document.querySelector(`#${targetId}`);
  if (!filtered.length || total <= 0) {
    target.innerHTML = `<div class="empty-state">표시할 데이터가 없습니다.</div>`;
    return;
  }
  let start = 0;
  const gradient = filtered.map(([, value], index) => {
    const end = start + (Number(value) / total) * 100;
    const segment = `${colors[index % colors.length]} ${start}% ${end}%`;
    start = end;
    return segment;
  }).join(", ");
  target.innerHTML = `
    <div class="donut-layout">
      <div class="donut" style="background: conic-gradient(${gradient})"></div>
      <div class="legend-list">
        ${filtered.map(([label, value], index) => `
          <div class="legend-item">
            <i class="legend-swatch" style="background:${colors[index % colors.length]}"></i>
            <strong>${label}</strong>
            <span>${formatPercent(Number(value) / total)}</span>
          </div>`).join("")}
      </div>
    </div>`;
}

function renderMix(targetId, rows, total, colorNames) {
  const target = document.querySelector(`#${targetId}`);
  const filtered = rows.filter(([, value]) => Number(value) > 0);
  if (!filtered.length || total <= 0) {
    target.innerHTML = `<div class="empty-state">표시할 데이터가 없습니다.</div>`;
    return;
  }
  target.innerHTML = filtered.map(([label, value], index) => {
    const ratio = Number(value) / total;
    const color = varColor(colorNames[index % colorNames.length]);
    return `<div class="stack-row">
      <div class="row-meta"><strong>${label}</strong><span>${formatWon(value)} · ${formatPercent(ratio)}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.max(ratio * 100, 2)}%; background:${color}"></div></div>
    </div>`;
  }).join("");
}

function renderLine(targetId, rows, series) {
  const target = document.querySelector(`#${targetId}`);
  const sorted = rows.slice().sort((a, b) => a.month.localeCompare(b.month));
  if (sorted.length < 2) {
    target.innerHTML = `<div class="empty-state">2개월 이상의 기록이 필요합니다.</div>`;
    return;
  }
  const width = 760;
  const height = 250;
  const pad = { left: 54, right: 18, top: 20, bottom: 42 };
  const values = series.flatMap(([key]) => sorted.map((row) => Number(row[key]) || 0));
  const minValue = Math.min(0, ...values);
  const maxValue = Math.max(...values, 1);
  const x = (index) => pad.left + (index / Math.max(sorted.length - 1, 1)) * (width - pad.left - pad.right);
  const y = (value) => pad.top + ((maxValue - value) / Math.max(maxValue - minValue, 1)) * (height - pad.top - pad.bottom);
  const lines = series.map(([key, label, color]) => {
    const points = sorted.map((row, index) => `${x(index)},${y(Number(row[key]) || 0)}`).join(" ");
    return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`;
  }).join("");
  const dots = series.map(([key, , color]) => sorted.map((row, index) => `<circle cx="${x(index)}" cy="${y(Number(row[key]) || 0)}" r="3.5" fill="${color}" />`).join("")).join("");
  const labels = sorted.map((row, index) => `<text x="${x(index)}" y="${height - 14}" text-anchor="middle" font-size="12" fill="#65716d">${row.month.slice(2)}</text>`).join("");
  const yLabels = [minValue, (minValue + maxValue) / 2, maxValue].map((value) => `<text x="8" y="${y(value) + 4}" font-size="12" fill="#65716d">${formatShortWon(value)}</text>`).join("");
  target.innerHTML = `
    <svg class="line-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="월별 추이 선그래프">
      <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${height - pad.bottom}" stroke="#d9e0dd" />
      <line x1="${pad.left}" y1="${height - pad.bottom}" x2="${width - pad.right}" y2="${height - pad.bottom}" stroke="#d9e0dd" />
      ${yLabels}${lines}${dots}${labels}
    </svg>
    <div class="chart-legend">${series.map(([, label, color]) => `<span><i style="background:${color}"></i>${label}</span>`).join("")}</div>`;
}

function renderBucketsLegacy(calc) {
  const buckets = [
    ["급여통장", calc.grossIncome, "수입이 들어오고 공적지출과 고정지출을 분리하는 시작점"],
    ["생활비통장", calc.variableExpense + calc.debtPayment, "가족 생활비와 대출상환 등 매월 운영비"],
    ["연간지출통장", calc.annualMonthly, "비정기 지출을 매월 쪼개서 미리 적립"],
    ["투자통장", calc.saving, "노후자금, 교육자금, 미래자금 등 목적별 저축"]
  ];
  document.querySelector("#bucketFlow").innerHTML = buckets.map(([label, amount, note]) => `
    <div class="bucket"><strong>${label}</strong><div class="amount">${formatWon(amount)}</div><small>${note}</small></div>`).join("");
}

function renderActionsLegacy(calc) {
  const actions = [];
  if (calc.monthlyGap < 0) actions.push(`이번 달 현금흐름이 ${formatWon(Math.abs(calc.monthlyGap))} 부족합니다. 변동지출 또는 저축 배분을 조정하세요.`);
  else actions.push(`이번 달 예상 잔여금은 ${formatWon(calc.monthlyGap)}입니다. 예비자금 또는 투자통장으로 목적을 지정하세요.`);
  if (calc.emergencyMonths < 3) actions.push("예비자금이 3개월치 지출보다 적습니다. 비상금 보강을 우선하세요.");
  if (calc.savingRate < 0.2) actions.push("저축률이 20% 미만입니다. 자동저축 금액을 먼저 잠그는 방식이 좋습니다.");
  if (calc.annualMonthly > 0) actions.push(`연간지출통장에는 매월 ${formatWon(calc.annualMonthly)} 이상 적립하면 비정기 지출 충격을 줄일 수 있습니다.`);
  document.querySelector("#actionList").innerHTML = actions.map((item) => `<li>${item}</li>`).join("");
}

function renderDashboard() {
  const data = getFilteredData();
  const calc = calculate(data);
  const health = getHealth(calc);
  const facts = getDashboardFacts(data, calc);
  const metrics = [
    ["순자산", formatWon(facts.netWorth), `${facts.netWorthDeltaLabel} / 자산 ${formatWon(calc.totalAssets)}`],
    ["월 수입", formatWon(facts.income), `${facts.incomeDeltaLabel} / ${facts.referenceMonth || state.reviewMonth}`],
    ["월 지출", formatWon(facts.expense), `${facts.expenseDeltaLabel} / 수입 대비 ${formatPercent(facts.expenseRate)}`],
    ["저축률", formatPercent(facts.savingRate), `저축 ${formatWon(facts.saving)}`],
    ["월 잉여", formatWon(facts.gap), facts.gap >= 0 ? "목표 통장 배분 가능" : "지출 구조 점검 필요"],
    ["예비자금", `${calc.emergencyMonths.toFixed(1)}개월`, `기준 지출 ${formatWon(facts.expense || calc.coreExpense)}`]
  ];
  document.querySelector("#metricGrid").innerHTML = metrics.map(([label, value, note]) => `
    <article class="metric-card">
      <div class="metric-label">${label}</div>
      <div class="metric-value">${value}</div>
      <div class="metric-note">${note}</div>
    </article>`).join("");

  const status = document.querySelector("#cashflowStatus");
  status.className = `status-pill status-${health.tone}`;
  status.textContent = `${health.label} ${health.score}점`;

  renderDashboardHero(calc, health, facts);
  renderCashflowChart(calc, facts);
  renderDonut("assetDonut", groupByAmount(data.assets, "type", "amount"), calc.totalAssets, neutralColors);
  renderDonut("expenseDonut", groupByAmount(data.expenses, "type", "amount"), sum(data.expenses, "amount"), expenseColors);
  renderLine("trendLine", facts.rows, [
    ["income", "수입", incomeColors[0]],
    ["expense", "지출", expenseColors[2]],
    ["saving", "저축", incomeColors[2]]
  ]);
  renderMix("accountRoleChart", groupByAmount(data.accounts, "role", "balance").sort((a, b) => b[1] - a[1]), sum(data.accounts, "balance"), ["violet", "cyan", "blue", "green", "gold"]);
  renderBuckets(calc, facts);
  renderActions(calc, facts);
  renderDashboardExtras(data, calc, facts);
}

function getDashboardFacts(data, calc) {
  const rows = getTimelineRows(data).slice().sort((a, b) => a.month.localeCompare(b.month));
  const current = rows[rows.length - 1] || null;
  const previous = rows[rows.length - 2] || null;
  const income = current?.income || calc.grossIncome;
  const expense = current?.expense || sum(data.expenses, "amount");
  const saving = current?.saving || calc.saving;
  const netWorth = current?.netWorth || calc.netWorth;
  const gap = income - expense;
  const savingRate = income > 0 ? saving / income : 0;
  const expenseRate = income > 0 ? expense / income : 0;
  return {
    rows,
    referenceMonth: current?.month || state.reviewMonth,
    income,
    expense,
    saving,
    netWorth,
    gap,
    savingRate,
    expenseRate,
    incomeDelta: previous ? income - previous.income : 0,
    expenseDelta: previous ? expense - previous.expense : 0,
    savingDelta: previous ? saving - previous.saving : 0,
    netWorthDelta: previous ? netWorth - previous.netWorth : 0,
    incomeDeltaLabel: previous ? deltaLabel(income - previous.income) : "전월 비교 없음",
    expenseDeltaLabel: previous ? deltaLabel(expense - previous.expense) : "전월 비교 없음",
    netWorthDeltaLabel: previous ? deltaLabel(netWorth - previous.netWorth) : "전월 비교 없음"
  };
}

function deltaLabel(value) {
  if (!value) return "전월 동일";
  return `전월 대비 ${value > 0 ? "+" : "-"}${formatWon(Math.abs(value))}`;
}

function renderDashboardHero(calc, health, facts) {
  const title = document.querySelector("#dashboardHeroTitle");
  const copy = document.querySelector("#dashboardHeroCopy");
  const signals = document.querySelector("#dashboardSignals");
  if (!title || !copy || !signals) return;

  const gapText = facts.gap >= 0
    ? `월 잉여 ${formatWon(facts.gap)}을 목적 통장에 배분할 수 있습니다.`
    : `월 현금흐름이 ${formatWon(Math.abs(facts.gap))} 부족합니다.`;
  const emergencyText = calc.emergencyMonths >= 3
    ? `예비자금은 ${calc.emergencyMonths.toFixed(1)}개월치로 안정권입니다.`
    : `예비자금은 ${calc.emergencyMonths.toFixed(1)}개월치라 보강이 필요합니다.`;

  title.textContent = `${health.label} 상태 · ${gapText}`;
  copy.textContent = `${emergencyText} 현재 저축률은 ${formatPercent(facts.savingRate)}이고, 지출은 수입의 ${formatPercent(facts.expenseRate)} 수준입니다.`;

  const signalRows = [
    ["재무 점수", `${health.score}점`, health.tone],
    ["저축률", formatPercent(facts.savingRate), facts.savingRate >= 0.2 ? "good" : "warn"],
    ["예비자금", `${calc.emergencyMonths.toFixed(1)}개월`, calc.emergencyMonths >= 3 ? "good" : "warn"],
    ["월 잉여", formatWon(facts.gap), facts.gap >= 0 ? "good" : "risk"]
  ];
  signals.innerHTML = signalRows.map(([label, value, tone]) => `
    <div class="signal-card ${tone}">
      <span>${label}</span>
      <strong>${value}</strong>
    </div>
  `).join("");
}

function renderCashflowChart(calc, facts) {
  const items = [
    ["월 수입", facts.income, "in"],
    ["월 지출", facts.expense, "out"],
    ["저축", facts.saving, "save"],
    ["월 잉여", facts.gap, "balance"],
    ["총자산", calc.totalAssets, "asset"],
    ["총부채", calc.totalLiabilities, "debt"]
  ];
  const max = Math.max(...items.map(([, value]) => Math.abs(value)), 1);
  document.querySelector("#cashflowChart").innerHTML = items.map(([label, value, type]) => {
    const height = Math.max((Math.abs(value) / max) * 170, 8);
    return `<div class="flow-item ${type}">
      <div class="flow-bar" style="height:${height}px"></div>
      <div class="flow-label">${label}</div>
      <div class="flow-value">${formatWon(value)}</div>
    </div>`;
  }).join("");
}

function renderBuckets(calc, facts) {
  const buckets = [
    ["급여통장", facts.income, "월 수입이 들어오고 고정 흐름을 시작하는 기준점"],
    ["생활비통장", Math.max(facts.expense - facts.saving, 0), "생활비와 카드 사용액을 관찰하는 운영 통장"],
    ["연간지출통장", calc.annualMonthly, "비정기 지출을 매월 쪼개어 미리 적립"],
    ["투자/저축통장", facts.saving, "미래 자금과 목표별 저축을 쌓는 영역"]
  ];
  document.querySelector("#bucketFlow").innerHTML = buckets.map(([label, amount, note]) => `
    <div class="bucket"><strong>${label}</strong><div class="amount">${formatWon(amount)}</div><small>${note}</small></div>`).join("");
}

function renderActions(calc, facts) {
  const topExpense = groupByAmount(getFilteredData().expenses, "type", "amount").sort((a, b) => b[1] - a[1])[0];
  const actions = [];
  if (facts.gap < 0) actions.push(`이번 달 현금흐름이 ${formatWon(Math.abs(facts.gap))} 부족합니다. 지출 TOP 카테고리부터 조정하세요.`);
  else actions.push(`이번 달 예상 잉여금은 ${formatWon(facts.gap)}입니다. 예비자금, 연간지출, 투자 통장 중 목적을 정해 배분하세요.`);
  if (facts.expenseDelta > 0) actions.push(`지출이 전월보다 ${formatWon(facts.expenseDelta)} 늘었습니다. 증가 원인을 거래 화면에서 확인하세요.`);
  if (topExpense) actions.push(`가장 큰 지출 카테고리는 ${topExpense[0]}이며 월평균 ${formatWon(topExpense[1])}입니다.`);
  if (calc.emergencyMonths < 3) actions.push("예비자금이 3개월치보다 적습니다. 잉여금의 우선 배분처를 예비자금으로 두는 것이 좋습니다.");
  if (facts.savingRate < 0.2) actions.push("저축률이 20% 미만입니다. 자동저축 금액을 먼저 정하고 생활비를 역산하는 방식이 유리합니다.");
  document.querySelector("#actionList").innerHTML = actions.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function renderDashboardExtras(data, calc, facts) {
  const grid = document.querySelector("#dashboard .dashboard-grid");
  if (!grid) return;
  const panels = [
    ["ownerSnapshotPanel", "소유자별 재무 분포", renderOwnerSnapshot(data)],
    ["monthlyChangePanel", "전월 대비 변화", renderMonthlyChange(facts)],
    ["expenseRankPanel", "지출 카테고리 TOP", renderExpenseRank(data)],
    ["riskPanel", "주의 신호", renderRiskSignals(calc, facts)]
  ];
  for (const [id, title, body] of panels) {
    let panel = document.querySelector(`#${id}`);
    if (!panel) {
      panel = document.createElement("section");
      panel.id = id;
      panel.className = "panel dashboard-extra-panel";
      grid.appendChild(panel);
    }
    panel.innerHTML = `<div class="panel-header"><h3>${title}</h3></div>${body}`;
  }
}

function renderOwnerSnapshot(data) {
  const owners = uniqueValues([...data.income, ...data.expenses, ...data.assets, ...data.liabilities].map((item) => item.owner || DEFAULT_OWNER));
  return `<div class="owner-snapshot">${owners.map((owner) => {
    const income = sum(data.income.filter((item) => (item.owner || DEFAULT_OWNER) === owner), "amount");
    const expense = sum(data.expenses.filter((item) => (item.owner || DEFAULT_OWNER) === owner), "amount");
    const asset = sum(data.assets.filter((item) => (item.owner || DEFAULT_OWNER) === owner), "amount");
    const liability = sum(data.liabilities.filter((item) => (item.owner || DEFAULT_OWNER) === owner), "amount");
    return `<div class="owner-card"><strong>${escapeHtml(owner)}</strong><span>수입 ${formatShortWon(income)}</span><span>지출 ${formatShortWon(expense)}</span><span>순자산 ${formatShortWon(asset - liability)}</span></div>`;
  }).join("")}</div>`;
}

function renderMonthlyChange(facts) {
  const rows = [
    ["수입", facts.incomeDelta, incomeColors[0]],
    ["지출", facts.expenseDelta, expenseColors[2]],
    ["저축", facts.savingDelta, incomeColors[2]],
    ["순자산", facts.netWorthDelta, neutralColors[0]]
  ];
  const max = Math.max(...rows.map(([, value]) => Math.abs(value)), 1);
  return `<div class="change-list">${rows.map(([label, value, color]) => `
    <div class="change-row">
      <span>${label}</span>
      <div class="change-track"><b style="width:${Math.max(Math.abs(value) / max * 100, 2)}%; background:${color}"></b></div>
      <strong>${value >= 0 ? "+" : "-"}${formatWon(Math.abs(value))}</strong>
    </div>`).join("")}</div>`;
}

function renderExpenseRank(data) {
  const rows = groupByAmount(data.expenses, "type", "amount").sort((a, b) => b[1] - a[1]).slice(0, 6);
  const total = sum(data.expenses, "amount") || 1;
  return rows.length ? `<div class="rank-list">${rows.map(([label, value], index) => `
    <div class="rank-row"><i>${index + 1}</i><strong>${escapeHtml(label)}</strong><span>${formatWon(value)}</span><em>${formatPercent(value / total)}</em></div>`).join("")}</div>` : `<div class="empty-state">표시할 지출 데이터가 없습니다.</div>`;
}

function renderRiskSignals(calc, facts) {
  const signals = [
    [facts.gap < 0, "월 잉여가 마이너스입니다."],
    [facts.expenseRate > 0.8, "지출이 수입의 80%를 넘었습니다."],
    [facts.savingRate < 0.2, "저축률이 20% 미만입니다."],
    [calc.emergencyMonths < 3, "예비자금이 3개월치보다 부족합니다."],
    [calc.liabilityRate > 0.5, "자산 대비 부채 비율이 높습니다."]
  ].filter(([active]) => active).map(([, text]) => text);
  return `<ul class="risk-list">${(signals.length ? signals : ["현재 필터 기준으로 큰 주의 신호는 없습니다."]).map((text) => `<li>${escapeHtml(text)}</li>`).join("")}</ul>`;
}

function renderTables() {
  const data = getFilteredData();
  makeTable("accountsTable", data.accounts, [["owner", "소유", "select", ownerOptions], ["role", "역할", "select", roleOptions], ["name", "계좌명", "text"], ["balance", "잔액", "number"], ["note", "비고", "text"]]);
  makeTable("incomeTable", data.income, [["owner", "구분", "select", ownerOptions], ["name", "수입명", "text"], ["amount", "월 금액", "number"], ["note", "비고", "text"]]);
  const dynamicExpenseTypes = uniqueValues([...expenseTypes, ...state.expenses.map((item) => item.type)]);
  const dynamicAssetTypes = uniqueValues([...assetTypes, ...state.assets.map((item) => item.type)]);
  makeTable("expenseTable", data.expenses, [["owner", "소유", "select", uniqueValues([...ownerOptions, ...state.expenses.map((item) => item.owner)])], ["type", "유형", "select", dynamicExpenseTypes], ["name", "항목", "text"], ["amount", "월 금액", "number"], ["due", "결제일", "text"], ["account", "통장", "text"]]);
  makeTable("assetTable", data.assets, [["type", "유형", "select", dynamicAssetTypes], ["owner", "소유", "select", ownerOptions], ["name", "자산명", "text"], ["amount", "금액", "number"]]);
  makeTable("liabilityTable", data.liabilities, [["type", "유형", "select", liabilityTypes], ["owner", "소유", "select", ownerOptions], ["name", "부채명", "text"], ["amount", "잔액", "number"]]);
  makeTable("annualTable", data.annual, [["category", "분류", "text"], ["name", "항목", "text"], ["annualAmount", "연 지출", "number"], ["months", "나눌 개월", "number"], ["account", "적립 통장", "text"]]);
  makeTable("historyTable", data.monthlyHistory, [["month", "월", "month"], ["income", "수익", "number"], ["expense", "지출", "number"], ["saving", "저축", "number"], ["netWorth", "순자산", "number"]]);
  makeTable("budgetTable", state.budgets, [["category", "카테고리", "select", [...dynamicExpenseTypes, "연간지출 적립"]], ["budgetAmount", "월 예산", "number"], ["note", "비고", "text"]]);
  makeTable("goalsTable", data.goals || [], [["owner", "소유", "select", uniqueValues([...ownerOptions, ...(state.goals || []).map((item) => item.owner)])], ["name", "목표", "text"], ["type", "유형", "text"], ["targetAmount", "목표금액", "number"], ["currentAmount", "현재금액", "number"], ["deadline", "목표일", "date"], ["monthlyContribution", "월적립", "number"], ["note", "비고", "text"]]);
  makeTable("rulesTable", state.categoryRules, [["keyword", "키워드", "text"], ["type", "분류", "select", dynamicExpenseTypes], ["owner", "소유자", "select", ownerOptions], ["account", "통장", "select", roleOptions], ["note", "비고", "text"]]);
}

function getFilteredTransactions() {
  const data = getFilteredData();
  const search = transactionFilters.search.trim().toLowerCase();
  return (data.transactions || []).filter((item) => {
    const monthOk = transactionFilters.month === "all" || item.month === transactionFilters.month;
    const kindOk = transactionFilters.kind === "all" || item.kind === transactionFilters.kind;
    const categoryOk = transactionFilters.category === "all" || item.category === transactionFilters.category;
    const methodOk = transactionFilters.method === "all" || item.method === transactionFilters.method;
    const uncategorizedOk = !transactionFilters.uncategorized || ["", "미분류", "기타"].includes(item.category);
    const haystack = [item.description, item.category, item.subcategory, item.method, item.memo].join(" ").toLowerCase();
    const searchOk = !search || haystack.includes(search);
    return monthOk && kindOk && categoryOk && methodOk && uncategorizedOk && searchOk;
  }).sort((a, b) => `${b.date || ""} ${b.time || ""}`.localeCompare(`${a.date || ""} ${a.time || ""}`));
}

function renderTransactionAnalysis() {
  const section = document.querySelector("#transactions");
  if (!section) return;
  const rows = getFilteredTransactions();
  const allRows = getFilteredData().transactions || [];
  const months = uniqueValues(allRows.map((item) => item.month)).sort().reverse();
  const kinds = uniqueValues(allRows.map((item) => item.kind));
  const categories = uniqueValues(allRows.map((item) => item.category)).sort();
  const methods = uniqueValues(allRows.map((item) => item.method)).sort();
  const summary = getTransactionSummary(rows);

  section.innerHTML = `
    <div class="section-toolbar">
      <h3>거래 분석</h3>
      <button id="resetTransactionFilters" class="secondary-action" type="button">거래 필터 초기화</button>
    </div>
    <div class="transaction-filters">
      ${makeTransactionSelect("month", "월", months)}
      ${makeTransactionSelect("kind", "타입", kinds)}
      ${makeTransactionSelect("category", "카테고리", categories)}
      ${makeTransactionSelect("method", "결제수단", methods)}
      <label>검색<input id="transactionSearch" value="${escapeAttr(transactionFilters.search)}" placeholder="내용, 메모, 카드명" /></label>
      <label class="check-filter"><input id="transactionUncategorized" type="checkbox" ${transactionFilters.uncategorized ? "checked" : ""} /> 미분류만</label>
    </div>
    <div class="transaction-summary">
      <article><span>거래 건수</span><strong>${rows.length.toLocaleString("ko-KR")}건</strong></article>
      <article><span>수입 합계</span><strong>${formatWon(summary.income)}</strong></article>
      <article><span>지출 합계</span><strong>${formatWon(summary.expense)}</strong></article>
      <article><span>이체 합계</span><strong>${formatWon(summary.transfer)}</strong></article>
    </div>
    <div class="transaction-grid">
      <section class="panel">
        <div class="panel-header"><h3>카테고리별 지출</h3></div>
        <div id="transactionCategoryBars" class="stack-list">${renderTransactionCategoryBars(rows)}</div>
      </section>
      <section class="panel">
        <div class="panel-header"><h3>반복 지출 후보</h3></div>
        <div class="repeat-list">${renderRecurringTransactions(allRows)}</div>
      </section>
      <section class="panel">
        <div class="panel-header"><h3>전월 증가 카테고리</h3></div>
        <div class="increase-list">${renderCategoryIncreases(allRows)}</div>
      </section>
    </div>
    <div class="panel transaction-table-panel">
      <div class="panel-header"><h3>거래 원장</h3><span class="status-pill">${rows.length.toLocaleString("ko-KR")}건 표시</span></div>
      ${renderTransactionTable(rows.slice(0, 250))}
    </div>
  `;
}

function makeTransactionSelect(key, label, values) {
  return `<label>${label}<select data-transaction-filter="${key}"><option value="all">전체</option>${values.map((value) => `<option value="${escapeAttr(value)}" ${transactionFilters[key] === value ? "selected" : ""}>${escapeHtml(value)}</option>`).join("")}</select></label>`;
}

function getTransactionSummary(rows) {
  return rows.reduce((acc, row) => {
    const amount = Number(row.amount) || 0;
    if (row.kind === "수입") acc.income += Math.abs(amount);
    else if (row.kind === "지출") acc.expense += Math.abs(amount);
    else acc.transfer += amount;
    return acc;
  }, { income: 0, expense: 0, transfer: 0 });
}

function renderTransactionCategoryBars(rows) {
  const expenseRows = rows.filter((row) => row.kind === "지출");
  const grouped = groupByAmount(expenseRows.map((row) => ({ ...row, absAmount: Math.abs(Number(row.amount) || 0) })), "category", "absAmount")
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  const total = grouped.reduce((acc, [, value]) => acc + value, 0) || 1;
  return grouped.length ? grouped.map(([label, value], index) => `
    <div class="stack-row">
      <div class="row-meta"><strong>${escapeHtml(label)}</strong><span>${formatWon(value)} · ${formatPercent(value / total)}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.max(value / total * 100, 2)}%; background:${expenseColors[index % expenseColors.length]}"></div></div>
    </div>`).join("") : `<div class="empty-state">표시할 지출 거래가 없습니다.</div>`;
}

function renderRecurringTransactions(rows) {
  const map = new Map();
  for (const row of rows) {
    if (row.kind !== "지출") continue;
    const amountBucket = Math.round(Math.abs(Number(row.amount) || 0) / 1000) * 1000;
    const key = `${row.description}|${amountBucket}|${row.method}`;
    const current = map.get(key) || { ...row, count: 0, total: 0, months: new Set() };
    current.count += 1;
    current.total += Math.abs(Number(row.amount) || 0);
    current.months.add(row.month);
    map.set(key, current);
  }
  const recurring = [...map.values()]
    .filter((item) => item.count >= 3 || item.months.size >= 3)
    .sort((a, b) => b.total - a.total)
    .slice(0, 8);
  return recurring.length ? recurring.map((item) => `
    <div class="repeat-row"><strong>${escapeHtml(item.description || item.category)}</strong><span>${item.count}건 · ${item.months.size}개월 · ${formatWon(item.total)}</span><small>${escapeHtml(item.method || "")}</small></div>`).join("") : `<div class="empty-state">반복 지출 후보가 없습니다.</div>`;
}

function renderCategoryIncreases(rows) {
  const months = uniqueValues(rows.map((row) => row.month)).sort();
  const current = months[months.length - 1];
  const previous = months[months.length - 2];
  if (!current || !previous) return `<div class="empty-state">2개월 이상의 거래가 필요합니다.</div>`;
  const byMonth = (month) => groupByAmount(rows
    .filter((row) => row.kind === "지출" && row.month === month)
    .map((row) => ({ ...row, absAmount: Math.abs(Number(row.amount) || 0) })), "category", "absAmount");
  const prevMap = new Map(byMonth(previous));
  const increases = byMonth(current)
    .map(([category, value]) => [category, value, value - (prevMap.get(category) || 0)])
    .filter(([, , diff]) => diff > 0)
    .sort((a, b) => b[2] - a[2])
    .slice(0, 8);
  return increases.length ? increases.map(([category, value, diff]) => `
    <div class="increase-row"><strong>${escapeHtml(category)}</strong><span>${formatWon(value)}</span><em>+${formatWon(diff)}</em></div>`).join("") : `<div class="empty-state">전월 대비 증가한 카테고리가 없습니다.</div>`;
}

function renderTransactionTable(rows) {
  if (!rows.length) return `<div class="empty-state">조건에 맞는 거래가 없습니다.</div>`;
  return `<div class="table-wrap transaction-table"><table>
    <thead><tr><th>날짜</th><th>타입</th><th>카테고리</th><th>내용</th><th>금액</th><th>결제수단</th><th>메모</th></tr></thead>
    <tbody>${rows.map((row) => `<tr>
      <td>${escapeHtml(row.date || "")}</td>
      <td>${escapeHtml(row.kind || "")}</td>
      <td>${escapeHtml(row.category || "")}<small>${escapeHtml(row.subcategory || "")}</small></td>
      <td>${escapeHtml(row.description || "")}</td>
      <td class="${Number(row.amount) < 0 ? "cool-money" : "warm-money"}">${formatWon(Math.abs(Number(row.amount) || 0))}</td>
      <td>${escapeHtml(row.method || "")}</td>
      <td>${escapeHtml(row.memo || "")}</td>
    </tr>`).join("")}</tbody>
  </table></div>`;
}

function makeTable(targetId, rows, columns) {
  const target = document.querySelector(`#${targetId}`);
  if (!target) return;
  if (!rows.length) {
    target.innerHTML = document.querySelector("#emptyStateTemplate").innerHTML;
    return;
  }
  target.innerHTML = `<table><thead><tr>${columns.map(([, label]) => `<th>${label}</th>`).join("")}<th></th></tr></thead><tbody>
    ${rows.map((row) => `<tr>${columns.map((column) => makeCell(row, column)).join("")}
      <td class="actions"><button class="delete-row" data-delete="${row.id}" type="button" aria-label="삭제">×</button></td></tr>`).join("")}
  </tbody></table>`;
}

function makeCell(row, [key, , type, options]) {
  if (type === "select") {
    return `<td><select data-id="${row.id}" data-key="${key}">
      ${options.map((option) => `<option value="${escapeAttr(option)}" ${row[key] === option ? "selected" : ""}>${option}</option>`).join("")}
    </select></td>`;
  }
  return `<td><input data-id="${row.id}" data-key="${key}" type="${type}" value="${escapeAttr(row[key] ?? "")}" ${type === "number" ? 'min="0" step="1000"' : ""} /></td>`;
}

function renderTimeline() {
  renderLine("timelineLine", getTimelineRows(getFilteredData()), [
    ["income", "수익", incomeColors[0]],
    ["expense", "지출", expenseColors[2]],
    ["saving", "저축", incomeColors[2]],
    ["netWorth", "순자산", neutralColors[0]]
  ]);
}

function getActualByCategory(calc = calculate(getFilteredData())) {
  const data = getFilteredData();
  const month = state.reviewMonth;
  const txRows = (data.transactions || []).filter((row) => row.kind === "??" && row.month === month);
  if (txRows.length) {
    const actual = {};
    for (const row of txRows) {
      const category = row.category || "???";
      actual[category] = (actual[category] || 0) + Math.abs(Number(row.amount) || 0);
    }
    return actual;
  }
  return Object.fromEntries(groupByAmount(data.expenses, "type", "amount"));
}

function getBudgetRows() {
  const actual = getActualByCategory();
  const progress = getMonthProgress(state.reviewMonth);
  const configured = new Set(state.budgets.map((budget) => budget.category));
  const baseRows = state.budgets.map((budget) => {
    const spent = actual[budget.category] || 0;
    const limit = Number(budget.budgetAmount) || 0;
    const variance = limit - spent;
    const ratio = limit > 0 ? spent / limit : 0;
    const projected = progress > 0 ? spent / progress : spent;
    const projectedVariance = limit - projected;
    return { ...budget, spent, variance, ratio, projected, projectedVariance, projectedRatio: limit > 0 ? projected / limit : 0 };
  });
  const missingRows = Object.entries(actual)
    .filter(([category, spent]) => !configured.has(category) && spent > 0)
    .map(([category, spent]) => ({
      id: `unbudgeted-${category}`,
      category,
      budgetAmount: 0,
      note: "예산 미설정",
      spent,
      variance: -spent,
      ratio: 1,
      projected: progress > 0 ? spent / progress : spent,
      projectedVariance: -(progress > 0 ? spent / progress : spent),
      projectedRatio: 1
    }));
  return [...baseRows, ...missingRows].sort((a, b) => (b.spent || 0) - (a.spent || 0));
}

function getMonthProgress(month) {
  const [year, monthIndex] = String(month || state.reviewMonth).split("-").map(Number);
  if (!year || !monthIndex) return 1;
  const daysInMonth = new Date(year, monthIndex, 0).getDate();
  const now = new Date();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() + 1 === monthIndex;
  if (!isCurrentMonth) return 1;
  return Math.min(Math.max(now.getDate() / daysInMonth, 0.05), 1);
}

function getBudgetAlerts(rows = getBudgetRows()) {
  const alerts = [];
  for (const row of rows) {
    if ((Number(row.budgetAmount) || 0) <= 0) {
      if ((Number(row.spent) || 0) > 0) alerts.push({ tone: "warn", text: `${row.category}에 ${formatWon(row.spent)} 지출이 있지만 예산이 아직 없습니다.` });
      continue;
    }
    if (row.variance < 0) alerts.push({ tone: "risk", text: `${row.category} 예산을 ${formatWon(Math.abs(row.variance))} 초과했습니다.` });
    else if (row.projectedVariance < 0) alerts.push({ tone: "warn", text: `${row.category}는 월말 예상 기준 ${formatWon(Math.abs(row.projectedVariance))} 초과 가능성이 있습니다.` });
    else if (row.projectedRatio >= 0.85) alerts.push({ tone: "warn", text: `${row.category} 예산 소진률이 높습니다. 현재 추세 ${formatPercent(row.projectedRatio)}입니다.` });
  }
  if (!alerts.length) alerts.push({ tone: "good", text: "현재 예산 흐름은 안정적입니다." });
  return alerts.slice(0, 8);
}

function getGoalRows() {
  const data = getFilteredData();
  return (data.goals || []).map((goal) => {
    const target = Number(goal.targetAmount) || 0;
    const current = Number(goal.currentAmount) || 0;
    const monthly = Number(goal.monthlyContribution) || 0;
    const remaining = Math.max(target - current, 0);
    const progress = target > 0 ? current / target : 0;
    const monthsLeft = monthsUntil(goal.deadline);
    const requiredMonthly = monthsLeft > 0 ? remaining / monthsLeft : remaining;
    return { ...goal, target, current, monthly, remaining, progress, monthsLeft, requiredMonthly };
  });
}

function monthsUntil(deadline) {
  if (!deadline) return 0;
  const target = new Date(deadline);
  if (Number.isNaN(target.getTime())) return 0;
  const now = new Date();
  return Math.max((target.getFullYear() - now.getFullYear()) * 12 + target.getMonth() - now.getMonth() + 1, 0);
}

function renderBudgetLegacy() {
  const rows = getBudgetRows();
  const totalBudget = sum(rows, "budgetAmount");
  const totalActual = sum(rows, "spent");
  const remaining = totalBudget - totalActual;
  const target = document.querySelector("#budgetVariance");
  if (target) {
    target.innerHTML = rows.map((row, index) => {
      const width = Math.min(Math.max(row.ratio * 100, 2), 140);
      const color = row.variance >= 0 ? expenseColors[index % expenseColors.length] : incomeColors[2];
      return `<div class="stack-row">
        <div class="row-meta"><strong>${row.category}</strong><span>${formatWon(row.spent)} / ${formatWon(row.budgetAmount)}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${width}%; background:${color}"></div></div>
        <div class="metric-note">${row.variance >= 0 ? "남은 예산" : "초과"} ${formatWon(Math.abs(row.variance))}</div>
      </div>`;
    }).join("");
  }
  const status = document.querySelector("#budgetStatus");
  if (status) {
    status.innerHTML = [
      ["총 예산", formatWon(totalBudget)],
      ["실제 반영액", formatWon(totalActual)],
      [remaining >= 0 ? "남은 예산" : "예산 초과", formatWon(Math.abs(remaining))],
      ["예산 소진율", formatPercent(totalBudget > 0 ? totalActual / totalBudget : 0)]
    ].map(([label, value]) => `<div class="summary-item"><span>${label}</span><strong>${value}</strong></div>`).join("");
  }
}

function renderBudget() {
  const rows = getBudgetRows();
  const goalRows = getGoalRows();
  const alerts = getBudgetAlerts(rows);
  const totalBudget = sum(rows, "budgetAmount");
  const totalActual = sum(rows, "spent");
  const totalProjected = sum(rows, "projected");
  const remaining = totalBudget - totalActual;
  const target = document.querySelector("#budgetVariance");
  if (target) {
    target.innerHTML = rows.map((row, index) => {
      const width = Math.min(Math.max(row.ratio * 100, 2), 140);
      const projectedWidth = Math.min(Math.max(row.projectedRatio * 100, 2), 140);
      const color = row.variance >= 0 ? expenseColors[index % expenseColors.length] : incomeColors[2];
      return `<div class="stack-row budget-row">
        <div class="row-meta"><strong>${escapeHtml(row.category)}</strong><span>${formatWon(row.spent)} / ${formatWon(row.budgetAmount)}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${width}%; background:${color}"></div></div>
        <div class="bar-track projection"><div class="bar-fill" style="width:${projectedWidth}%; background:${row.projectedVariance >= 0 ? "var(--cyan)" : "var(--red)"}"></div></div>
        <div class="metric-note">현재 ${row.variance >= 0 ? "잔여" : "초과"} ${formatWon(Math.abs(row.variance))} · 월말 예상 ${formatWon(row.projected)}</div>
      </div>`;
    }).join("");
  }
  const status = document.querySelector("#budgetStatus");
  if (status) {
    status.innerHTML = [
      ["총 예산", formatWon(totalBudget)],
      ["현재 사용", formatWon(totalActual)],
      ["월말 예상", formatWon(totalProjected)],
      [remaining >= 0 ? "잔여 예산" : "예산 초과", formatWon(Math.abs(remaining))],
      ["예산 소진률", formatPercent(totalBudget > 0 ? totalActual / totalBudget : 0)]
    ].map(([label, value]) => `<div class="summary-item"><span>${label}</span><strong>${value}</strong></div>`).join("");
  }
  const alertTarget = document.querySelector("#budgetAlerts");
  if (alertTarget) {
    alertTarget.innerHTML = alerts.map((alert) => `<li class="${alert.tone}">${escapeHtml(alert.text)}</li>`).join("");
  }
  const goalTarget = document.querySelector("#goalProgress");
  if (goalTarget) {
    goalTarget.innerHTML = goalRows.length ? goalRows.map((goal) => `
      <div class="goal-card">
        <div class="row-meta"><strong>${escapeHtml(goal.name)}</strong><span>${formatPercent(goal.progress)}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.min(goal.progress * 100, 100)}%; background:${goal.progress >= 1 ? "var(--green)" : "var(--gold)"}"></div></div>
        <div class="goal-meta">
          <span>${formatWon(goal.current)} / ${formatWon(goal.target)}</span>
          <span>필요 월적립 ${formatWon(goal.requiredMonthly)}</span>
          <span>현재 계획 ${formatWon(goal.monthly)}</span>
        </div>
      </div>`).join("") : `<div class="empty-state">목표를 추가하면 진행률이 표시됩니다.</div>`;
  }
}

function renderClosing() {
  const calc = calculate(getFilteredData());
  const rulesCount = state.categoryRules.length;
  const budgetRows = getBudgetRows();
  const overBudget = budgetRows.filter((row) => row.variance < 0).length;
  const hasSnapshot = state.monthlyHistory.some((row) => row.month === state.reviewMonth);
  const steps = [
    ["거래내역 준비", "은행/카드/증권 파일을 모읍니다.", "ready"],
    ["분류 규칙 확인", `${rulesCount}개 규칙이 등록되어 있습니다.`, rulesCount ? "ready" : "warn"],
    ["예산 편차 확인", overBudget ? `${overBudget}개 카테고리가 예산을 초과했습니다.` : "예산 초과 카테고리가 없습니다.", overBudget ? "warn" : "ready"],
    ["월 스냅샷 저장", hasSnapshot ? "현재 월 기록이 저장되어 있습니다." : "아직 현재 월 기록이 없습니다.", hasSnapshot ? "ready" : "warn"],
    ["월간 리포트 확인", "리포트 탭에서 인쇄/저장할 수 있습니다.", "ready"]
  ];
  const stepsTarget = document.querySelector("#closingSteps");
  if (stepsTarget) {
    stepsTarget.innerHTML = steps.map(([title, body, tone], index) => `<div class="wizard-step ${tone}">
      <span>${index + 1}</span><div><strong>${title}</strong><p>${body}</p></div>
    </div>`).join("");
  }
  const summary = document.querySelector("#closingSummary");
  if (summary) {
    summary.innerHTML = [
      ["기준 월", state.reviewMonth],
      ["실수입", formatWon(calc.realIncome)],
      ["총 운영지출", formatWon(calc.coreExpense + calc.publicExpense)],
      ["저축", formatWon(calc.saving)],
      ["월 잔여금", formatWon(calc.monthlyGap)],
      ["순자산", formatWon(calc.netWorth)]
    ].map(([label, value]) => `<div class="summary-item"><span>${label}</span><strong>${value}</strong></div>`).join("");
  }
}

function renderMonthlyReport() {
  const calc = calculate(getFilteredData());
  const budgetRows = getBudgetRows();
  const topExpense = Object.entries(getActualByCategory(calc)).sort((a, b) => b[1] - a[1])[0] || ["-", 0];
  const overBudget = budgetRows.filter((row) => row.variance < 0);
  const report = document.querySelector("#reportContent");
  if (!report) return;
  report.innerHTML = `
    <div class="report-header">
      <div><p class="eyebrow">월간 재무 리포트</p><h2>${state.reviewMonth}</h2></div>
      <span class="status-pill status-${getHealth(calc).tone}">${getHealth(calc).label} ${getHealth(calc).score}점</span>
    </div>
    <div class="report-metrics">
      <div><span>실수입</span><strong>${formatWon(calc.realIncome)}</strong></div>
      <div><span>운영지출</span><strong>${formatWon(calc.publicExpense + calc.coreExpense)}</strong></div>
      <div><span>저축률</span><strong>${formatPercent(calc.savingRate)}</strong></div>
      <div><span>순자산</span><strong>${formatWon(calc.netWorth)}</strong></div>
    </div>
    <section><h3>핵심 해석</h3>
      <p>가장 큰 지출/저축 카테고리는 <strong>${topExpense[0]}</strong>이며, 금액은 <strong>${formatWon(topExpense[1])}</strong>입니다.</p>
      <p>${overBudget.length ? `${overBudget.map((row) => row.category).join(", ")} 항목이 예산을 초과했습니다.` : "예산을 초과한 카테고리가 없습니다."}</p>
      <p>예비자금은 현재 기준 지출 대비 <strong>${calc.emergencyMonths.toFixed(1)}개월</strong> 수준입니다.</p>
    </section>
    <section><h3>다음 달 액션</h3><ul>
      <li>${calc.monthlyGap >= 0 ? `잔여금 ${formatWon(calc.monthlyGap)}의 목적지를 지정하세요.` : `부족분 ${formatWon(Math.abs(calc.monthlyGap))}을 줄이기 위한 지출 조정이 필요합니다.`}</li>
      <li>분류 규칙을 최신 거래처 기준으로 보강하세요.</li>
      <li>월말 결산 탭에서 스냅샷 저장 여부를 확인하세요.</li>
    </ul></section>`;
}

function renderReview() {
  const calc = calculate(getFilteredData());
  const health = getHealth(calc);
  const badge = document.querySelector("#healthScore");
  badge.className = `score-badge status-${health.tone}`;
  badge.textContent = `${health.score}점`;
  const bars = [
    ["저축률", calc.savingRate, 0.3, "높을수록 좋음", varColor("green")],
    ["고정지출률", calc.fixedRate, 0.35, "35% 이하 권장", varColor("gold")],
    ["변동지출률", calc.variableRate, 0.35, "35% 이하 권장", varColor("blue")],
    ["부채상환률", calc.debtRate, 0.25, "25% 이하 권장", varColor("red")],
    ["총부채비율", calc.liabilityRate, 0.4, "자산 대비 40% 이하 권장", varColor("violet")]
  ];
  document.querySelector("#reviewBars").innerHTML = bars.map(([label, value, target, note, color]) => {
    const width = Math.min((value / Math.max(target, 0.01)) * 100, 140);
    return `<div class="bar-row"><div class="bar-meta"><strong>${label} ${formatPercent(value)}</strong><span>${note}</span></div>
      <div class="bar-track"><div class="bar-fill" style="width:${width}%; background:${color}"></div></div></div>`;
  }).join("");
  const checkpoints = [
    ["예비자금", calc.emergencyMonths >= 3 ? "3개월 이상 확보되어 있습니다." : `${(3 - calc.emergencyMonths).toFixed(1)}개월치가 더 필요합니다.`],
    ["월 현금흐름", calc.monthlyGap >= 0 ? `${formatWon(calc.monthlyGap)} 여유가 있습니다.` : `${formatWon(Math.abs(calc.monthlyGap))} 초과 지출 구조입니다.`],
    ["연간지출 적립", `매월 ${formatWon(calc.annualMonthly)}을 별도 통장에 쌓으면 계절성 지출을 평준화할 수 있습니다.`],
    ["순자산", `현재 순자산은 ${formatWon(calc.netWorth)}입니다.`]
  ];
  document.querySelector("#checkpoints").innerHTML = checkpoints.map(([title, body]) => `<div class="checkpoint"><strong>${title}</strong><br />${body}</div>`).join("");
}

function renderChat() {
  const target = document.querySelector("#chatMessages");
  if (!target) return;
  target.innerHTML = chatMessages.map((message) => {
    const label = message.role === "user" ? "나" : "운영 도우미";
    const time = new Date(message.at).toLocaleString("ko-KR", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
    return `<div class="chat-message ${message.role}">
      <span class="chat-meta">${label} · ${time}</span>${escapeHtml(message.text)}
    </div>`;
  }).join("");
  target.scrollTop = target.scrollHeight;
}

function addChatMessage(role, text) {
  chatMessages.push({ role, text, at: new Date().toISOString() });
  saveChatMessages();
  renderChat();
}

function makeLocalChatReply(text) {
  const calc = calculate(getFilteredData());
  const lower = text.toLowerCase();
  if (text.includes("?? ???") || text.includes("???") || lower.includes("codex")) {
    return buildCodexAnalysisPrompt();
  }
  if (text.includes("??") || text.includes("??")) {
    return buildMonthlyMemo();
  }
  if (text.includes("?? ?") || text.includes("??")) {
    return buildNextActions();
  }
  if (text.includes("??") || text.includes("???")) {
    return buildClassificationReview();
  }
  if (text.includes("요청 문구") || text.includes("Codex") || lower.includes("prompt")) {
    return `Codex에게 이렇게 요청하면 좋습니다.\n\n"첨부한 은행/카드 거래내역을 4통장 재무 점검 앱 업로드용 Excel로 정리해줘. 지출은 공적지출/고정지출/변동지출/저축/부채상환으로 분류하고, 소유자는 남편/아내/공동으로 추정해줘. 애매한 항목은 별도 목록으로 남기고, 최종 결과는 UPLOAD_TEMPLATE.xls와 같은 시트 구조로 만들어줘."`;
  }
  if (text.includes("분류")) {
    return "분류 기준은 이렇게 잡으면 운영이 편합니다.\n\n고정지출: 매월 거의 같은 금액으로 반복되는 비용\n변동지출: 식비, 쇼핑, 외식처럼 생활량에 따라 달라지는 비용\n연간지출: 자동차세, 명절, 여행, 보험 갱신처럼 특정 달에 몰리는 비용\n저축: 미래 목적을 위해 빠져나가는 금액\n부채상환: 대출 원리금 상환\n\n애매하면 먼저 변동지출로 두고, 3개월 이상 반복되면 고정지출로 옮기는 방식이 좋습니다.";
  }
  if (text.includes("다음 달") || text.includes("액션")) {
    return `현재 필터 기준 다음 액션입니다.\n\n- 월 잔여금: ${formatWon(calc.monthlyGap)}\n- 저축률: ${formatPercent(calc.savingRate)}\n- 예비자금: ${calc.emergencyMonths.toFixed(1)}개월\n\n월 잔여금이 플러스면 예비자금 또는 투자통장으로 목적을 지정하고, 마이너스면 변동지출과 저축 배분을 먼저 조정하세요.`;
  }
  if (text.includes("월말") || text.includes("파일") || text.includes("거래내역")) {
    return "월말 정리에는 아래 파일이 있으면 좋습니다.\n\n1. 은행 입출금 내역\n2. 카드 사용 내역\n3. 증권/투자 계좌 평가금액\n4. 대출 잔액 또는 상환 내역\n5. 별도 관리 중인 연간지출 목록\n\n파일을 Codex 대화창에 올리면 앱 업로드용 Excel 형식으로 정리할 수 있습니다.";
  }
  return "메모를 저장했습니다. 현재 채팅창은 로컬 운영 기록용이라 실제 파일 분석은 Codex 대화창에서 진행하면 됩니다. 필요하면 'Codex 요청문 만들기' 빠른 질문을 눌러 바로 쓸 문구를 만들 수 있어요.";
}


function getOpsContext() {
  const data = getFilteredData();
  const calc = calculate(data);
  const budgetRows = getBudgetRows();
  const actual = getActualByCategory(calc);
  const topExpenses = Object.entries(actual).sort((a, b) => b[1] - a[1]).slice(0, 7);
  const txRows = data.transactions || [];
  const uncategorized = txRows.filter((row) => ["", "???", "??"].includes(row.category || "")).slice(0, 20);
  const overBudget = budgetRows.filter((row) => row.variance < 0);
  const projectedOver = budgetRows.filter((row) => row.projectedVariance < 0);
  const goals = getGoalRows();
  const lowGoals = goals.filter((goal) => goal.progress < 0.7 || goal.requiredMonthly > goal.monthly);
  return { data, calc, budgetRows, topExpenses, txRows, uncategorized, overBudget, projectedOver, goals, lowGoals };
}

function buildCodexAnalysisPrompt() {
  const { calc, txRows, topExpenses, overBudget, projectedOver, goals } = getOpsContext();
  return [
    "?? ? ???? ???? ?? ? ???? ????.",
    "",
    "??:",
    "1. ??/??/??/??? ??? ????.",
    "2. ??? ? ????? ?? ? ?? ??? ???.",
    "3. ?? ?? ?? ?? ?? ?? ????? ????.",
    "4. ??/???/?? ???? ???? ?? ? ??? ??? ???.",
    "5. ?? ? ??? 5? ??? ????.",
    "",
    "?? ??:",
    `- ?? ?: ${state.reviewMonth}`,
    `- ?? ??: ${formatWon(calc.realIncome)}`,
    `- ?? ??: ${formatWon(calc.publicExpense + calc.coreExpense)}`,
    `- ??: ${formatWon(calc.saving)}`,
    `- ? ??: ${formatWon(calc.monthlyGap)}`,
    `- ???: ${formatWon(calc.netWorth)}`,
    `- ?? ??: ${txRows.length.toLocaleString("ko-KR")}?`,
    "",
    "?? ??:",
    ...topExpenses.map(([name, value], index) => `${index + 1}. ${name}: ${formatWon(value)}`),
    "",
    "?? ??:",
    ...(overBudget.length ? overBudget.map((row) => `- ${row.category}: ${formatWon(Math.abs(row.variance))} ??`) : ["- ?? ?? ??"]),
    "",
    "?? ?? ??:",
    ...(projectedOver.length ? projectedOver.map((row) => `- ${row.category}: ?? ${formatWon(row.projected)} / ?? ${formatWon(row.budgetAmount)}`) : ["- ?? ?? ?? ??"]),
    "",
    "??:",
    ...(goals.length ? goals.map((goal) => `- ${goal.name}: ${formatWon(goal.current)} / ${formatWon(goal.target)} (${formatPercent(goal.progress)})`) : ["- ??? ?? ??"])
  ].join("\n");
}

function buildMonthlyMemo() {
  const { calc, topExpenses, overBudget, projectedOver, lowGoals } = getOpsContext();
  return [
    `# ${state.reviewMonth} ?? ?? ??`,
    "",
    `- ??: ${formatWon(calc.realIncome)}`,
    `- ?? ??: ${formatWon(calc.publicExpense + calc.coreExpense)}`,
    `- ??: ${formatWon(calc.saving)} (${formatPercent(calc.savingRate)})`,
    `- ? ??: ${formatWon(calc.monthlyGap)}`,
    `- ???: ${formatWon(calc.netWorth)}`,
    "",
    "## ?? ??",
    ...(topExpenses.length ? topExpenses.map(([name, value]) => `- ${name}: ${formatWon(value)}`) : ["- ?? ??? ??"]),
    "",
    "## ?? ??",
    ...(overBudget.length ? overBudget.map((row) => `- ??: ${row.category} ${formatWon(Math.abs(row.variance))}`) : ["- ?? ?? ?? ??"]),
    ...(projectedOver.length ? projectedOver.map((row) => `- ?? ??: ${row.category} ?? ${formatWon(row.projected)}`) : []),
    "",
    "## ?? ??",
    ...(lowGoals.length ? lowGoals.map((goal) => `- ${goal.name}: ?? ??? ${formatWon(goal.requiredMonthly)}, ?? ?? ${formatWon(goal.monthly)}`) : ["- ?? ?? ???? ??"]),
    "",
    "## ?? ? ??",
    "- ???? ???? ???? ? ? ? ????",
    "- ?? ??? ????? ?? ????",
    "- ???? ??? ????/????/?? ? ???? ????"
  ].join("\n");
}

function buildNextActions() {
  const { calc, topExpenses, overBudget, projectedOver, lowGoals } = getOpsContext();
  const actions = [];
  if (calc.monthlyGap < 0) actions.push(`? ???? ??? ${formatWon(Math.abs(calc.monthlyGap))}? ??? ?? ?? ?? ?????? ??`);
  else actions.push(`? ??? ${formatWon(calc.monthlyGap)}? ???? ????/????/?? ? ??? ??`);
  if (topExpenses[0]) actions.push(`${topExpenses[0][0]} ?? ?? ??? ???? ??/????? ??`);
  if (overBudget.length) actions.push(`${overBudget.map((row) => row.category).join(", ")} ?? ?? ?? ??`);
  if (projectedOver.length) actions.push(`${projectedOver.map((row) => row.category).join(", ")} ?? ?? ?? ? ??`);
  if (lowGoals.length) actions.push(`${lowGoals[0].name} ??? ????? ${formatWon(lowGoals[0].requiredMonthly)} ???? ???`);
  actions.push("?? ??? ? ??/???/?? ??? ??? ???? ??");
  return ["?? ? ?? ??", "", ...actions.slice(0, 7).map((item, index) => `${index + 1}. ${item}`)].join("\n");
}

function buildClassificationReview() {
  const { uncategorized, topExpenses } = getOpsContext();
  return [
    "?? ?? ??",
    "",
    "?? ??? ??? ??:",
    ...(uncategorized.length ? uncategorized.map((row) => `- ${row.date} / ${row.description || "-"} / ${formatWon(Math.abs(Number(row.amount) || 0))} / ${row.method || "-"}`) : ["- ??? ?? ??"]),
    "",
    "?? ???? ???:",
    ...topExpenses.map(([name, value]) => `- ${name}: ${formatWon(value)}. ??/??/??/?? ? ?? ???`),
    "",
    "?? ??:",
    "- ?? ?? ?? ???? ????",
    "- ?? ??? ?? ???? ????",
    "- ?? ??? ??? ????",
    "- ?? ??? ??? ?? ?? ??",
    "- ???? ??? ?? ??? ?? ???? ??"
  ].join("\n");
}

function setOpsOutput(text, alsoChat = true) {
  const output = document.querySelector("#opsOutput");
  if (output) output.value = text;
  if (alsoChat) addChatMessage("assistant", text);
}

async function copyOpsOutput() {
  const output = document.querySelector("#opsOutput");
  if (!output?.value) {
    alert("??? ?? ??? ????.");
    return;
  }
  try {
    await navigator.clipboard.writeText(output.value);
    alert("?? ??? ????? ??????.");
  } catch {
    output.focus();
    output.select();
    document.execCommand("copy");
    alert("?? ??? ???? ??????.");
  }
}

function saveCurrentSnapshot() {
  const calc = calculate(getFilteredData());
  const snapshot = {
    id: crypto.randomUUID(),
    month: state.reviewMonth,
    income: calc.grossIncome,
    expense: calc.publicExpense + calc.coreExpense,
    saving: calc.saving,
    netWorth: calc.netWorth
  };
  const index = state.monthlyHistory.findIndex((row) => row.month === state.reviewMonth);
  if (index >= 0) state.monthlyHistory[index] = { ...state.monthlyHistory[index], ...snapshot, id: state.monthlyHistory[index].id };
  else state.monthlyHistory.push(snapshot);
  render();
}

function addRow(listName) {
  const templates = {
    accounts: { owner: "공동", role: "생활비통장", name: "새 통장", balance: 0, note: "" },
    income: { owner: "공동", name: "새 수입", amount: 0, note: "" },
    expenses: { type: "고정지출", name: "새 지출", amount: 0, due: "", account: "" },
    assets: { type: "예비자금", owner: "공동", name: "새 자산", amount: 0 },
    liabilities: { type: "주택대출", owner: "공동", name: "새 부채", amount: 0 },
    annual: { category: "기타", name: "새 연간지출", annualAmount: 0, months: 12, account: "연간지출통장" },
    monthlyHistory: { month: state.reviewMonth, income: 0, expense: 0, saving: 0, netWorth: 0 },
    transactions: { date: new Date().toISOString().slice(0, 10), time: "", owner: DEFAULT_OWNER, kind: "지출", category: "미분류", subcategory: "", description: "새 거래", amount: 0, currency: "KRW", method: "", memo: "", month: state.reviewMonth },
    budgets: { category: "변동지출", budgetAmount: 0, note: "" },
    categoryRules: { keyword: "새 키워드", type: "변동지출", owner: "공동", account: "생활비통장", note: "" }
  };
  if (listName === "goals" && !templates.goals) {
    templates.goals = { owner: DEFAULT_OWNER, name: "새 목표", type: "저축", targetAmount: 0, currentAmount: 0, deadline: `${new Date().getFullYear()}-12-31`, monthlyContribution: 0, note: "" };
  }
  state[listName].push({ id: crypto.randomUUID(), ...templates[listName] });
}

function getTimelineRows(data = getFilteredData()) {
  const calc = calculate(data);
  const current = {
    id: "current",
    month: state.reviewMonth,
    income: calc.grossIncome,
    expense: calc.publicExpense + calc.coreExpense,
    saving: calc.saving,
    netWorth: calc.netWorth
  };
  const rows = data.monthlyHistory.filter((row) => row.month !== state.reviewMonth).concat(current);
  return rows.sort((a, b) => a.month.localeCompare(b.month));
}

function getFilteredData() {
  const ownerMatch = (item) => filters.owner === "all" || item.owner === filters.owner;
  const accountMatch = (item) => filters.accountRole === "all" || item.role === filters.accountRole;
  const expenseMatch = (item) => {
    const ownerOk = ownerMatch(item);
    const typeOk = filters.expenseType === "all" || item.type === filters.expenseType;
    const accountOk = filters.accountRole === "all" || item.account === filters.accountRole;
    return ownerOk && typeOk && accountOk;
  };
  const assetMatch = (item) => {
    const ownerOk = ownerMatch(item);
    const typeOk = filters.assetType === "all" || item.type === filters.assetType;
    return ownerOk && typeOk;
  };

  return {
    ...state,
    accounts: state.accounts.filter((item) => ownerMatch(item) && accountMatch(item)),
    income: state.income.filter(ownerMatch),
    expenses: state.expenses.filter(expenseMatch),
    assets: state.assets.filter(assetMatch),
    liabilities: state.liabilities.filter(ownerMatch),
    annual: state.annual.filter((item) => filters.accountRole === "all" || item.account === filters.accountRole),
    monthlyHistory: filterHistoryByPeriod(aggregateMonthlyHistory(state.monthlyHistory.filter(ownerMatch))),
    transactions: (state.transactions || []).filter(ownerMatch),
    budgets: state.budgets,
    goals: (state.goals || []).filter(ownerMatch),
    categoryRules: state.categoryRules
  };
}

function filterHistoryByPeriod(rows) {
  const sorted = rows.slice().sort((a, b) => a.month.localeCompare(b.month));
  if (filters.period === "all") return sorted;
  const count = Number(filters.period) || sorted.length;
  return sorted.slice(-count);
}

function aggregateMonthlyHistory(rows = []) {
  const map = new Map();
  for (const row of rows) {
    if (!row.month) continue;
    const current = map.get(row.month) || { id: `month-${row.month}`, month: row.month, income: 0, expense: 0, saving: 0, netWorth: 0, owner: filters.owner === "all" ? "전체" : filters.owner };
    current.income += Number(row.income) || 0;
    current.expense += Number(row.expense) || 0;
    current.saving += Number(row.saving) || 0;
    current.netWorth += Number(row.netWorth) || 0;
    map.set(row.month, current);
  }
  return [...map.values()];
}

function syncSelectOptions(id, values, allLabel = "전체") {
  const select = document.querySelector(`#${id}`);
  if (!select) return;
  const current = select.value;
  select.innerHTML = [`<option value="all">${allLabel}</option>`]
    .concat(uniqueValues(values).map((value) => `<option value="${escapeAttr(value)}">${escapeHtml(value)}</option>`))
    .join("");
  select.value = [...select.options].some((option) => option.value === current) ? current : "all";
}

function renderSlicers() {
  syncSelectOptions("ownerFilter", [...ownerOptions, ...LIST_NAMES.flatMap((listName) => (state[listName] || []).map((item) => item.owner))]);
  syncSelectOptions("expenseFilter", [...expenseTypes, ...state.expenses.map((item) => item.type)]);
  syncSelectOptions("assetFilter", [...assetTypes, ...state.assets.map((item) => item.type)]);
  syncSelectOptions("roleFilter", [...roleOptions, ...state.accounts.map((item) => item.role), ...state.expenses.map((item) => item.account)]);

  for (const [key, value] of Object.entries(filters)) {
    const field = document.querySelector(`[data-filter="${key}"]`);
    if (field) field.value = value;
  }

  const labels = {
    owner: "소유자",
    expenseType: "지출",
    assetType: "자산",
    accountRole: "통장",
    period: "기간"
  };
  const values = Object.entries(filters)
    .filter(([, value]) => value !== "all")
    .map(([key, value]) => `${labels[key]}: ${key === "period" ? `최근 ${value}개월` : value}`);
  document.querySelector("#activeFilters").innerHTML = values.length
    ? values.map((value) => `<span class="filter-chip">${value}</span>`).join("")
    : `<span class="filter-chip">전체 데이터 보기</span>`;
}

function resetFilters() {
  filters = {
    owner: "all",
    expenseType: "all",
    assetType: "all",
    accountRole: "all",
    period: "all"
  };
  render();
}

function groupByAmount(items, labelKey, amountKey) {
  const map = new Map();
  for (const item of items) {
    const label = item[labelKey] || "미분류";
    map.set(label, (map.get(label) || 0) + (Number(item[amountKey]) || 0));
  }
  return [...map.entries()];
}

function getListNameFromElement(element) {
  const tableMap = { accountsTable: "accounts", incomeTable: "income", expenseTable: "expenses", assetTable: "assets", liabilityTable: "liabilities", annualTable: "annual", historyTable: "monthlyHistory", budgetTable: "budgets", goalsTable: "goals", rulesTable: "categoryRules" };
  return tableMap[element.closest(".table-wrap")?.id];
}

function escapeAttr(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function varColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
}

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

function downloadJson() {
  downloadFile(`4-account-finance-${state.reviewMonth || "backup"}.json`, JSON.stringify(state, null, 2), "application/json;charset=utf-8");
}

function toCsvValue(value) {
  const text = value == null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadCsv() {
  const lines = [["table", "id", "field1", "field2", "field3", "field4", "field5"].map(toCsvValue).join(",")];
  lines.push(["meta", "", "reviewMonth", state.reviewMonth, "", "", ""].map(toCsvValue).join(","));
  for (const listName of LIST_NAMES) {
    for (const item of state[listName]) {
      const fields = tableSchemas[listName].map((key) => item[key] ?? "");
      lines.push([listName, item.id || "", ...fields].map(toCsvValue).join(","));
    }
  }
  downloadFile(`4-account-finance-${state.reviewMonth || "backup"}.csv`, "\ufeff" + lines.join("\n"), "text/csv;charset=utf-8");
}

function excelHtmlEscape(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function downloadExcel() {
  const worksheets = [
    makeExcelSheetXml("기본정보", [["항목", "값"], ["기준 월", state.reviewMonth]]),
    ...LIST_NAMES.map((listName) => {
      const headers = ["id", ...tableSchemas[listName]];
      const rows = state[listName].map((item) => headers.map((key) => item[key] ?? ""));
      return makeExcelSheetXml(sheetLabels[listName], [headers.map((key) => fieldLabels[key] || key), ...rows], listName);
    })
  ].join("\n");

  const workbook = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:html="http://www.w3.org/TR/REC-html40">
  <Styles>
    <Style ss:ID="Header"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#24745A" ss:Pattern="Solid"/></Style>
    <Style ss:ID="Number"><NumberFormat ss:Format="0"/></Style>
  </Styles>
  ${worksheets}
</Workbook>`;
  downloadFile(`4-account-finance-${state.reviewMonth || "backup"}.xls`, "\ufeff" + workbook, "application/vnd.ms-excel;charset=utf-8");
}

function makeExcelSheetXml(name, rows, tableName = "") {
  const keys = ["id", ...(tableSchemas[tableName] || [])];
  return `<Worksheet ss:Name="${excelHtmlEscape(name)}" ss:DataTable="${excelHtmlEscape(tableName)}">
    <Table>
      ${rows.map((row, rowIndex) => `<Row>${row.map((cell, index) => {
        const fieldKey = rowIndex === 0 ? "" : keys[index];
        const isNumber = numericFields.includes(fieldKey);
        const type = isNumber ? "Number" : "String";
        const style = rowIndex === 0 ? ' ss:StyleID="Header"' : isNumber ? ' ss:StyleID="Number"' : "";
        return `<Cell${style}><Data ss:Type="${type}">${excelHtmlEscape(cell)}</Data></Cell>`;
      }).join("")}</Row>`).join("")}
    </Table>
  </Worksheet>`;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (char === '"' && quoted && next === '"') {
      cell += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i += 1;
      row.push(cell);
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell);
  if (row.some((value) => value !== "")) rows.push(row);
  return rows;
}

function importCsv(text, fileName = "upload.csv") {
  const nextState = parseCsvState(text, fileName);
  commitImportedState(nextState, { sourceFile: fileName, source: sourceFromFile(fileName), mode: "replace" });
}

function parseCsvState(text, fileName = "upload.csv") {
  const rows = parseCsv(text.replace(/^\ufeff/, ""));
  const nextState = { ...freshDemoData(), reviewMonth: state.reviewMonth };
  for (const listName of LIST_NAMES) nextState[listName] = [];
  for (const row of rows.slice(1)) {
    const [table, id, ...values] = row;
    if (table === "meta" && values[0] === "reviewMonth") {
      nextState.reviewMonth = values[1] || nextState.reviewMonth;
      continue;
    }
    if (!LIST_NAMES.includes(table)) continue;
    const item = { id: id || crypto.randomUUID() };
    tableSchemas[table].forEach((key, index) => {
      const raw = values[index] ?? "";
      item[key] = numericFields.includes(key) ? Number(raw) || 0 : raw;
    });
    nextState[table].push(item);
  }
  return nextState;
}

function importExcelHtml(text, fileName = "upload.xls") {
  const nextState = parseExcelHtmlState(text, fileName);
  commitImportedState(nextState, { sourceFile: fileName, source: sourceFromFile(fileName), mode: "replace" });
}

function parseExcelHtmlState(text, fileName = "upload.xls") {
  const cleanText = text.replace(/^\ufeff/, "");
  const doc = new DOMParser().parseFromString(cleanText, cleanText.includes("<Workbook") ? "application/xml" : "text/html");
  const nextState = { ...freshDemoData(), reviewMonth: state.reviewMonth };
  for (const listName of LIST_NAMES) nextState[listName] = [];

  if (cleanText.includes("<Workbook")) {
    importExcelXmlWorkbook(doc, nextState);
    return nextState;
  }

  const infoSheet = [...doc.querySelectorAll(".sheet")].find((sheet) => sheet.dataset.sheet === "기본정보");
  if (infoSheet) {
    const rows = readHtmlTable(infoSheet.querySelector("table"));
    const reviewMonthRow = rows.find((row) => row[0] === "기준 월");
    if (reviewMonthRow?.[1]) nextState.reviewMonth = reviewMonthRow[1];
  }

  for (const sheet of doc.querySelectorAll(".sheet[data-table]")) {
    const tableName = sheet.dataset.table || sheetToTable[sheet.dataset.sheet];
    if (!LIST_NAMES.includes(tableName)) continue;
    const rows = readHtmlTable(sheet.querySelector("table"));
    for (const row of rows.slice(1)) {
      const keys = ["id", ...tableSchemas[tableName]];
      const item = {};
      keys.forEach((key, index) => {
        const raw = row[index] ?? "";
        item[key] = numericFields.includes(key) ? Number(String(raw).replaceAll(",", "")) || 0 : raw;
      });
      if (!item.id) item.id = crypto.randomUUID();
      if (Object.values(item).some((value) => value !== "" && value !== 0)) nextState[tableName].push(item);
    }
  }

  return nextState;
}

function importExcelXmlWorkbook(doc, nextState) {
  const worksheets = [...doc.getElementsByTagName("Worksheet")];
  for (const worksheet of worksheets) {
    const sheetName = worksheet.getAttribute("ss:Name") || worksheet.getAttribute("Name");
    const tableName = worksheet.getAttribute("ss:DataTable") || worksheet.getAttribute("DataTable") || sheetToTable[sheetName];
    const rows = readXmlWorksheet(worksheet);

    if (sheetName === "기본정보") {
      const reviewMonthRow = rows.find((row) => row[0] === "기준 월");
      if (reviewMonthRow?.[1]) nextState.reviewMonth = reviewMonthRow[1];
      continue;
    }

    if (!LIST_NAMES.includes(tableName)) continue;
    const keys = ["id", ...tableSchemas[tableName]];
    for (const row of rows.slice(1)) {
      const item = {};
      keys.forEach((key, index) => {
        const raw = row[index] ?? "";
        item[key] = numericFields.includes(key) ? Number(String(raw).replaceAll(",", "")) || 0 : raw;
      });
      if (!item.id) item.id = crypto.randomUUID();
      if (Object.values(item).some((value) => value !== "" && value !== 0)) nextState[tableName].push(item);
    }
  }
}

function sourceFromFile(fileName) {
  return `upload-${String(fileName || "file").normalize("NFKD").replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "")}-${new Date().toISOString().slice(0, 10)}`;
}

function commitImportedState(nextState, meta = {}) {
  showImportPreview(prepareImportedState(nextState, meta));
}

function prepareImportedState(nextState, meta = {}) {
  const importMeta = normalizeImportMeta({
    owner: meta.owner || DEFAULT_OWNER,
    source: meta.source || sourceFromFile(meta.sourceFile),
    sourceFile: meta.sourceFile || "",
    reviewMonth: nextState.reviewMonth,
    importedAt: new Date().toISOString()
  });
  const normalized = normalizeState({
    ...nextState,
    importedSources: [...new Set([...(state.importedSources || []), importMeta.source])],
    importHistory: [{ ...importMeta, mode: meta.mode || "replace", summary: summarizeState(nextState) }, ...(state.importHistory || [])].slice(0, 20),
    lastImport: importMeta
  });
  tagImportedRows(normalized, importMeta);
  const ruleResult = applyCategoryRules(normalized, state.categoryRules || []);
  const preview = buildImportPreview(normalized, importMeta, ruleResult);
  return { normalized, importMeta, preview, ruleResult };
}

function applyPreparedImport(prepared) {
  if (!prepared) return;
  createBackup("upload-import");
  state = prepared.normalized;
  saveState();
  closeImportPreview();
  render();
}

function applyCategoryRules(targetState, rules = []) {
  const activeRules = rules.filter((rule) => rule.keyword);
  const changed = [];
  if (!activeRules.length) return { changed, rulesUsed: 0 };
  for (const row of targetState.transactions || []) {
    const haystack = [row.description, row.memo, row.method, row.category, row.subcategory].join(" ").toLowerCase();
    const rule = activeRules.find((item) => haystack.includes(String(item.keyword).toLowerCase()));
    if (!rule) continue;
    const before = { category: row.category, owner: row.owner, method: row.method };
    if (rule.type) row.category = rule.type;
    if (rule.owner) row.owner = rule.owner;
    if (rule.account) row.method = row.method || rule.account;
    row.ruleApplied = rule.keyword;
    changed.push({ id: row.id, description: row.description, before, after: { category: row.category, owner: row.owner, method: row.method }, rule: rule.keyword });
  }
  for (const row of targetState.expenses || []) {
    const haystack = [row.name, row.type, row.account, row.note].join(" ").toLowerCase();
    const rule = activeRules.find((item) => haystack.includes(String(item.keyword).toLowerCase()));
    if (!rule) continue;
    const before = { category: row.type, owner: row.owner, method: row.account };
    if (rule.type) row.type = rule.type;
    if (rule.owner) row.owner = rule.owner;
    if (rule.account) row.account = rule.account;
    row.ruleApplied = rule.keyword;
    changed.push({ id: row.id, description: row.name, before, after: { category: row.type, owner: row.owner, method: row.account }, rule: rule.keyword });
  }
  return { changed, rulesUsed: new Set(changed.map((item) => item.rule)).size };
}

function buildImportPreview(nextState, meta, ruleResult) {
  const existingBySource = Object.fromEntries(LIST_NAMES.map((listName) => [
    listName,
    (state[listName] || []).filter((item) => item.source === meta.source).length
  ]));
  const incoming = summarizeState(nextState);
  const warnings = [];
  const transactionRows = nextState.transactions || [];
  const cardPayments = transactionRows.filter((row) => row.kind === "이체" && String(row.category || "").includes("카드대금"));
  const uncategorized = transactionRows.filter((row) => ["", "미분류", "기타"].includes(row.category || ""));
  const refunds = transactionRows.filter((row) => row.kind === "지출" && Number(row.amount) > 0);
  if (cardPayments.length) warnings.push({ tone: "warn", text: `카드대금 이체 ${cardPayments.length}건은 중복 지출 가능성이 있어 거래 분석에서 별도 확인이 필요합니다.` });
  if (uncategorized.length) warnings.push({ tone: "warn", text: `미분류 거래 ${uncategorized.length}건이 있습니다. 분류 규칙을 보강하면 다음 업로드부터 자동 정리됩니다.` });
  if (refunds.length) warnings.push({ tone: "warn", text: `환불/취소로 보이는 양수 지출 ${refunds.length}건이 있습니다.` });
  if (Object.values(existingBySource).some(Boolean)) warnings.push({ tone: "risk", text: "같은 출처 데이터가 이미 있어 해당 출처 데이터는 교체됩니다." });
  if (!warnings.length) warnings.push({ tone: "good", text: "큰 주의 신호 없이 적용 가능합니다." });
  return {
    meta,
    incoming,
    existingBySource,
    warnings,
    ruleChanges: ruleResult.changed.slice(0, 12),
    ruleChangeCount: ruleResult.changed.length,
    monthRange: getMonthRange(transactionRows),
    topCategories: groupByAmount(transactionRows.filter((row) => row.kind === "지출").map((row) => ({ ...row, absAmount: Math.abs(Number(row.amount) || 0) })), "category", "absAmount").slice(0, 8)
  };
}

function getMonthRange(rows = []) {
  const months = uniqueValues(rows.map((row) => row.month)).sort();
  if (!months.length) return "-";
  return months.length === 1 ? months[0] : `${months[0]} ~ ${months[months.length - 1]}`;
}

function showImportPreview(prepared) {
  pendingImportPreview = prepared;
  const modal = document.querySelector("#importPreviewModal");
  const body = document.querySelector("#importPreviewBody");
  if (!modal || !body) return;
  const preview = prepared.preview;
  body.innerHTML = `
    <div class="preview-summary-grid">
      <article><span>파일</span><strong>${escapeHtml(preview.meta.sourceFile || "직접 입력")}</strong></article>
      <article><span>거래 기간</span><strong>${escapeHtml(preview.monthRange)}</strong></article>
      <article><span>거래</span><strong>${(preview.incoming.transactions || 0).toLocaleString("ko-KR")}건</strong></article>
      <article><span>규칙 적용</span><strong>${preview.ruleChangeCount.toLocaleString("ko-KR")}건</strong></article>
    </div>
    <section>
      <h3>반영 수량</h3>
      <div class="preview-summary-grid">
        ${LIST_NAMES.map((listName) => `<article><span>${listName}</span><strong>${preview.incoming[listName] || 0}건</strong><small>기존 같은 출처 ${preview.existingBySource[listName] || 0}건</small></article>`).join("")}
      </div>
    </section>
    <section>
      <h3>주의 신호</h3>
      <ul class="preview-list">${preview.warnings.map((item) => `<li class="${item.tone}">${escapeHtml(item.text)}</li>`).join("")}</ul>
    </section>
    <section>
      <h3>지출 상위 카테고리</h3>
      <ul class="preview-list">${preview.topCategories.length ? preview.topCategories.map(([label, value]) => `<li>${escapeHtml(label)} · ${formatWon(value)}</li>`).join("") : "<li>지출 거래가 없습니다.</li>"}</ul>
    </section>
    <section>
      <h3>분류 규칙 적용 예시</h3>
      <ul class="preview-list">${preview.ruleChanges.length ? preview.ruleChanges.map((item) => `<li>${escapeHtml(item.description || "-")} · ${escapeHtml(item.before.category || "-")} → ${escapeHtml(item.after.category || "-")} <small>(${escapeHtml(item.rule)})</small></li>`).join("") : "<li>적용된 분류 규칙이 없습니다.</li>"}</ul>
    </section>
  `;
  modal.classList.remove("hidden");
}

function closeImportPreview() {
  pendingImportPreview = null;
  document.querySelector("#importPreviewModal")?.classList.add("hidden");
}

function tagImportedRows(targetState, meta) {
  for (const listName of LIST_NAMES) {
    targetState[listName] = (targetState[listName] || []).map((item) => ({
      ...item,
      source: !item.source || item.source === MANUAL_SOURCE ? meta.source : item.source,
      sourceFile: item.sourceFile || meta.sourceFile,
      importedAt: item.importedAt || meta.importedAt,
      schemaVersion: APP_SCHEMA_VERSION
    }));
  }
}

function summarizeState(targetState) {
  return Object.fromEntries(LIST_NAMES.map((listName) => [listName, targetState[listName]?.length || 0]));
}

function readXmlWorksheet(worksheet) {
  return [...worksheet.getElementsByTagName("Row")].map((row) =>
    [...row.getElementsByTagName("Cell")].map((cell) => {
      const data = cell.getElementsByTagName("Data")[0];
      return data ? data.textContent.trim() : "";
    })
  );
}

function readHtmlTable(table) {
  if (!table) return [];
  return [...table.querySelectorAll("tr")].map((tr) =>
    [...tr.children].map((cell) => cell.textContent.trim())
  );
}

async function handleUpload(file) {
  const text = await file.text();
  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith(".csv")) {
    commitImportedState(parseCsvState(text, file.name), { sourceFile: file.name, source: sourceFromFile(file.name), mode: "replace" });
    return;
  }
  if (lowerName.endsWith(".xls") || lowerName.endsWith(".xml") || lowerName.endsWith(".html") || lowerName.endsWith(".htm")) {
    commitImportedState(parseExcelHtmlState(text, file.name), { sourceFile: file.name, source: sourceFromFile(file.name), mode: "replace" });
    return;
  }
  commitImportedState(JSON.parse(text), { sourceFile: file.name, source: sourceFromFile(file.name), mode: "replace" });
}

document.addEventListener("change", (event) => {
  const field = event.target.closest("[data-id][data-key]");
  if (!field) return;
  const listName = getListNameFromElement(field);
  const row = state[listName]?.find((item) => item.id === field.dataset.id);
  if (!row) return;
  row[field.dataset.key] = field.type === "number" ? Number(field.value) : field.value;
  render();
});

document.addEventListener("click", (event) => {
  const tab = event.target.closest(".nav-tab");
  if (tab) {
    document.querySelectorAll(".nav-tab, .view").forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    document.querySelector(`#${tab.dataset.view}`).classList.add("active");
    document.querySelector("#viewTitle").textContent = tab.textContent;
    return;
  }
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    addRow(addButton.dataset.add);
    render();
    return;
  }
  const deleteButton = event.target.closest("[data-delete]");
  if (deleteButton) {
    const listName = getListNameFromElement(deleteButton);
    state[listName] = state[listName].filter((item) => item.id !== deleteButton.dataset.delete);
    render();
    return;
  }
  if (event.target.closest("#downloadLatestBackup")) {
    const backup = localStorage.getItem(`${BACKUP_KEY_PREFIX}-latest`);
    if (!backup) {
      alert("저장된 백업이 아직 없습니다.");
      return;
    }
    downloadFile(`4-account-finance-backup-${new Date().toISOString().slice(0, 10)}.json`, backup, "application/json;charset=utf-8");
    return;
  }
  if (event.target.closest("#restoreLatestBackup")) {
    const backup = localStorage.getItem(`${BACKUP_KEY_PREFIX}-latest`);
    if (!backup) {
      alert("복원할 백업이 아직 없습니다.");
      return;
    }
    if (!window.confirm("최근 백업으로 복원할까요? 현재 데이터는 복원 전에 다시 백업됩니다.")) return;
    createBackup("before-restore");
    state = normalizeState(JSON.parse(backup));
    saveState();
    render();
  }
});

document.querySelector("#reviewMonth").addEventListener("change", (event) => {
  state.reviewMonth = event.target.value;
  render();
});
document.querySelector("#runClosingSnapshot").addEventListener("click", saveCurrentSnapshot);
document.querySelector("#printReport").addEventListener("click", () => window.print());
document.querySelectorAll("[data-filter]").forEach((field) => {
  field.addEventListener("change", (event) => {
    filters[event.target.dataset.filter] = event.target.value;
    render();
  });
});
document.addEventListener("change", (event) => {
  const field = event.target.closest("[data-transaction-filter]");
  if (!field) return;
  transactionFilters[field.dataset.transactionFilter] = field.value;
  renderTransactionAnalysis();
});
document.addEventListener("input", (event) => {
  if (event.target.id !== "transactionSearch") return;
  transactionFilters.search = event.target.value;
  renderTransactionAnalysis();
});
document.addEventListener("change", (event) => {
  if (event.target.id !== "transactionUncategorized") return;
  transactionFilters.uncategorized = event.target.checked;
  renderTransactionAnalysis();
});
document.addEventListener("click", (event) => {
  if (!event.target.closest("#resetTransactionFilters")) return;
  transactionFilters = { ...transactionFilterDefaults };
  renderTransactionAnalysis();
});
document.querySelector("#saveSnapshot").addEventListener("click", saveCurrentSnapshot);
document.querySelector("#resetFilters").addEventListener("click", resetFilters);
document.querySelector("#resetDemo").addEventListener("click", () => {
  state = freshDemoData();
  resetFilters();
  render();
});
document.querySelector("#downloadJson").addEventListener("click", downloadJson);
document.querySelector("#downloadExcel").addEventListener("click", downloadExcel);
document.querySelector("#downloadCsv").addEventListener("click", downloadCsv);
document.querySelector("#openReactApp")?.addEventListener("click", () => {
  location.href = "./react/index.html";
});
document.querySelector("#chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#chatInput");
  const text = input.value.trim();
  if (!text) return;
  addChatMessage("user", text);
  addChatMessage("assistant", makeLocalChatReply(text));
  input.value = "";
});
document.querySelector("#clearChat").addEventListener("click", () => {
  chatMessages = [];
  addChatMessage("assistant", "대화를 비웠습니다. 새 운영 메모를 남겨주세요.");
});
document.querySelector("#generateCodexPrompt")?.addEventListener("click", () => setOpsOutput(buildCodexAnalysisPrompt()));
document.querySelector("#generateMonthlyMemo")?.addEventListener("click", () => setOpsOutput(buildMonthlyMemo()));
document.querySelector("#generateNextActions")?.addEventListener("click", () => setOpsOutput(buildNextActions()));
document.querySelector("#generateClassificationReview")?.addEventListener("click", () => setOpsOutput(buildClassificationReview()));
document.querySelector("#copyOpsOutput")?.addEventListener("click", copyOpsOutput);
document.querySelector("#confirmImportPreview")?.addEventListener("click", () => applyPreparedImport(pendingImportPreview));
document.querySelector("#cancelImportPreview")?.addEventListener("click", closeImportPreview);
document.querySelector("#cancelImportPreviewBottom")?.addEventListener("click", closeImportPreview);
document.querySelector("#importPreviewModal")?.addEventListener("click", (event) => {
  if (event.target.id === "importPreviewModal") closeImportPreview();
});
document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    const text = button.dataset.prompt;
    document.querySelector("#chatInput").value = text;
    document.querySelector("#chatInput").focus();
  });
});
document.querySelector("#uploadData").addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) return;
  try {
    await handleUpload(file);
  } catch (error) {
    alert(`업로드에 실패했습니다: ${error.message}`);
  } finally {
    event.target.value = "";
  }
});

render();
