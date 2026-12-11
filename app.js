(function () {
  "use strict";

  const EXPENSE_CATEGORIES = [
    "Food",
    "Transport",
    "Shopping",
    "Education",
    "Entertainment",
    "Personal Care",
    "Bills",
    "Other"
  ];

  const state = {
    user: null,
    authMode: "login",
    activeView: "dashboard",
    activeRecordTab: "expense",
    wallets: [],
    transactions: [],
    walletStats: new Map(),
    dashboardMonth: getLocalDateString().slice(0, 7),
    analyticsRange: "month",
    analyticsCustomStart: "",
    analyticsCustomEnd: "",
    selectedWalletHistoryId: null,
    pendingDeleteTxId: null,
    seedCalledForSession: false,
    isLoadingData: false
  };

  // DOM References
  const els = {
    authView: document.getElementById("auth-view"),
    appView: document.getElementById("app-view"),
    configWarning: document.getElementById("config-warning"),
    authMessage: document.getElementById("auth-message"),
    tabLogin: document.getElementById("tab-login"),
    tabSignup: document.getElementById("tab-signup"),
    authForm: document.getElementById("auth-form"),
    authEmail: document.getElementById("auth-email"),
    authPassword: document.getElementById("auth-password"),
    authSubmitBtn: document.getElementById("auth-submit-btn"),
    userEmailDisplay: document.getElementById("user-email-display"),
    logoutBtn: document.getElementById("logout-btn"),
    globalStatus: document.getElementById("global-status"),

    navBtns: document.querySelectorAll(".nav-btn"),
    viewSections: {
      dashboard: document.getElementById("view-dashboard"),
      record: document.getElementById("view-record"),
      wallets: document.getElementById("view-wallets"),
      history: document.getElementById("view-history"),
      analytics: document.getElementById("view-analytics")
    },

    // Dashboard
    dashboardMonthSelect: document.getElementById("dashboard-month-select"),
    quickExpenseBtn: document.getElementById("quick-expense-btn"),
    quickIncomeBtn: document.getElementById("quick-income-btn"),
    quickTransferBtn: document.getElementById("quick-transfer-btn"),
    dashTotalBalance: document.getElementById("dash-total-balance"),
    dashCashBalance: document.getElementById("dash-cash-balance"),
    dashEsewaBalance: document.getElementById("dash-esewa-balance"),
    dashExtraWallets: document.getElementById("dash-extra-wallets"),
    dashMonthExpenses: document.getElementById("dash-month-expenses"),
    dashMonthIncome: document.getElementById("dash-month-income"),
    dashMonthNet: document.getElementById("dash-month-net"),
    dashPeriodLabels: document.querySelectorAll(".dash-period-label"),
    dashMonthlyChart: document.getElementById("dash-monthly-chart"),
    dashCategoryBreakdown: document.getElementById("dash-category-breakdown"),
    dashRecentTbody: document.getElementById("dash-recent-tbody"),
    viewAllHistoryBtn: document.getElementById("view-all-history-btn"),

    // Record
    subtabBtns: document.querySelectorAll(".subtab-btn"),
    recordFormAlert: document.getElementById("record-form-alert"),
    expenseForm: document.getElementById("expense-form"),
    expAmount: document.getElementById("exp-amount"),
    expDate: document.getElementById("exp-date"),
    expDescription: document.getElementById("exp-description"),
    expCategory: document.getElementById("exp-category"),
    expWallet: document.getElementById("exp-wallet"),
    expNotes: document.getElementById("exp-notes"),

    incomeForm: document.getElementById("income-form"),
    incAmount: document.getElementById("inc-amount"),
    incDate: document.getElementById("inc-date"),
    incDescription: document.getElementById("inc-description"),
    incWallet: document.getElementById("inc-wallet"),
    incNotes: document.getElementById("inc-notes"),

    transferForm: document.getElementById("transfer-form"),
    trfAmount: document.getElementById("trf-amount"),
    trfDate: document.getElementById("trf-date"),
    trfFromWallet: document.getElementById("trf-from-wallet"),
    trfToWallet: document.getElementById("trf-to-wallet"),
    trfDescription: document.getElementById("trf-description"),
    trfNotes: document.getElementById("trf-notes"),

    // Wallets
    addWalletForm: document.getElementById("add-wallet-form"),
    newWalletName: document.getElementById("new-wallet-name"),
    newWalletOpening: document.getElementById("new-wallet-opening"),
    walletsTbody: document.getElementById("wallets-tbody"),
    walletHistoryPanel: document.getElementById("wallet-history-panel"),
    walletHistoryTitle: document.getElementById("wallet-history-title"),
    walletHistoryTbody: document.getElementById("wallet-history-tbody"),
    closeWalletHistoryBtn: document.getElementById("close-wallet-history-btn"),

    // History
    histSearch: document.getElementById("hist-search"),
    histMonth: document.getElementById("hist-month"),
    histCategory: document.getElementById("hist-category"),
    histWallet: document.getElementById("hist-wallet"),
    histType: document.getElementById("hist-type"),
    histResetBtn: document.getElementById("hist-reset-btn"),
    histSummary: document.getElementById("hist-summary"),
    historyTbody: document.getElementById("history-tbody"),

    // Analytics
    analyticsPills: document.querySelectorAll(".pill-btn"),
    customRangeInputs: document.getElementById("custom-range-inputs"),
    analyticsStartDate: document.getElementById("analytics-start-date"),
    analyticsEndDate: document.getElementById("analytics-end-date"),
    analyticsApplyCustom: document.getElementById("analytics-apply-custom"),
    anaSpentMonth: document.getElementById("ana-spent-month"),
    anaSpentWeek: document.getElementById("ana-spent-week"),
    anaSpentToday: document.getElementById("ana-spent-today"),
    anaIncomeMonth: document.getElementById("ana-income-month"),
    anaAvgDaily: document.getElementById("ana-avg-daily"),
    anaRangeLabel: document.getElementById("ana-range-label"),
    anaRangeTotal: document.getElementById("ana-range-total"),
    anaDailyChart: document.getElementById("ana-daily-chart"),
    anaCategoryBreakdown: document.getElementById("ana-category-breakdown"),

    // Modals
    editTxModal: document.getElementById("edit-tx-modal"),
    closeEditTxModal: document.getElementById("close-edit-tx-modal"),
    cancelEditTxBtn: document.getElementById("cancel-edit-tx-btn"),
    editTxAlert: document.getElementById("edit-tx-alert"),
    editTxForm: document.getElementById("edit-tx-form"),
    editTxId: document.getElementById("edit-tx-id"),
    editTxType: document.getElementById("edit-tx-type"),
    editTxAmount: document.getElementById("edit-tx-amount"),
    editTxDate: document.getElementById("edit-tx-date"),
    editTxDescription: document.getElementById("edit-tx-description"),
    editTxCategoryGroup: document.getElementById("edit-tx-category-group"),
    editTxCategory: document.getElementById("edit-tx-category"),
    editTxSingleWalletGroup: document.getElementById("edit-tx-single-wallet-group"),
    editTxWallet: document.getElementById("edit-tx-wallet"),
    editTxTransferWalletsGroup: document.getElementById("edit-tx-transfer-wallets-group"),
    editTxFromWallet: document.getElementById("edit-tx-from-wallet"),
    editTxToWallet: document.getElementById("edit-tx-to-wallet"),
    editTxNotes: document.getElementById("edit-tx-notes"),

    deleteTxModal: document.getElementById("delete-tx-modal"),
    closeDeleteTxModal: document.getElementById("close-delete-tx-modal"),
    cancelDeleteTxBtn: document.getElementById("cancel-delete-tx-btn"),
    confirmDeleteTxBtn: document.getElementById("confirm-delete-tx-btn"),
    deleteTxSummary: document.getElementById("delete-tx-summary"),

    editWalletModal: document.getElementById("edit-wallet-modal"),
    closeEditWalletModal: document.getElementById("close-edit-wallet-modal"),
    cancelEditWalletBtn: document.getElementById("cancel-edit-wallet-btn"),
    editWalletAlert: document.getElementById("edit-wallet-alert"),
    editWalletForm: document.getElementById("edit-wallet-form"),
    editWalletId: document.getElementById("edit-wallet-id"),
    editWalletName: document.getElementById("edit-wallet-name"),
    editWalletOpening: document.getElementById("edit-wallet-opening")
  };

  // Utility Functions
  function getLocalDateString(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function normalizeDateStr(val) {
    if (!val) return "";
    return String(val).slice(0, 10);
  }

  function roundMoney(num) {
    return Math.round((Number(num) || 0) * 100) / 100;
  }

  function formatCurrency(amount) {
    const num = roundMoney(amount);
    const abs = Math.abs(num);
    const formatted = abs.toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    });
    return num < 0 ? `-Rs. ${formatted}` : `Rs. ${formatted}`;
  }

  function formatMonthLabel(ym) {
    if (!ym || ym.length < 7) return ym;
    const [y, m] = ym.split("-").map(Number);
    const date = new Date(y, m - 1, 1);
    return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  }

  function formatShortMonth(ym) {
    const [y, m] = ym.split("-").map(Number);
    const date = new Date(y, m - 1, 1);
    return date.toLocaleDateString("en-US", { month: "short" });
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showAlert(el, message, type = "error") {
    el.textContent = message;
    el.className = `alert alert-${type}`;
  }

  function hideAlert(el) {
    el.textContent = "";
    el.className = "alert hidden";
  }

  let statusTimer = null;
  function showGlobalStatus(message, type = "success") {
    showAlert(els.globalStatus, message, type);
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      hideAlert(els.globalStatus);
    }, 4500);
  }

  function getExpenseWalletId(tx) {
    return tx.wallet_id || tx.from_wallet_id || null;
  }

  function getIncomeWalletId(tx) {
    return tx.wallet_id || tx.to_wallet_id || null;
  }

  function getWalletName(walletId) {
    const stat = state.walletStats.get(walletId);
    return stat ? stat.wallet.name : "Unknown";
  }

  function getWalletBalance(walletId) {
    const stat = state.walletStats.get(walletId);
    return stat ? stat.balance : 0;
  }

  // Initialization
  function init() {
    populateStaticSelects();
    setDefaultFormDates();
    bindEvents();

    if (supabaseConfigError || !supabaseClient) {
      showAlert(
        els.configWarning,
        supabaseConfigError || "Supabase client is not initialized.",
        "warning"
      );
      els.authSubmitBtn.disabled = true;
      return;
    }

    checkInitialSession();

    supabaseClient.auth.onAuthStateChange(async (event, session) => {
      if (session && session.user) {
        const userChanged = !state.user || state.user.id !== session.user.id;
        state.user = session.user;
        showAppView();
        if (userChanged || event === "SIGNED_IN") {
          await ensureSeedAndLoadData();
        }
      } else {
        state.user = null;
        state.wallets = [];
        state.transactions = [];
        state.walletStats.clear();
        state.seedCalledForSession = false;
        showAuthView();
      }
    });
  }

  async function checkInitialSession() {
    try {
      const { data, error } = await supabaseClient.auth.getSession();
      if (error) {
        showAlert(els.authMessage, error.message, "error");
        showAuthView();
        return;
      }
      if (data && data.session && data.session.user) {
        state.user = data.session.user;
        showAppView();
        await ensureSeedAndLoadData();
      } else {
        showAuthView();
      }
    } catch (err) {
      showAlert(els.authMessage, err.message || "Unable to verify session.", "error");
      showAuthView();
    }
  }

  function showAuthView() {
    els.appView.classList.add("hidden");
    els.authView.classList.remove("hidden");
  }

  function showAppView() {
    els.authView.classList.add("hidden");
    els.appView.classList.remove("hidden");
    els.userEmailDisplay.textContent = state.user ? state.user.email : "";
    hideAlert(els.authMessage);
  }

  function populateStaticSelects() {
    const catOptions = EXPENSE_CATEGORIES.map(
      (cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`
    ).join("");
    els.expCategory.innerHTML = catOptions;
    els.editTxCategory.innerHTML = catOptions;
    els.histCategory.innerHTML =
      `<option value="all">All categories</option>` + catOptions;
  }

  function setDefaultFormDates() {
    const today = getLocalDateString();
    els.expDate.value = today;
    els.incDate.value = today;
    els.trfDate.value = today;
    els.analyticsStartDate.value = today.slice(0, 8) + "01";
    els.analyticsEndDate.value = today;
  }

  // Auth & Data Loading
  async function handleAuthSubmit(e) {
    e.preventDefault();
    if (!supabaseClient) return;

    hideAlert(els.authMessage);
    const email = els.authEmail.value.trim();
    const password = els.authPassword.value;

    if (!email || !password) {
      showAlert(els.authMessage, "Please enter both email and password.", "error");
      return;
    }

    els.authSubmitBtn.disabled = true;
    els.authSubmitBtn.textContent =
      state.authMode === "login" ? "Logging in..." : "Signing up...";

    try {
      if (state.authMode === "login") {
        const { error } = await supabaseClient.auth.signInWithPassword({
          email,
          password
        });
        if (error) throw error;
      } else {
        const { data, error } = await supabaseClient.auth.signUp({
          email,
          password
        });
        if (error) throw error;
        if (!data.session) {
          showAlert(
            els.authMessage,
            "Account created. Please check your email to confirm your account, then log in.",
            "success"
          );
        }
      }
    } catch (err) {
      showAlert(els.authMessage, err.message || "Authentication failed.", "error");
    } finally {
      els.authSubmitBtn.disabled = false;
      els.authSubmitBtn.textContent =
        state.authMode === "login" ? "Log In" : "Sign Up";
    }
  }

  async function handleLogout() {
    if (!supabaseClient) return;
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
      showGlobalStatus(`Logout failed: ${error.message}`, "error");
    }
  }

  async function ensureSeedAndLoadData() {
    if (!supabaseClient || state.isLoadingData) return;
    state.isLoadingData = true;
    try {
      if (!state.seedCalledForSession) {
        const { error: seedError } = await supabaseClient.rpc("seed_initial_data");
        state.seedCalledForSession = true;
        if (seedError) {
          showGlobalStatus(`Initial data import notice: ${seedError.message}`, "warning");
        }
      }
      await loadFinancialData();
    } finally {
      state.isLoadingData = false;
    }
  }

  async function loadFinancialData() {
    if (!supabaseClient || !state.user) return;

    const [walletsRes, txRes] = await Promise.all([
      supabaseClient
        .from("wallets")
        .select("*")
        .order("created_at", { ascending: true }),
      supabaseClient
        .from("transactions")
        .select("*")
        .order("transaction_date", { ascending: false })
        .order("created_at", { ascending: false })
    ]);

    if (walletsRes.error) {
      showGlobalStatus(`Failed to load wallets: ${walletsRes.error.message}`, "error");
      return;
    }
    if (txRes.error) {
      showGlobalStatus(`Failed to load transactions: ${txRes.error.message}`, "error");
      return;
    }

    state.wallets = walletsRes.data || [];
    state.transactions = (txRes.data || []).map((tx) => ({
      ...tx,
      date: normalizeDateStr(tx.transaction_date || tx.date),
      amount: roundMoney(tx.amount)
    }));

    recalculateWalletBalances();
    populateDynamicSelects();
    renderAll();
  }

  // Core Financial Calculation
  function recalculateWalletBalances() {
    const stats = new Map();

    for (const wallet of state.wallets) {
      const opening = roundMoney(wallet.opening_balance);
      stats.set(wallet.id, {
        wallet,
        opening,
        income: 0,
        expense: 0,
        transferIn: 0,
        transferOut: 0,
        balance: opening
      });
    }

    for (const tx of state.transactions) {
      const amt = roundMoney(tx.amount);
      if (tx.type === "income") {
        const wId = getIncomeWalletId(tx);
        if (stats.has(wId)) {
          stats.get(wId).income = roundMoney(stats.get(wId).income + amt);
        }
      } else if (tx.type === "expense") {
        const wId = getExpenseWalletId(tx);
        if (stats.has(wId)) {
          stats.get(wId).expense = roundMoney(stats.get(wId).expense + amt);
        }
      } else if (tx.type === "transfer") {
        if (tx.from_wallet_id && stats.has(tx.from_wallet_id)) {
          stats.get(tx.from_wallet_id).transferOut = roundMoney(
            stats.get(tx.from_wallet_id).transferOut + amt
          );
        }
        if (tx.to_wallet_id && stats.has(tx.to_wallet_id)) {
          stats.get(tx.to_wallet_id).transferIn = roundMoney(
            stats.get(tx.to_wallet_id).transferIn + amt
          );
        }
      }
    }

    for (const entry of stats.values()) {
      entry.balance = roundMoney(
        entry.opening +
          entry.income -
          entry.expense +
          entry.transferIn -
          entry.transferOut
      );
    }

    state.walletStats = stats;
  }

  function populateDynamicSelects() {
    const walletOptionsWithBalance = state.wallets
      .map((w) => {
        const bal = getWalletBalance(w.id);
        return `<option value="${escapeHtml(w.id)}">${escapeHtml(w.name)} (${escapeHtml(
          formatCurrency(bal)
        )})</option>`;
      })
      .join("");

    const walletOptionsPlain = state.wallets
      .map((w) => `<option value="${escapeHtml(w.id)}">${escapeHtml(w.name)}</option>`)
      .join("");

    const prevExpW = els.expWallet.value;
    const prevIncW = els.incWallet.value;
    const prevTrfFrom = els.trfFromWallet.value;
    const prevTrfTo = els.trfToWallet.value;
    const prevHistW = els.histWallet.value;

    els.expWallet.innerHTML = walletOptionsWithBalance;
    els.incWallet.innerHTML = walletOptionsWithBalance;
    els.trfFromWallet.innerHTML = walletOptionsWithBalance;
    els.trfToWallet.innerHTML = walletOptionsWithBalance;
    els.editTxWallet.innerHTML = walletOptionsPlain;
    els.editTxFromWallet.innerHTML = walletOptionsPlain;
    els.editTxToWallet.innerHTML = walletOptionsPlain;
    els.histWallet.innerHTML = `<option value="all">All wallets</option>` + walletOptionsPlain;

    if (prevExpW && state.walletStats.has(prevExpW)) els.expWallet.value = prevExpW;
    if (prevIncW && state.walletStats.has(prevIncW)) els.incWallet.value = prevIncW;
    if (prevTrfFrom && state.walletStats.has(prevTrfFrom)) {
      els.trfFromWallet.value = prevTrfFrom;
    }
    if (prevTrfTo && state.walletStats.has(prevTrfTo)) {
      els.trfToWallet.value = prevTrfTo;
    } else if (state.wallets.length > 1) {
      els.trfToWallet.value = state.wallets[1].id;
    }
    if (prevHistW && (prevHistW === "all" || state.walletStats.has(prevHistW))) {
      els.histWallet.value = prevHistW;
    }

    // Month dropdowns
    const currentMonth = getLocalDateString().slice(0, 7);
    const monthsSet = new Set([currentMonth]);
    for (const tx of state.transactions) {
      if (tx.date && tx.date.length >= 7) {
        monthsSet.add(tx.date.slice(0, 7));
      }
    }
    const sortedMonths = Array.from(monthsSet).sort((a, b) => b.localeCompare(a));

    if (!monthsSet.has(state.dashboardMonth)) {
      state.dashboardMonth = sortedMonths[0];
    }

    const monthOptions = sortedMonths
      .map((m) => `<option value="${m}">${escapeHtml(formatMonthLabel(m))}</option>`)
      .join("");

    els.dashboardMonthSelect.innerHTML = monthOptions;
    els.dashboardMonthSelect.value = state.dashboardMonth;

    const prevHistMonth = els.histMonth.value;
    els.histMonth.innerHTML = `<option value="all">All months</option>` + monthOptions;
    if (prevHistMonth && (prevHistMonth === "all" || monthsSet.has(prevHistMonth))) {
      els.histMonth.value = prevHistMonth;
    }
  }

  // Rendering
  function renderAll() {
    renderDashboard();
    renderWallets();
    renderHistory();
    renderAnalytics();
  }

  function renderDashboard() {
    let totalBalance = 0;
    let cashBalance = 0;
    let esewaBalance = 0;
    const extraWallets = [];

    for (const entry of state.walletStats.values()) {
      totalBalance = roundMoney(totalBalance + entry.balance);
      const nameLower = entry.wallet.name.trim().toLowerCase();
      if (nameLower === "cash") {
        cashBalance = roundMoney(cashBalance + entry.balance);
      } else if (nameLower === "esewa") {
        esewaBalance = roundMoney(esewaBalance + entry.balance);
      } else {
        extraWallets.push(entry);
      }
    }

    els.dashTotalBalance.textContent = formatCurrency(totalBalance);
    els.dashCashBalance.textContent = formatCurrency(cashBalance);
    els.dashEsewaBalance.textContent = formatCurrency(esewaBalance);

    if (extraWallets.length > 0) {
      els.dashExtraWallets.classList.remove("hidden");
      els.dashExtraWallets.innerHTML = extraWallets
        .map(
          (entry) =>
            `<div class="extra-wallet-chip"><strong>${escapeHtml(
              entry.wallet.name
            )}:</strong> ${escapeHtml(formatCurrency(entry.balance))}</div>`
        )
        .join("");
    } else {
      els.dashExtraWallets.classList.add("hidden");
      els.dashExtraWallets.innerHTML = "";
    }

    const selectedMonth = state.dashboardMonth;
    const periodLabel = formatMonthLabel(selectedMonth);
    els.dashPeriodLabels.forEach((el) => {
      el.textContent = periodLabel;
    });

    let monthExpenses = 0;
    let monthIncome = 0;
    const categoryTotals = new Map();

    for (const tx of state.transactions) {
      if (!tx.date || tx.date.slice(0, 7) !== selectedMonth) continue;
      if (tx.type === "expense") {
        monthExpenses = roundMoney(monthExpenses + tx.amount);
        const cat = tx.category || "Other";
        categoryTotals.set(cat, roundMoney((categoryTotals.get(cat) || 0) + tx.amount));
      } else if (tx.type === "income") {
        monthIncome = roundMoney(monthIncome + tx.amount);
      }
    }

    const net = roundMoney(monthIncome - monthExpenses);
    els.dashMonthExpenses.textContent = formatCurrency(monthExpenses);
    els.dashMonthIncome.textContent = formatCurrency(monthIncome);
    els.dashMonthNet.textContent = formatCurrency(net);
    els.dashMonthNet.className = `stat-value ${
      net > 0 ? "text-income" : net < 0 ? "text-expense" : ""
    }`;

    renderMonthlySpendingChart(selectedMonth);
    renderCategoryBreakdown(els.dashCategoryBreakdown, categoryTotals, monthExpenses);
    renderRecentTransactions();
  }

  function renderMonthlySpendingChart(anchorMonth) {
    const [year, month] = anchorMonth.split("-").map(Number);
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(year, month - 1 - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      months.push({ ym, label: formatShortMonth(ym), total: 0 });
    }

    const monthMap = new Map(months.map((m) => [m.ym, m]));
    for (const tx of state.transactions) {
      if (tx.type !== "expense" || !tx.date) continue;
      const ym = tx.date.slice(0, 7);
      if (monthMap.has(ym)) {
        monthMap.get(ym).total = roundMoney(monthMap.get(ym).total + tx.amount);
      }
    }

    renderBarChartSvg(els.dashMonthlyChart, months, "No expenses recorded in this 6-month window.");
  }

  function renderBarChartSvg(container, items, emptyMessage) {
    const maxVal = Math.max(...items.map((i) => i.total), 0);
    if (maxVal <= 0) {
      container.innerHTML = `<div class="empty-state">${escapeHtml(emptyMessage)}</div>`;
      return;
    }

    const width = 520;
    const height = 210;
    const padLeft = 10;
    const padRight = 10;
    const padTop = 24;
    const padBottom = 28;
    const plotW = width - padLeft - padRight;
    const plotH = height - padTop - padBottom;
    const step = plotW / items.length;
    const barW = Math.min(44, Math.max(8, step * 0.58));

    let gridSvg = "";
    for (let i = 0; i <= 3; i++) {
      const y = padTop + (plotH * i) / 3;
      gridSvg += `<line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#e5e7eb" stroke-width="1" />`;
    }

    const labelEvery = items.length > 14 ? Math.ceil(items.length / 8) : 1;

    const barsSvg = items
      .map((item, idx) => {
        const barH = (item.total / maxVal) * plotH;
        const x = padLeft + idx * step + (step - barW) / 2;
        const y = padTop + plotH - barH;
        const showLabel = idx % labelEvery === 0 || idx === items.length - 1;
        const showVal = item.total > 0 && items.length <= 12;

        return `
          <g>
            <title>${escapeHtml(item.label)}: ${escapeHtml(formatCurrency(item.total))}</title>
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(
              barH,
              item.total > 0 ? 2 : 0
            ).toFixed(1)}" rx="2" fill="#111827" />
            ${
              showVal
                ? `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(
                    1
                  )}" text-anchor="middle" font-size="10" fill="#4b5563">${escapeHtml(
                    item.total.toLocaleString("en-US", { maximumFractionDigits: 0 })
                  )}</text>`
                : ""
            }
            ${
              showLabel
                ? `<text x="${(x + barW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="10" fill="#6b7280">${escapeHtml(
                    item.label
                  )}</text>`
                : ""
            }
          </g>
        `;
      })
      .join("");

    container.innerHTML = `
      <svg class="svg-chart" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Spending bar chart">
        ${gridSvg}
        ${barsSvg}
      </svg>
    `;
  }

  function renderCategoryBreakdown(container, categoryTotals, totalExpenses) {
    if (totalExpenses <= 0 || categoryTotals.size === 0) {
      container.innerHTML = `<div class="empty-state">No expenses in this period.</div>`;
      return;
    }

    const sorted = Array.from(categoryTotals.entries()).sort((a, b) => b[1] - a[1]);
    container.innerHTML = sorted
      .map(([cat, amt]) => {
        const pct = totalExpenses > 0 ? (amt / totalExpenses) * 100 : 0;
        return `
          <div class="breakdown-item">
            <div class="breakdown-row">
              <span>${escapeHtml(cat)}</span>
              <span>${escapeHtml(formatCurrency(amt))} (${pct.toFixed(1)}%)</span>
            </div>
            <div class="breakdown-track">
              <div class="breakdown-fill" style="width: ${Math.min(100, pct).toFixed(1)}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function formatTxWalletLabel(tx) {
    if (tx.type === "transfer") {
      return `${getWalletName(tx.from_wallet_id)} -> ${getWalletName(tx.to_wallet_id)}`;
    }
    if (tx.type === "income") {
      return getWalletName(getIncomeWalletId(tx));
    }
    return getWalletName(getExpenseWalletId(tx));
  }

  function formatTxCategoryLabel(tx) {
    if (tx.type === "transfer") return "Transfer";
    if (tx.type === "income") return tx.category || "Income";
    return tx.category || "Other";
  }

  function formatTxAmountHtml(tx) {
    if (tx.type === "income") {
      return `<span class="amount-cell text-income">+${escapeHtml(
        formatCurrency(tx.amount)
      )}</span>`;
    }
    if (tx.type === "expense") {
      return `<span class="amount-cell text-expense">-${escapeHtml(
        formatCurrency(tx.amount)
      )}</span>`;
    }
    return `<span class="amount-cell">${escapeHtml(formatCurrency(tx.amount))}</span>`;
  }

  function renderRecentTransactions() {
    const recent = state.transactions.slice(0, 8);
    if (recent.length === 0) {
      els.dashRecentTbody.innerHTML = `<tr><td colspan="5" class="empty-state">No transactions recorded yet.</td></tr>`;
      return;
    }

    els.dashRecentTbody.innerHTML = recent
      .map(
        (tx) => `
      <tr>
        <td>${escapeHtml(tx.date)}</td>
        <td>
          ${escapeHtml(tx.description)}
          ${tx.notes ? `<span class="tx-notes">${escapeHtml(tx.notes)}</span>` : ""}
        </td>
        <td>${escapeHtml(formatTxCategoryLabel(tx))}</td>
        <td>${escapeHtml(formatTxWalletLabel(tx))}</td>
        <td class="text-right">${formatTxAmountHtml(tx)}</td>
      </tr>
    `
      )
      .join("");
  }

  function renderWallets() {
    if (state.wallets.length === 0) {
      els.walletsTbody.innerHTML = `<tr><td colspan="8" class="empty-state">No wallets found.</td></tr>`;
      return;
    }

    els.walletsTbody.innerHTML = state.wallets
      .map((wallet) => {
        const s = state.walletStats.get(wallet.id);
        return `
        <tr>
          <td><strong>${escapeHtml(wallet.name)}</strong></td>
          <td class="text-right">${escapeHtml(formatCurrency(s.opening))}</td>
          <td class="text-right text-income">${escapeHtml(formatCurrency(s.income))}</td>
          <td class="text-right text-expense">${escapeHtml(formatCurrency(s.expense))}</td>
          <td class="text-right">${escapeHtml(formatCurrency(s.transferIn))}</td>
          <td class="text-right">${escapeHtml(formatCurrency(s.transferOut))}</td>
          <td class="text-right"><strong>${escapeHtml(formatCurrency(s.balance))}</strong></td>
          <td class="text-right">
            <div class="action-group">
              <button type="button" class="btn-inline" data-action="wallet-history" data-id="${escapeHtml(
                wallet.id
              )}">History</button>
              <button type="button" class="btn-inline" data-action="edit-wallet" data-id="${escapeHtml(
                wallet.id
              )}">Edit</button>
            </div>
          </td>
        </tr>
      `;
      })
      .join("");

    if (state.selectedWalletHistoryId) {
      renderWalletHistory(state.selectedWalletHistoryId);
    }
  }

  function renderWalletHistory(walletId) {
    const stat = state.walletStats.get(walletId);
    if (!stat) {
      els.walletHistoryPanel.classList.add("hidden");
      state.selectedWalletHistoryId = null;
      return;
    }

    state.selectedWalletHistoryId = walletId;
    els.walletHistoryPanel.classList.remove("hidden");
    els.walletHistoryTitle.textContent = `${stat.wallet.name} — Transaction History (Balance: ${formatCurrency(
      stat.balance
    )})`;

    const matching = state.transactions.filter((tx) => {
      if (tx.type === "expense") return getExpenseWalletId(tx) === walletId;
      if (tx.type === "income") return getIncomeWalletId(tx) === walletId;
      if (tx.type === "transfer") {
        return tx.from_wallet_id === walletId || tx.to_wallet_id === walletId;
      }
      return false;
    });

    if (matching.length === 0) {
      els.walletHistoryTbody.innerHTML = `<tr><td colspan="5" class="empty-state">No transactions for this wallet.</td></tr>`;
      return;
    }

    els.walletHistoryTbody.innerHTML = matching
      .map((tx) => {
        let amtHtml = formatTxAmountHtml(tx);
        if (tx.type === "transfer") {
          const isIncoming = tx.to_wallet_id === walletId;
          amtHtml = isIncoming
            ? `<span class="amount-cell text-income">+${escapeHtml(
                formatCurrency(tx.amount)
              )}</span>`
            : `<span class="amount-cell text-expense">-${escapeHtml(
                formatCurrency(tx.amount)
              )}</span>`;
        }
        return `
        <tr>
          <td>${escapeHtml(tx.date)}</td>
          <td>${escapeHtml(tx.description)}</td>
          <td>${escapeHtml(formatTxCategoryLabel(tx))}</td>
          <td><span class="type-badge ${escapeHtml(tx.type)}">${escapeHtml(
          tx.type
        )}</span></td>
          <td class="text-right">${amtHtml}</td>
        </tr>
      `;
      })
      .join("");
  }

  function renderHistory() {
    const search = els.histSearch.value.trim().toLowerCase();
    const month = els.histMonth.value;
    const category = els.histCategory.value;
    const walletId = els.histWallet.value;
    const type = els.histType.value;

    const filtered = state.transactions.filter((tx) => {
      if (month !== "all" && (!tx.date || tx.date.slice(0, 7) !== month)) return false;
      if (type !== "all" && tx.type !== type) return false;
      if (category !== "all") {
        if (tx.type !== "expense" || tx.category !== category) return false;
      }
      if (walletId !== "all") {
        const matchWallet =
          (tx.type === "expense" && getExpenseWalletId(tx) === walletId) ||
          (tx.type === "income" && getIncomeWalletId(tx) === walletId) ||
          (tx.type === "transfer" &&
            (tx.from_wallet_id === walletId || tx.to_wallet_id === walletId));
        if (!matchWallet) return false;
      }
      if (search) {
        const haystack = `${tx.description || ""} ${tx.notes || ""} ${
          tx.category || ""
        }`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });

    let totalExp = 0;
    let totalInc = 0;
    for (const tx of filtered) {
      if (tx.type === "expense") totalExp = roundMoney(totalExp + tx.amount);
      if (tx.type === "income") totalInc = roundMoney(totalInc + tx.amount);
    }

    els.histSummary.innerHTML = `
      <span>Showing <strong>${filtered.length}</strong> transaction${
      filtered.length === 1 ? "" : "s"
    }</span>
      <span>Expenses: <strong class="text-expense">${escapeHtml(
        formatCurrency(totalExp)
      )}</strong></span>
      <span>Income: <strong class="text-income">${escapeHtml(
        formatCurrency(totalInc)
      )}</strong></span>
    `;

    if (filtered.length === 0) {
      els.historyTbody.innerHTML = `<tr><td colspan="7" class="empty-state">No transactions match the selected filters.</td></tr>`;
      return;
    }

    els.historyTbody.innerHTML = filtered
      .map(
        (tx) => `
      <tr>
        <td>${escapeHtml(tx.date)}</td>
        <td>
          ${escapeHtml(tx.description)}
          ${tx.notes ? `<span class="tx-notes">${escapeHtml(tx.notes)}</span>` : ""}
        </td>
        <td>${escapeHtml(formatTxCategoryLabel(tx))}</td>
        <td>${escapeHtml(formatTxWalletLabel(tx))}</td>
        <td><span class="type-badge ${escapeHtml(tx.type)}">${escapeHtml(tx.type)}</span></td>
        <td class="text-right">${formatTxAmountHtml(tx)}</td>
        <td class="text-right">
          <div class="action-group">
            <button type="button" class="btn-inline" data-action="edit-tx" data-id="${escapeHtml(
              tx.id
            )}">Edit</button>
            <button type="button" class="btn-inline btn-inline-danger" data-action="delete-tx" data-id="${escapeHtml(
              tx.id
            )}">Delete</button>
          </div>
        </td>
      </tr>
    `
      )
      .join("");
  }

  function getAnalyticsDateBounds() {
    const today = new Date();
    const todayStr = getLocalDateString(today);
    const currentMonthStr = todayStr.slice(0, 7);

    if (state.analyticsRange === "today") {
      return { start: todayStr, end: todayStr, label: "Today" };
    }

    if (state.analyticsRange === "week") {
      const dayOfWeek = today.getDay();
      const startOfWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() - dayOfWeek);
      return {
        start: getLocalDateString(startOfWeek),
        end: todayStr,
        label: "This Week"
      };
    }

    if (state.analyticsRange === "month") {
      const start = `${currentMonthStr}-01`;
      const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return { start, end: getLocalDateString(lastDay), label: "This Month" };
    }

    if (state.analyticsRange === "last_month") {
      const firstLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      return {
        start: getLocalDateString(firstLastMonth),
        end: getLocalDateString(lastLastMonth),
        label: "Last Month"
      };
    }

    if (state.analyticsRange === "custom") {
      const start = state.analyticsCustomStart || els.analyticsStartDate.value || todayStr;
      const end = state.analyticsCustomEnd || els.analyticsEndDate.value || todayStr;
      return { start, end, label: `${start} to ${end}` };
    }

    // All time
    const dates = state.transactions.map((t) => t.date).filter(Boolean).sort();
    const start = dates.length > 0 ? dates[0] : todayStr;
    const end = dates.length > 0 ? dates[dates.length - 1] : todayStr;
    return { start, end, label: "All Time" };
  }

  function countDaysInclusive(startStr, endStr) {
    if (!startStr || !endStr || endStr < startStr) return 1;
    const [sy, sm, sd] = startStr.split("-").map(Number);
    const [ey, em, ed] = endStr.split("-").map(Number);
    const startMs = Date.UTC(sy, sm - 1, sd);
    const endMs = Date.UTC(ey, em - 1, ed);
    return Math.max(1, Math.floor((endMs - startMs) / 86400000) + 1);
  }

  function renderAnalytics() {
    const today = new Date();
    const todayStr = getLocalDateString(today);
    const currentMonth = todayStr.slice(0, 7);
    const startOfWeek = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - today.getDay()
    );
    const weekStartStr = getLocalDateString(startOfWeek);

    let spentMonth = 0;
    let spentWeek = 0;
    let spentToday = 0;
    let incomeMonth = 0;

    for (const tx of state.transactions) {
      if (!tx.date) continue;
      if (tx.type === "expense") {
        if (tx.date.slice(0, 7) === currentMonth) spentMonth = roundMoney(spentMonth + tx.amount);
        if (tx.date >= weekStartStr && tx.date <= todayStr) spentWeek = roundMoney(spentWeek + tx.amount);
        if (tx.date === todayStr) spentToday = roundMoney(spentToday + tx.amount);
      } else if (tx.type === "income") {
        if (tx.date.slice(0, 7) === currentMonth) incomeMonth = roundMoney(incomeMonth + tx.amount);
      }
    }

    const bounds = getAnalyticsDateBounds();
    const rangeExpenses = state.transactions.filter(
      (tx) => tx.type === "expense" && tx.date >= bounds.start && tx.date <= bounds.end
    );

    let rangeTotal = 0;
    const catTotals = new Map();
    const dailyMap = new Map();

    for (const tx of rangeExpenses) {
      rangeTotal = roundMoney(rangeTotal + tx.amount);
      const cat = tx.category || "Other";
      catTotals.set(cat, roundMoney((catTotals.get(cat) || 0) + tx.amount));
      dailyMap.set(tx.date, roundMoney((dailyMap.get(tx.date) || 0) + tx.amount));
    }

    const numDays = countDaysInclusive(bounds.start, bounds.end);
    const avgDaily = roundMoney(rangeTotal / numDays);

    els.anaSpentMonth.textContent = formatCurrency(spentMonth);
    els.anaSpentWeek.textContent = formatCurrency(spentWeek);
    els.anaSpentToday.textContent = formatCurrency(spentToday);
    els.anaIncomeMonth.textContent = formatCurrency(incomeMonth);
    els.anaAvgDaily.textContent = formatCurrency(avgDaily);
    els.anaRangeLabel.textContent = bounds.label;
    els.anaRangeTotal.textContent = formatCurrency(rangeTotal);

    // Build daily chart points
    let dailyItems = [];
    if (numDays <= 35) {
      const [sy, sm, sd] = bounds.start.split("-").map(Number);
      for (let i = 0; i < numDays; i++) {
        const d = new Date(sy, sm - 1, sd + i);
        const ds = getLocalDateString(d);
        dailyItems.push({
          label: `${String(d.getMonth() + 1)}/${String(d.getDate())}`,
          total: dailyMap.get(ds) || 0
        });
      }
    } else {
      dailyItems = Array.from(dailyMap.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([ds, total]) => ({
          label: ds.slice(5),
          total
        }));
    }

    renderBarChartSvg(
      els.anaDailyChart,
      dailyItems,
      "No expenditure recorded in the selected date range."
    );
    renderCategoryBreakdown(els.anaCategoryBreakdown, catTotals, rangeTotal);
  }

  // Navigation
  function switchView(viewName) {
    state.activeView = viewName;
    els.navBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    Object.entries(els.viewSections).forEach(([key, section]) => {
      section.classList.toggle("hidden", key !== viewName);
    });
  }

  function switchRecordTab(tabName) {
    state.activeRecordTab = tabName;
    hideAlert(els.recordFormAlert);
    els.subtabBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.recordTab === tabName);
    });
    els.expenseForm.classList.toggle("hidden", tabName !== "expense");
    els.incomeForm.classList.toggle("hidden", tabName !== "income");
    els.transferForm.classList.toggle("hidden", tabName !== "transfer");
  }

  // CRUD Operations
  async function handleAddExpense(e) {
    e.preventDefault();
    hideAlert(els.recordFormAlert);

    const amount = roundMoney(els.expAmount.value);
    const date = els.expDate.value;
    const description = els.expDescription.value.trim();
    const category = els.expCategory.value;
    const walletId = els.expWallet.value;
    const notes = els.expNotes.value.trim() || null;

    if (!(amount > 0)) {
      showAlert(els.recordFormAlert, "Amount must be greater than zero.", "error");
      return;
    }
    if (!walletId) {
      showAlert(els.recordFormAlert, "Please select a payment wallet.", "error");
      return;
    }

    const available = getWalletBalance(walletId);
    if (amount - available > 0.001) {
      showAlert(
        els.recordFormAlert,
        `Insufficient balance in ${getWalletName(walletId)}. Available: ${formatCurrency(
          available
        )}.`,
        "error"
      );
      return;
    }

    const submitBtn = els.expenseForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    try {
      const { error } = await supabaseClient.from("transactions").insert([
        {
          user_id: state.user.id,
          type: "expense",
          amount,
          description,
          category,
          wallet_id: walletId,
          transaction_date: date,
          notes
        }
      ]);
      if (error) throw error;

      els.expAmount.value = "";
      els.expDescription.value = "";
      els.expNotes.value = "";
      await loadFinancialData();
      showAlert(els.recordFormAlert, "Expense saved.", "success");
    } catch (err) {
      showAlert(els.recordFormAlert, err.message || "Failed to save expense.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  }

  async function handleAddIncome(e) {
    e.preventDefault();
    hideAlert(els.recordFormAlert);

    const amount = roundMoney(els.incAmount.value);
    const date = els.incDate.value;
    const description = els.incDescription.value.trim();
    const walletId = els.incWallet.value;
    const notes = els.incNotes.value.trim() || null;

    if (!(amount > 0)) {
      showAlert(els.recordFormAlert, "Amount must be greater than zero.", "error");
      return;
    }
    if (!walletId) {
      showAlert(els.recordFormAlert, "Please select a destination wallet.", "error");
      return;
    }

    const submitBtn = els.incomeForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    try {
      const { error } = await supabaseClient.from("transactions").insert([
        {
          user_id: state.user.id,
          type: "income",
          amount,
          description,
          category: null,
          wallet_id: walletId,
          transaction_date: date,
          notes
        }
      ]);
      if (error) throw error;

      els.incAmount.value = "";
      els.incDescription.value = "";
      els.incNotes.value = "";
      await loadFinancialData();
      showAlert(els.recordFormAlert, "Income saved.", "success");
    } catch (err) {
      showAlert(els.recordFormAlert, err.message || "Failed to save income.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  }

  async function handleAddTransfer(e) {
    e.preventDefault();
    hideAlert(els.recordFormAlert);

    const amount = roundMoney(els.trfAmount.value);
    const date = els.trfDate.value;
    const fromWalletId = els.trfFromWallet.value;
    const toWalletId = els.trfToWallet.value;
    const notes = els.trfNotes.value.trim() || null;

    if (!(amount > 0)) {
      showAlert(els.recordFormAlert, "Amount must be greater than zero.", "error");
      return;
    }
    if (!fromWalletId || !toWalletId) {
      showAlert(els.recordFormAlert, "Please select both source and destination wallets.", "error");
      return;
    }
    if (fromWalletId === toWalletId) {
      showAlert(els.recordFormAlert, "Source and destination wallets must be different.", "error");
      return;
    }

    const available = getWalletBalance(fromWalletId);
    if (amount - available > 0.001) {
      showAlert(
        els.recordFormAlert,
        `Insufficient balance in ${getWalletName(fromWalletId)}. Available: ${formatCurrency(
          available
        )}.`,
        "error"
      );
      return;
    }

    const description =
      els.trfDescription.value.trim() ||
      `Transfer from ${getWalletName(fromWalletId)} to ${getWalletName(toWalletId)}`;

    const submitBtn = els.transferForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    try {
      const { error } = await supabaseClient.from("transactions").insert([
        {
          user_id: state.user.id,
          type: "transfer",
          amount,
          description,
          category: null,
          wallet_id: null,
          from_wallet_id: fromWalletId,
          to_wallet_id: toWalletId,
          transaction_date: date,
          notes
        }
      ]);
      if (error) throw error;

      els.trfAmount.value = "";
      els.trfDescription.value = "";
      els.trfNotes.value = "";
      await loadFinancialData();
      showAlert(els.recordFormAlert, "Transfer recorded.", "success");
    } catch (err) {
      showAlert(els.recordFormAlert, err.message || "Failed to record transfer.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  }

  async function handleAddWallet(e) {
    e.preventDefault();
    const name = els.newWalletName.value.trim();
    const openingBalance = roundMoney(els.newWalletOpening.value);

    if (!name) {
      showGlobalStatus("Wallet name is required.", "error");
      return;
    }
    if (openingBalance < 0) {
      showGlobalStatus("Opening balance cannot be negative.", "error");
      return;
    }

    const submitBtn = els.addWalletForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    try {
      const { error } = await supabaseClient.from("wallets").insert([
        {
          user_id: state.user.id,
          name,
          opening_balance: openingBalance
        }
      ]);
      if (error) throw error;

      els.newWalletName.value = "";
      els.newWalletOpening.value = "0";
      await loadFinancialData();
      showGlobalStatus(`Wallet "${name}" added.`, "success");
    } catch (err) {
      showGlobalStatus(err.message || "Failed to add wallet.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  }

  // Edit Wallet Modal
  function openEditWalletModal(walletId) {
    const stat = state.walletStats.get(walletId);
    if (!stat) return;
    hideAlert(els.editWalletAlert);
    els.editWalletId.value = stat.wallet.id;
    els.editWalletName.value = stat.wallet.name;
    els.editWalletOpening.value = stat.opening;
    els.editWalletModal.classList.remove("hidden");
  }

  function closeEditWalletModal() {
    els.editWalletModal.classList.add("hidden");
  }

  async function handleEditWalletSubmit(e) {
    e.preventDefault();
    hideAlert(els.editWalletAlert);
    const walletId = els.editWalletId.value;
    const name = els.editWalletName.value.trim();
    const openingBalance = roundMoney(els.editWalletOpening.value);

    if (!name) {
      showAlert(els.editWalletAlert, "Wallet name cannot be empty.", "error");
      return;
    }
    if (openingBalance < 0) {
      showAlert(els.editWalletAlert, "Opening balance cannot be negative.", "error");
      return;
    }

    const submitBtn = els.editWalletForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    try {
      const { error } = await supabaseClient
        .from("wallets")
        .update({ name, opening_balance: openingBalance })
        .eq("id", walletId);
      if (error) throw error;

      closeEditWalletModal();
      await loadFinancialData();
      showGlobalStatus("Wallet updated.", "success");
    } catch (err) {
      showAlert(els.editWalletAlert, err.message || "Failed to update wallet.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  }

  // Edit Transaction Modal
  function openEditTxModal(txId) {
    const tx = state.transactions.find((t) => String(t.id) === String(txId));
    if (!tx) return;

    hideAlert(els.editTxAlert);
    els.editTxId.value = tx.id;
    els.editTxType.value = tx.type;
    els.editTxAmount.value = tx.amount;
    els.editTxDate.value = tx.date;
    els.editTxDescription.value = tx.description || "";
    els.editTxNotes.value = tx.notes || "";

    if (tx.type === "expense") {
      els.editTxCategoryGroup.classList.remove("hidden");
      els.editTxCategory.value = tx.category || "Other";
      els.editTxSingleWalletGroup.classList.remove("hidden");
      els.editTxTransferWalletsGroup.classList.add("hidden");
      els.editTxWallet.value = getExpenseWalletId(tx) || "";
    } else if (tx.type === "income") {
      els.editTxCategoryGroup.classList.add("hidden");
      els.editTxSingleWalletGroup.classList.remove("hidden");
      els.editTxTransferWalletsGroup.classList.add("hidden");
      els.editTxWallet.value = getIncomeWalletId(tx) || "";
    } else {
      els.editTxCategoryGroup.classList.add("hidden");
      els.editTxSingleWalletGroup.classList.add("hidden");
      els.editTxTransferWalletsGroup.classList.remove("hidden");
      els.editTxFromWallet.value = tx.from_wallet_id || "";
      els.editTxToWallet.value = tx.to_wallet_id || "";
    }

    els.editTxModal.classList.remove("hidden");
  }

  function closeEditTxModal() {
    els.editTxModal.classList.add("hidden");
  }

  function getAvailableBalanceExcludingTx(walletId, originalTx) {
    let available = getWalletBalance(walletId);
    if (!originalTx) return available;
    const origAmt = roundMoney(originalTx.amount);
    if (originalTx.type === "expense" && getExpenseWalletId(originalTx) === walletId) {
      available = roundMoney(available + origAmt);
    } else if (originalTx.type === "income" && getIncomeWalletId(originalTx) === walletId) {
      available = roundMoney(available - origAmt);
    } else if (originalTx.type === "transfer") {
      if (originalTx.from_wallet_id === walletId) {
        available = roundMoney(available + origAmt);
      }
      if (originalTx.to_wallet_id === walletId) {
        available = roundMoney(available - origAmt);
      }
    }
    return available;
  }

  async function handleEditTxSubmit(e) {
    e.preventDefault();
    hideAlert(els.editTxAlert);

    const txId = els.editTxId.value;
    const origTx = state.transactions.find((t) => String(t.id) === String(txId));
    if (!origTx) return;

    const amount = roundMoney(els.editTxAmount.value);
    const date = els.editTxDate.value;
    const description = els.editTxDescription.value.trim();
    const notes = els.editTxNotes.value.trim() || null;

    if (!(amount > 0)) {
      showAlert(els.editTxAlert, "Amount must be greater than zero.", "error");
      return;
    }

    const updatePayload = {
      amount,
      transaction_date: date,
      description,
      notes
    };

    if (origTx.type === "expense") {
      const walletId = els.editTxWallet.value;
      const available = getAvailableBalanceExcludingTx(walletId, origTx);
      if (amount - available > 0.001) {
        showAlert(
          els.editTxAlert,
          `Insufficient balance in ${getWalletName(walletId)}. Available: ${formatCurrency(
            available
          )}.`,
          "error"
        );
        return;
      }
      updatePayload.category = els.editTxCategory.value;
      updatePayload.wallet_id = walletId;
    } else if (origTx.type === "income") {
      updatePayload.wallet_id = els.editTxWallet.value;
    } else if (origTx.type === "transfer") {
      const fromWalletId = els.editTxFromWallet.value;
      const toWalletId = els.editTxToWallet.value;
      if (fromWalletId === toWalletId) {
        showAlert(els.editTxAlert, "Source and destination wallets must be different.", "error");
        return;
      }
      const available = getAvailableBalanceExcludingTx(fromWalletId, origTx);
      if (amount - available > 0.001) {
        showAlert(
          els.editTxAlert,
          `Insufficient balance in ${getWalletName(fromWalletId)}. Available: ${formatCurrency(
            available
          )}.`,
          "error"
        );
        return;
      }
      updatePayload.from_wallet_id = fromWalletId;
      updatePayload.to_wallet_id = toWalletId;
    }

    const submitBtn = els.editTxForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    try {
      const { error } = await supabaseClient
        .from("transactions")
        .update(updatePayload)
        .eq("id", txId);
      if (error) throw error;

      closeEditTxModal();
      await loadFinancialData();
      showGlobalStatus("Transaction updated.", "success");
    } catch (err) {
      showAlert(els.editTxAlert, err.message || "Failed to update transaction.", "error");
    } finally {
      submitBtn.disabled = false;
    }
  }

  // Delete Transaction Modal
  function openDeleteTxModal(txId) {
    const tx = state.transactions.find((t) => String(t.id) === String(txId));
    if (!tx) return;
    state.pendingDeleteTxId = tx.id;
    els.deleteTxSummary.textContent = `Delete "${tx.description}" (${formatCurrency(
      tx.amount
    )} on ${tx.date})? All wallet balances and analytics will be recalculated.`;
    els.deleteTxModal.classList.remove("hidden");
  }

  function closeDeleteTxModal() {
    state.pendingDeleteTxId = null;
    els.deleteTxModal.classList.add("hidden");
  }

  async function handleConfirmDeleteTx() {
    if (!state.pendingDeleteTxId) return;
    els.confirmDeleteTxBtn.disabled = true;
    try {
      const { error } = await supabaseClient
        .from("transactions")
        .delete()
        .eq("id", state.pendingDeleteTxId);
      if (error) throw error;

      closeDeleteTxModal();
      await loadFinancialData();
      showGlobalStatus("Transaction deleted.", "success");
    } catch (err) {
      closeDeleteTxModal();
      showGlobalStatus(err.message || "Failed to delete transaction.", "error");
    } finally {
      els.confirmDeleteTxBtn.disabled = false;
    }
  }

  // Event Binding
  function bindEvents() {
    // Auth Tabs
    els.tabLogin.addEventListener("click", () => {
      state.authMode = "login";
      els.tabLogin.classList.add("active");
      els.tabSignup.classList.remove("active");
      els.authSubmitBtn.textContent = "Log In";
      els.authPassword.autocomplete = "current-password";
      hideAlert(els.authMessage);
    });

    els.tabSignup.addEventListener("click", () => {
      state.authMode = "signup";
      els.tabSignup.classList.add("active");
      els.tabLogin.classList.remove("active");
      els.authSubmitBtn.textContent = "Sign Up";
      els.authPassword.autocomplete = "new-password";
      hideAlert(els.authMessage);
    });

    els.authForm.addEventListener("submit", handleAuthSubmit);
    els.logoutBtn.addEventListener("click", handleLogout);

    // Primary Nav
    els.navBtns.forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    // Dashboard controls
    els.dashboardMonthSelect.addEventListener("change", (e) => {
      state.dashboardMonth = e.target.value;
      renderDashboard();
    });

    els.quickExpenseBtn.addEventListener("click", () => {
      switchView("record");
      switchRecordTab("expense");
    });
    els.quickIncomeBtn.addEventListener("click", () => {
      switchView("record");
      switchRecordTab("income");
    });
    els.quickTransferBtn.addEventListener("click", () => {
      switchView("record");
      switchRecordTab("transfer");
    });
    els.viewAllHistoryBtn.addEventListener("click", () => switchView("history"));

    // Record Subtabs & Forms
    els.subtabBtns.forEach((btn) => {
      btn.addEventListener("click", () => switchRecordTab(btn.dataset.recordTab));
    });
    els.expenseForm.addEventListener("submit", handleAddExpense);
    els.incomeForm.addEventListener("submit", handleAddIncome);
    els.transferForm.addEventListener("submit", handleAddTransfer);

    // Wallets
    els.addWalletForm.addEventListener("submit", handleAddWallet);
    els.walletsTbody.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === "wallet-history") renderWalletHistory(id);
      if (action === "edit-wallet") openEditWalletModal(id);
    });
    els.closeWalletHistoryBtn.addEventListener("click", () => {
      state.selectedWalletHistoryId = null;
      els.walletHistoryPanel.classList.add("hidden");
    });

    // History Filters & Actions
    [els.histSearch, els.histMonth, els.histCategory, els.histWallet, els.histType].forEach(
      (input) => {
        input.addEventListener("input", renderHistory);
        input.addEventListener("change", renderHistory);
      }
    );

    els.histResetBtn.addEventListener("click", () => {
      els.histSearch.value = "";
      els.histMonth.value = "all";
      els.histCategory.value = "all";
      els.histWallet.value = "all";
      els.histType.value = "all";
      renderHistory();
    });

    els.historyTbody.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === "edit-tx") openEditTxModal(id);
      if (action === "delete-tx") openDeleteTxModal(id);
    });

    // Analytics Filters
    els.analyticsPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        state.analyticsRange = pill.dataset.range;
        els.analyticsPills.forEach((p) => p.classList.toggle("active", p === pill));
        els.customRangeInputs.classList.toggle("hidden", state.analyticsRange !== "custom");
        renderAnalytics();
      });
    });

    els.analyticsApplyCustom.addEventListener("click", () => {
      state.analyticsCustomStart = els.analyticsStartDate.value;
      state.analyticsCustomEnd = els.analyticsEndDate.value;
      renderAnalytics();
    });

    // Modals
    els.closeEditTxModal.addEventListener("click", closeEditTxModal);
    els.cancelEditTxBtn.addEventListener("click", closeEditTxModal);
    els.editTxForm.addEventListener("submit", handleEditTxSubmit);

    els.closeDeleteTxModal.addEventListener("click", closeDeleteTxModal);
    els.cancelDeleteTxBtn.addEventListener("click", closeDeleteTxModal);
    els.confirmDeleteTxBtn.addEventListener("click", handleConfirmDeleteTx);

    els.closeEditWalletModal.addEventListener("click", closeEditWalletModal);
    els.cancelEditWalletBtn.addEventListener("click", closeEditWalletModal);
    els.editWalletForm.addEventListener("submit", handleEditWalletSubmit);

    [els.editTxModal, els.deleteTxModal, els.editWalletModal].forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.add("hidden");
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeEditTxModal();
        closeDeleteTxModal();
        closeEditWalletModal();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
