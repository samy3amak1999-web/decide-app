const themeButton = document.getElementById("themeToggle");
const themeIco = themeButton.querySelector(".theme-ico");
const themeTxt = themeButton.querySelector(".theme-txt");

function applySavedTheme() {
  const savedTheme = localStorage.getItem("decide_theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeIco.textContent = "☀";
    themeTxt.textContent = "Light Mode";
  } else {
    document.body.classList.remove("dark");
    themeIco.textContent = "☾";
    themeTxt.textContent = "Dark Mode";
  }
}
applySavedTheme();

themeButton.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("decide_theme", isDark ? "dark" : "light");
  themeIco.textContent = isDark ? "☀" : "☾";
  themeTxt.textContent = isDark ? "Light Mode" : "Dark Mode";
});

// تحميل إعدادات المستخدم المحفوظة
function getUserSettings() {
  return JSON.parse(localStorage.getItem("decide_settings") || '{"userName":"","aiDepth":"balanced","langPref":"auto"}');
}

function applyUserProfile() {
  const settings = getUserSettings();
  const profileEl = document.getElementById("sidebarProfile");
  const avatarEl = document.getElementById("headerAvatar");
  if (settings.userName && settings.userName.trim()) {
    const cleanName = settings.userName.trim();
    profileEl.textContent = cleanName + "'s Workspace";
    avatarEl.textContent = cleanName.charAt(0).toUpperCase();
  } else {
    profileEl.textContent = "Your Workspace";
    avatarEl.textContent = "D";
  }
}
applyUserProfile();

const sendButton = document.getElementById("sendButton");
const problemInput = document.getElementById("problemInput");
const result = document.getElementById("result");
const categoryCards = document.querySelectorAll(".category-card");
const navLinks = document.querySelectorAll("nav a");
const quickPromptsContainer = document.getElementById("quickPrompts");

const breadcrumb = document.getElementById("breadcrumb");
const welcomeEyebrow = document.getElementById("welcomeEyebrow");
const welcomeTitle = document.getElementById("welcomeTitle");
const welcomeDesc = document.getElementById("welcomeDesc");
const askSection = document.getElementById("askSection");
const askSymbol = document.getElementById("askSymbol");
const askTitle = document.getElementById("askTitle");
const askDesc = document.getElementById("askDesc");
const categoriesSection = document.getElementById("categoriesSection");

let currentMode = "home";
let lastRenderedText = "";
let lastProblemContext = "";

function isArabicText(text) {
  return /[\u0600-\u06FF]/.test(text || "");
}

problemInput.addEventListener("input", () => {
  problemInput.dir = isArabicText(problemInput.value) ? "rtl" : "ltr";
});

const modeConfigs = {
  home: {
    crumb: "Workspace / Home",
    eyebrow: "YOUR PERSONAL DECISION INTELLIGENCE",
    title: "Clarity begins with<br><span>one question.</span>",
    desc: "Whatever you're facing, let's figure it out together.",
    symbol: "✧",
    askTitle: "What's on your mind?",
    askDesc: "Describe your problem. DECIDE will help you find the right path.",
    placeholder: "I'm trying to decide whether...",
    showCategories: true,
    autoCategory: null,
    prompts: [
      "شراء لابتوب جديد أم تطوير جهازي الحالي؟",
      "Should I buy a used car or lease a new one?",
      "تغيير مجال عملي الحالي أم الاستمرار فيه؟"
    ]
  },
  ask: {
    crumb: "Workspace / Ask DECIDE",
    eyebrow: "DIRECT AI CONSULTATION",
    title: "Ask anything.<br><span>Get clear answers.</span>",
    desc: "Skip the categories and jump straight into analyzing any dilemma.",
    symbol: "✧",
    askTitle: "Quick Decision Assistant",
    askDesc: "Write your question or situation below for an instant breakdown.",
    placeholder: "Should I accept the new job offer or stay where I am?",
    showCategories: false,
    autoCategory: "general",
    prompts: [
      "هل أقبل عرض عمل براتب أعلى لكن بساعات عمل أطول؟",
      "Should I move to a new city for better opportunities?",
      "كيف أستثمر مبلغ بسيط شهرياً بأقل مخاطرة؟"
    ]
  },
  research: {
    crumb: "Workspace / Research",
    eyebrow: "DEEP RESEARCH & COMPARISON",
    title: "Explore options.<br><span>Uncover facts.</span>",
    desc: "Compare tools, technologies, markets, or complex topics objectively.",
    symbol: "◈",
    askTitle: "What would you like to research?",
    askDesc: "Enter a topic or options to compare pros, cons, and risks.",
    placeholder: "Compare starting an e-commerce store vs SaaS product in 2026...",
    showCategories: false,
    autoCategory: "research",
    prompts: [
      "مقارنة بين التجارة الإلكترونية والعمل الحر (Freelancing)",
      "Compare iOS vs Android development for a solo founder",
      "أفضل طرق التعلم الذاتي للبرمجة في 2026"
    ]
  },
  decisions: {
    crumb: "Workspace / My Decisions",
    eyebrow: "DECISION ARCHIVE",
    title: "Your past<br><span>decisions.</span>",
    desc: "Review previous analyses saved automatically in your browser.",
    showCategories: false,
    specialView: "history",
    prompts: []
  },
  projects: {
    crumb: "Workspace / Projects",
    eyebrow: "EXECUTION & ROADMAPS",
    title: "Turn ideas into<br><span>real plans.</span>",
    desc: "Evaluate project feasibility, required steps, and potential bottlenecks.",
    symbol: "▦",
    askTitle: "Describe your project idea",
    askDesc: "DECIDE will evaluate execution paths and highlight key risks.",
    placeholder: "I want to build a mobile app for local freelancers with zero budget...",
    showCategories: false,
    autoCategory: "ideas",
    prompts: [
      "خطة إطلاق متجر إلكتروني برأس مال محدود",
      "Build a SaaS micro-tool in 30 days",
      "تطبيق لربط المستقلين بأصحاب المشاريع المحلية"
    ]
  },
  business: {
    crumb: "Workspace / Business Lab",
    eyebrow: "STRATEGY & GROWTH LAB",
    title: "Scale smarter.<br><span>Minimize risk.</span>",
    desc: "Analyze business models, pricing strategies, investments, and growth moves.",
    symbol: "♧",
    askTitle: "Business & Strategy Analyzer",
    askDesc: "Share your business challenge, budget, or growth opportunity.",
    placeholder: "How should I price my new service to attract early clients?",
    showCategories: false,
    autoCategory: "business",
    prompts: [
      "كيف أسعّر خدماتي لجذب أول 10 عملاء؟",
      "Subscription model vs one-time payment for my service",
      "أفضل استراتيجية تسويق بميزانية منخفضة"
    ]
  },
  settings: {
    crumb: "Workspace / Settings",
    eyebrow: "PREFERENCES & PLANS",
    title: "Workspace<br><span>settings.</span>",
    desc: "Customize how DECIDE thinks, manage your data, and explore upcoming plans.",
    showCategories: false,
    specialView: "settings",
    prompts: []
  }
};

function renderQuickPrompts(mode) {
  const prompts = (modeConfigs[mode] && modeConfigs[mode].prompts) || [];
  quickPromptsContainer.innerHTML = prompts.map(text => '<button type="button" class="prompt-chip">' + text + '</button>').join("");
  quickPromptsContainer.querySelectorAll(".prompt-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      problemInput.value = btn.textContent;
      problemInput.dir = isArabicText(btn.textContent) ? "rtl" : "ltr";
      problemInput.focus();
    });
  });
}
renderQuickPrompts("home");

navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const mode = link.dataset.nav;
    if (!mode || !modeConfigs[mode]) return;
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    currentMode = mode;
    const config = modeConfigs[mode];
    breadcrumb.textContent = config.crumb;
    welcomeEyebrow.textContent = config.eyebrow;

    const settings = getUserSettings();
    if (mode === "home" && settings.userName && settings.userName.trim()) {
      welcomeTitle.innerHTML = "Welcome back,<br><span>" + settings.userName.trim() + ".</span>";
    } else {
      welcomeTitle.innerHTML = config.title;
    }

    welcomeDesc.textContent = config.desc;
    categoryCards.forEach((c) => c.classList.remove("selected"));
    result.innerHTML = "";
    result.style.color = "inherit";

    if (config.specialView === "history") {
      askSection.style.display = "none";
      categoriesSection.style.display = "none";
      renderSavedDecisions();
    } else if (config.specialView === "settings") {
      askSection.style.display = "none";
      categoriesSection.style.display = "none";
      renderSettingsPage();
    } else {
      askSection.style.display = "block";
      categoriesSection.style.display = config.showCategories ? "block" : "none";
      askSymbol.textContent = config.symbol;
      askTitle.textContent = config.askTitle;
      askDesc.textContent = config.askDesc;
      problemInput.value = "";
      problemInput.dir = "ltr";
      problemInput.placeholder = config.placeholder;
      renderQuickPrompts(mode);
      if (mode !== "home") problemInput.focus();
       }
  });
});

  // صفحة الإعدادات والاشتراكات
  function renderSettingsPage() {
    const settings = getUserSettings();
    result.style.color = "var(--text)";
    result.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.style.textAlign = "start";

    function makeEl(tag, className, text) {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (text) el.textContent = text;
      return el;
    }

    // 1. بطاقة الإعدادات العامة والذكاء الاصطناعي
    const card1 = makeEl("div", "settings-card");
    card1.appendChild(makeEl("h3", "", "⚙ General & AI Preferences"));

    const row1 = makeEl("div", "setting-row");
    row1.appendChild(makeEl("label", "", "Your Name / Workspace Title"));
    const nameInput = makeEl("input", "setting-input");
    nameInput.type = "text";
    nameInput.id = "setUserName";
    nameInput.placeholder = "e.g. Samy";
    nameInput.value = settings.userName || "";
    row1.appendChild(nameInput);
    card1.appendChild(row1);

    const row2 = makeEl("div", "setting-row");
    row2.appendChild(makeEl("label", "", "AI Analysis Depth"));
    const depthSelect = makeEl("select", "setting-input");
    depthSelect.id = "setAiDepth";
    [
      ["concise", "Concise (Short & Direct)"],
      ["balanced", "Balanced (Recommended)"],
      ["detailed", "Detailed (Deep Analysis)"]
    ].forEach(function (opt) {
      const o = makeEl("option", "", opt[1]);
      o.value = opt[0];
      if (settings.aiDepth === opt[0]) o.selected = true;
      depthSelect.appendChild(o);
    });
    row2.appendChild(depthSelect);
    card1.appendChild(row2);

    const row3 = makeEl("div", "setting-row");
    row3.appendChild(makeEl("label", "", "Preferred Response Language"));
    const langSelect = makeEl("select", "setting-input");
    langSelect.id = "setLangPref";
    [
      ["auto", "Auto-Detect (Same as your question)"],
      ["arabic", "Arabic Always (العربية دائماً)"],
      ["english", "English Always"]
    ].forEach(function (opt) {
      const o = makeEl("option", "", opt[1]);
      o.value = opt[0];
      if (settings.langPref === opt[0]) o.selected = true;
      langSelect.appendChild(o);
    });
    row3.appendChild(langSelect);
    card1.appendChild(row3);

    const saveBtn = makeEl("button", "plan-btn primary", "Save Preferences");
    saveBtn.type = "button";
    saveBtn.style.width = "auto";
    saveBtn.style.padding = "11px 24px";
    card1.appendChild(saveBtn);

    const savedMsg = makeEl("span", "");
    savedMsg.style.marginLeft = "12px";
    savedMsg.style.fontSize = "13px";
    savedMsg.style.color = "#10b981";
    savedMsg.style.fontWeight = "bold";
    card1.appendChild(savedMsg);

    saveBtn.addEventListener("click", function () {
      localStorage.setItem("decide_settings", JSON.stringify({
        userName: nameInput.value,
        aiDepth: depthSelect.value,
        langPref: langSelect.value
      }));
      applyUserProfile();
      savedMsg.textContent = "✓ Settings saved!";
      setTimeout(function () { savedMsg.textContent = ""; }, 2500);
    });

    // 2. بطاقة الباقات والاشتراكات
    const card2 = makeEl("div", "settings-card");
    card2.appendChild(makeEl("h3", "", "✧ Subscription & Plans"));
    const subDesc = makeEl("p", "", "Manage your workspace plan and explore upcoming DECIDE Pro features.");
    subDesc.style.cssText = "font-size: 13px; color: var(--muted); margin-bottom: 14px;";
    card2.appendChild(subDesc);

    const plansGrid = makeEl("div", "plans-grid");

    // الباقة المجانية
    const freeBox = makeEl("div", "plan-box");
    const freeTop = makeEl("div");
    freeTop.appendChild(makeEl("span", "plan-badge", "CURRENT PLAN"));
    freeTop.appendChild(makeEl("h4", "", "DECIDE Starter"));
    const freePrice = makeEl("div", "plan-price", "$0 / forever");
    freeTop.appendChild(freePrice);
    const freeList = makeEl("ul", "plan-features");
    ["✓ Standard Decision Analysis", "✓ All 6 Workspace Modes", "✓ Local Browser History", "✓ Arabic & English Support"].forEach(function (f) {
      freeList.appendChild(makeEl("li", "", f));
    });
    freeTop.appendChild(freeList);
    freeBox.appendChild(freeTop);
    const freeBtn = makeEl("button", "plan-btn", "Active Plan");
    freeBtn.disabled = true;
    freeBtn.style.cssText = "opacity: 0.7; cursor: default;";
    freeBox.appendChild(freeBtn);

    // باقة Pro
    const proBox = makeEl("div", "plan-box pro");
    const proTop = makeEl("div");
    proTop.appendChild(makeEl("span", "plan-badge", "COMING SOON"));
    proTop.appendChild(makeEl("h4", "", "DECIDE Pro"));
    const proPrice = makeEl("div", "plan-price", "$9 / month");
    proTop.appendChild(proPrice);
    const proList = makeEl("ul", "plan-features");
    ["★ Unlimited Deep AI Reasoning", "★ Cloud Sync Across Devices", "★ Advanced Business & Financial Models", "★ Priority Speed & Custom Reports"].forEach(function (f) {
      proList.appendChild(makeEl("li", "", f));
    });
    proTop.appendChild(proList);
    proBox.appendChild(proTop);
    const proBtn = makeEl("button", "plan-btn primary", "Upgrade to Pro");
    proBtn.type = "button";
    proBox.appendChild(proBtn);

    plansGrid.appendChild(freeBox);
    plansGrid.appendChild(proBox);
    card2.appendChild(plansGrid);

    const noticeBox = makeEl("div", "");
    noticeBox.style.cssText = "display: none; margin-top: 16px; padding: 14px; border-radius: 12px; background: rgba(49, 95, 202, 0.12); border-left: 4px solid var(--blue); font-size: 13px; line-height: 1.6;";
    card2.appendChild(noticeBox);

    proBtn.addEventListener("click", function () {
      noticeBox.style.display = "block";
      noticeBox.textContent = "🚀 نظام الاشتراكات سيتوفر قريباً! نعمل حالياً على تجهيز باقة DECIDE Pro، ويمكنك حالياً الاستمتاع بجميع مميزات المنصة مجاناً بالكامل.";
    });

    // 3. بطاقة إدارة البيانات
    const card3 = makeEl("div", "settings-card");
    card3.appendChild(makeEl("h3", "", "▤ Data & Privacy"));
    const dataDesc = makeEl("p", "", "All your decisions are stored privately in your browser.");
    dataDesc.style.cssText = "font-size: 13px; color: var(--muted); margin-bottom: 14px;";
    card3.appendChild(dataDesc);

    const btnRow = makeEl("div");
    btnRow.style.cssText = "display: flex; gap: 10px; flex-wrap: wrap;";

    const exportBtn = makeEl("button", "copy-btn", "⬇ Export Decisions (JSON)");
    exportBtn.type = "button";
    exportBtn.addEventListener("click", function () {
      const dataStr = localStorage.getItem("decide_history") || "[]";
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "decide-backup.json";
      a.click();
    });

    const clearBtn = makeEl("button", "copy-btn", "🗑 Clear All History");
    clearBtn.type = "button";
    clearBtn.style.cssText = "color: #ef4444; border-color: rgba(239,68,68,0.3);";
    clearBtn.addEventListener("click", function () {
      if (confirm("Are you sure you want to delete all saved decisions?")) {
        localStorage.removeItem("decide_history");
        alert("History cleared.");
      }
    });

    btnRow.appendChild(exportBtn);
    btnRow.appendChild(clearBtn);
    card3.appendChild(btnRow);

    wrapper.appendChild(card1);
    wrapper.appendChild(card2);
    wrapper.appendChild(card3);
    result.appendChild(wrapper);
  }

  function renderAnalysisResult(data, originalProblem) {
    if (originalProblem) lastProblemContext = originalProblem;
    const rtl = isArabicText(data.problemAnalysis) || isArabicText(data.finalRecommendation);
    const dirAttr = rtl ? "rtl" : "ltr";
    const borderSide = rtl ? "border-right: 4px solid #10b981;" : "border-left: 4px solid #10b981;";
    const prosLabel = rtl ? "✓ المميزات:" : "✓ Pros:";
    const consLabel = rtl ? "✕ العيوب:" : "✕ Cons:";
    const riskLabel = rtl ? "المخاطرة:" : "Risk:";
    const analysisTitle = rtl ? "◈ تحليل المشكلة" : "◈ Problem Analysis";
    const optionsTitle = rtl ? "▤ مقارنة الخيارات" : "▤ Options Comparison";
    const recTitle = rtl ? "✧ التوصية النهائية" : "✧ Final Recommendation";
    const copyLabel = rtl ? "📋 نسخ" : "📋 Copy";
    const printLabel = rtl ? "🖨 PDF / طباعة" : "🖨 Print / PDF";
    const followPlaceholder = rtl ? "اطرح سؤالاً إضافياً حول هذا القرار..." : "Ask a follow-up question about this decision...";
    const followBtnText = rtl ? "تحديث التحليل ←" : "Refine Analysis →";

    const optionsTextList = (data.optionsComparison || []).map(function (o) {
      return o.option + " (" + riskLabel + " " + o.riskLevel + ") - " + prosLabel + " " + o.pros.join(", ") + " | " + consLabel + " " + o.cons.join(", ");
    }).join(" || ");

    lastRenderedText = analysisTitle + ": " + data.problemAnalysis + " | " + optionsTitle + ": " + optionsTextList + " | " + recTitle + ": " + data.finalRecommendation;

    const optionsHtml = (data.optionsComparison || []).map(function (opt) {
      return '<div style="border: 1px solid rgba(128,128,128,0.2); border-radius: 12px; padding: 16px; margin-top: 12px; background: var(--surface);">' +
        '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; gap: 10px; flex-wrap: wrap;">' +
        '<strong style="font-size: 1.05rem;">' + opt.option + '</strong>' +
        '<span style="font-size: 0.8rem; padding: 3px 10px; border-radius: 20px; background: rgba(59,130,246,0.15); white-space: nowrap;">' + riskLabel + ' ' + opt.riskLevel + '</span>' +
        '</div>' +
        '<div style="font-size: 0.9rem; margin-bottom: 6px;"><strong style="color: #10b981;">' + prosLabel + '</strong> ' + opt.pros.join(" • ") + '</div>' +
        '<div style="font-size: 0.9rem;"><strong style="color: #ef4444;">' + consLabel + '</strong> ' + opt.cons.join(" • ") + '</div>' +
        '</div>';
    }).join("");

    result.style.color = "var(--text)";
    result.innerHTML =
      '<div dir="' + dirAttr + '" style="text-align: start; line-height: 1.7; background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 25px;">' +
      '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; gap: 10px; flex-wrap: wrap;">' +
      '<h3 style="margin: 0; color: var(--blue);">' + analysisTitle + '</h3>' +
      '<div style="display: flex; gap: 8px;">' +
      '<button type="button" id="copyResultBtn" class="copy-btn">' + copyLabel + '</button>' +
      '<button type="button" id="printResultBtn" class="copy-btn">' + printLabel + '</button>' +
      '</div>' +
      '</div>' +
      '<p style="margin-bottom: 18px; opacity: 0.9;">' + data.problemAnalysis + '</p>' +
      '<h3 style="margin-bottom: 8px; color: var(--blue);">' + optionsTitle + '</h3>' +
      optionsHtml +
      '<div style="margin-top: 20px; padding: 16px; border-radius: 12px; background: rgba(16,185,129,0.1); ' + borderSide + '">' +
      '<h3 style="margin-bottom: 6px; color: #10b981;">' + recTitle + '</h3>' +
      '<p style="margin: 0;">' + data.finalRecommendation + '</p>' +
      '</div>' +
      '<div class="followup-box" style="margin-top: 22px; padding-top: 18px; border-top: 1px solid var(--border); display: flex; gap: 10px; flex-wrap: wrap;">' +
      '<input type="text" id="followupInput" class="setting-input" style="flex: 1; min-width: 200px;" placeholder="' + followPlaceholder + '">' +
      '<button type="button" id="followupBtn" class="plan-btn primary" style="width: auto; padding: 10px 18px;">' + followBtnText + '</button>' +
      '</div>' +
      '</div>';

    document.getElementById("copyResultBtn").addEventListener("click", function () {
      navigator.clipboard.writeText(lastRenderedText);
      this.textContent = rtl ? "✓ تم النسخ!" : "✓ Copied!";
      setTimeout(function () { document.getElementById("copyResultBtn").textContent = copyLabel; }, 2000);
    });

    document.getElementById("printResultBtn").addEventListener("click", function () {
      window.print();
    });

    document.getElementById("followupBtn").addEventListener("click", async function () {
      const q = document.getElementById("followupInput").value.trim();
      if (!q) return;
      this.disabled = true;
      this.textContent = "...";
      try {
        const combinedProblem = "Original Decision: " + lastProblemContext + " | Previous Recommendation: " + data.finalRecommendation + " | Follow-up Question: " + q;
        const newData = await analyzeDecision("general", combinedProblem, currentMode);
        saveDecisionToHistory(currentMode, lastProblemContext + " (" + q + ")", newData);
        renderAnalysisResult(newData, lastProblemContext);
      } catch (err) {
        alert(err.message || "Error refining decision");
        this.disabled = false;
        this.textContent = followBtnText;
      }
    });
  }

  function saveDecisionToHistory(mode, problem, data) {
    const history = JSON.parse(localStorage.getItem("decide_history") || "[]");
    history.unshift({ id: Date.now(), date: new Date().toLocaleDateString(), mode: mode, problem: problem, data: data });
    localStorage.setItem("decide_history", JSON.stringify(history.slice(0, 20)));
  }
  function renderSavedDecisions() {
    const history = JSON.parse(localStorage.getItem("decide_history") || "[]");
    if (history.length === 0) {
      result.innerHTML = 'No saved decisions yet.Analyze your first decision in Home or Ask DECIDE, and it will appear here automatically.';
      return;
    }
    result.innerHTML = history.map((item, index) => {
      const dir = isArabicText(item.problem) ? "rtl" : "ltr";
      return '' +
        '' +
        '' + item.mode + '' +
        '' + item.date + '' +
        '' +
        '' + item.problem + '' +
        '' +
        'View Analysis' +
        'Delete' +
        '' +
        '';
    }).join("");
  }
  window.viewSavedItem = function (index) {
    const history = JSON.parse(localStorage.getItem("decide_history") || "[]");
    if (history[index]) renderAnalysisResult(history[index].data, history[index].problem);
  };
  window.deleteSavedItem = function (id) {
    let history = JSON.parse(localStorage.getItem("decide_history") || "[]");
    history = history.filter(item => item.id !== id);
    localStorage.setItem("decide_history", JSON.stringify(history));
    renderSavedDecisions();
  };
  sendButton.addEventListener("click", async () => {
    const problem = problemInput.value.trim();
    const selectedCard = document.querySelector(".category-card.selected");
    const config = modeConfigs[currentMode];
    if (currentMode === "home" && !selectedCard) {
      result.style.color = "#e11d48";
      result.textContent = "Please select a category first.";
      return;
    }
    if (!problem) {
      result.style.color = "#e11d48";
      result.textContent = "Please describe your problem first.";
      return;
    }
    const category = selectedCard ? selectedCard.dataset.category : (config.autoCategory || "general");
    sendButton.disabled = true;
    sendButton.innerHTML = "Analyzing... ⏳";
    result.style.color = "inherit";
    result.innerHTML = '✧ Analyzing with DECIDE AI (' + currentMode.toUpperCase() + ' mode)...';
    try {
      const data = await analyzeDecision(category, problem, currentMode);
      saveDecisionToHistory(currentMode, problem, data);
      renderAnalysisResult(data, problem);
    } catch (error) {
      result.style.color = "#e11d48";
      result.textContent = error.message || "Unable to complete analysis at the moment. Please try again.";
    } finally {
      sendButton.disabled = false;
      sendButton.innerHTML = "Analyze →";
    }
  });
  async function analyzeDecision(category, problem, mode) {
    const settings = getUserSettings();
    const modeInstructions = {
      home: "Decision Category: " + category + ".",
      ask: "Mode: Direct Consultation. Give clear, practical, and balanced advice.",
      research: "Mode: Deep Research & Comparison. Focus on objective facts, trade-offs, and thorough option comparisons.",
      projects: "Mode: Project Planning & Execution. Focus on feasibility, execution steps, resources needed, and project risks.",
      business: "Mode: Business & Growth Lab. Focus on ROI, market viability, scalability, and financial risk."
    };
    const depthInstructions = {
      concise: "Keep the analysis very brief, punchy, and straight to the point.",
      balanced: "Provide a balanced, clear, and well-structured analysis.",
      detailed: "Provide a comprehensive, deep, and thorough analysis covering subtle trade-offs."
    };
    const langInstructions = {
      auto: "Respond in the exact same language the user wrote the problem in (Arabic if Arabic, English if English).",
      arabic: "Respond strictly in Arabic language.",
      english: "Respond strictly in English language."
    };
    const fullContext = (modeInstructions[mode] || "") + " " +
      (depthInstructions[settings.aiDepth] || "") + " " +
      (langInstructions[settings.langPref] || langInstructions.auto);
    const response = await fetch("/api/decide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        problem: problem,
        context: fullContext
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Server error");
    return data;
  }