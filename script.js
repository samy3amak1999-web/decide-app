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
    isHistory: true,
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
    welcomeTitle.innerHTML = config.title;
    welcomeDesc.textContent = config.desc;
    categoryCards.forEach((c) => c.classList.remove("selected"));
    result.innerHTML = "";
    result.style.color = "inherit";
    if (config.isHistory) {
      askSection.style.display = "none";
      categoriesSection.style.display = "none";
      renderSavedDecisions();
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

categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    categoryCards.forEach((item) => item.classList.remove("selected"));
    card.classList.add("selected");
    const category = card.dataset.category;
    const categoryNames = { buying: "Buying Decisions", business: "Business & Growth", life: "Life Decisions", ideas: "Ideas & Projects" };
    problemInput.placeholder = "Describe your " + categoryNames[category] + " decision...";
    problemInput.focus();
  });
});

function renderAnalysisResult(data) {
  const rtl = isArabicText(data.problemAnalysis) || isArabicText(data.finalRecommendation);
  const dirAttr = rtl ? "rtl" : "ltr";
  const borderSide = rtl ? "border-right: 4px solid #10b981;" : "border-left: 4px solid #10b981;";
  const prosLabel = rtl ? "✓ المميزات:" : "✓ Pros:";
  const consLabel = rtl ? "✕ العيوب:" : "✕ Cons:";
  const riskLabel = rtl ? "المخاطرة:" : "Risk:";
  const analysisTitle = rtl ? "◈ تحليل المشكلة" : "◈ Problem Analysis";
  const optionsTitle = rtl ? "▤ مقارنة الخيارات" : "▤ Options Comparison";
  const recTitle = rtl ? "✧ التوصية النهائية" : "✧ Final Recommendation";
  const copyLabel = rtl ? "📋 نسخ النتيجة" : "📋 Copy Result";

  lastRenderedText = analysisTitle + "\n" + data.problemAnalysis + "\n\n" + optionsTitle + "\n" +
    (data.optionsComparison || []).map(o => "- " + o.option + " (" + riskLabel + " " + o.riskLevel + ")\n  " + prosLabel + " " + o.pros.join(" • ") + "\n  " + consLabel + " " + o.cons.join(" • ")).join("\n") +
    "\n\n" + recTitle + "\n" + data.finalRecommendation;

  const optionsHtml = (data.optionsComparison || []).map(opt =>
    '<div style="border: 1px solid rgba(128,128,128,0.2); border-radius: 12px; padding: 16px; margin-top: 12px; background: var(--surface);">' +
      '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; gap: 10px; flex-wrap: wrap;">' +
        '<strong style="font-size: 1.05rem;">' + opt.option + '</strong>' +
        '<span style="font-size: 0.8rem; padding: 3px 10px; border-radius: 20px; background: rgba(59,130,246,0.15); white-space: nowrap;">' + riskLabel + ' ' + opt.riskLevel + '</span>' +
      '</div>' +
      '<div style="font-size: 0.9rem; margin-bottom: 6px;"><strong style="color: #10b981;">' + prosLabel + '</strong> ' + opt.pros.join(" • ") + '</div>' +'' + consLabel + ' ' + opt.cons.join(" • ") + '' +
''
).join("");
result.style.color = "var(--text)";
result.innerHTML =
'' +
'' +
'' + analysisTitle + '' +
'' + copyLabel + '' +
'' +
'' + data.problemAnalysis + '' +
'' + optionsTitle + '' +
optionsHtml +
'' +
'' + recTitle + '' +
'' + data.finalRecommendation + '' +
'' +
'';
const copyBtn = document.getElementById("copyResultBtn");
if (copyBtn) {
copyBtn.addEventListener("click", () => {
navigator.clipboard.writeText(lastRenderedText);
copyBtn.textContent = rtl ? "✓ تم النسخ!" : "✓ Copied!";
setTimeout(() => { copyBtn.textContent = copyLabel; }, 2000);
});
}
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
window.viewSavedItem = function(index) {
const history = JSON.parse(localStorage.getItem("decide_history") || "[]");
if (history[index]) renderAnalysisResult(history[index].data);
};
window.deleteSavedItem = function(id) {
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
renderAnalysisResult(data);
} catch (error) {
result.style.color = "#e11d48";
result.textContent = error.message || "Unable to complete analysis at the moment. Please try again.";
} finally {
sendButton.disabled = false;
sendButton.innerHTML = "Analyze →";
}
});
async function analyzeDecision(category, problem, mode) {
const modeInstructions = {
home: "Decision Category: " + category + ".",
ask: "Mode: Direct Consultation. Give clear, practical, and balanced advice.",
research: "Mode: Deep Research & Comparison. Focus on objective facts, trade-offs, and thorough option comparisons.",
projects: "Mode: Project Planning & Execution. Focus on feasibility, execution steps, resources needed, and project risks.",
business: "Mode: Business & Growth Lab. Focus on ROI, market viability, scalability, and financial risk."
};
const response = await fetch("/api/decide", {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({
problem: problem,
context: (modeInstructions[mode] || "") + " Respond in the same language the user wrote the problem in (Arabic if Arabic, English if English)."
})
});
const data = await response.json();
if (!response.ok) throw new Error(data.error || "Server error");
return data;
}
