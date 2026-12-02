(function() {
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyBsuN2gjVd1Z1hRZNJdZCuMszN_fvpbSbc",
    authDomain: "decide-9468c" + ".firebaseapp.com",
    projectId: "decide-9468c"
  };

  function initFirebaseAuto() {
    if (window.firebase) {
      if (!window.firebase.apps.length) window.firebase.initializeApp(FIREBASE_CONFIG);
      return;
    }
    const base = "https://" + "://gstatic.com" + "/firebasejs/10.12.0/";
    const s1 = document.createElement("script");
    s1.src = base + "firebase-app-compat.js";
    s1.onload = function() {
      const s2 = document.createElement("script");
      s2.src = base + "firebase-auth-compat.js";
      s2.onload = function() {
        if (!window.firebase.apps.length) window.firebase.initializeApp(FIREBASE_CONFIG);
      };
      document.head.appendChild(s2);
    };
    document.head.appendChild(s1);
  }
  initFirebaseAuto();

  // 1. حقن تحسينات التصميم البصري وتنسيق الجدول الزمني
  
    // 1. حقن تحسينات التصميم البصري الشاملة (السجل + البطاقات + الجدول الزمني)
  const enhancedStyles = document.createElement("style");
  enhancedStyles.textContent = `
    .card, .category-card, .option-card {
      transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease !important;
      border-radius: 16px !important;
    }
    .category-card:hover, .option-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 28px rgba(49, 95, 202, 0.12);
    }
    .analyze-btn {
      background: linear-gradient(135deg, #315FCA 0%, #4F46E5 100%) !important;
      box-shadow: 0 6px 20px rgba(49, 95, 202, 0.3) !important;
      transition: transform 0.18s ease, box-shadow 0.18s ease !important;
    }
    /* تنسيق بطاقات السجل في قسم My Decisions */
    #result > div {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .history-item {
      display: flex !important;
      justify-content: space-between !important;
      align-items: center !important;
      flex-wrap: wrap !important;
      gap: 12px !important;
      padding: 16px 18px !important;
      margin-bottom: 10px !important;
      background: var(--surface, #161e2e) !important;
      border: 1px solid var(--border, rgba(255,255,255,0.08)) !important;
      border-radius: 14px !important;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12) !important;
    }
    .history-item strong, .history-title {
      font-size: 14.5px !important;
      color: var(--text, #f1f5f9) !important;
      display: block !important;
      margin-bottom: 4px !important;
    }
    .history-meta {
      font-size: 12px !important;
      color: var(--muted, #94a3b8) !important;
    }
    .history-actions {
      display: flex !important;
      gap: 8px !important;
      align-items: center !important;
    }
    .history-actions button, .history-item button {
      padding: 7px 13px !important;
      border-radius: 9px !important;
      border: 1px solid var(--border, rgba(255,255,255,0.12)) !important;
      background: rgba(49, 95, 202, 0.12) !important;
      color: var(--text, #f1f5f9) !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      cursor: pointer !important;
    }
    .history-actions button:last-child, .history-item button:last-child {
      background: rgba(239, 68, 68, 0.12) !important;
      color: #f87171 !important;
      border-color: rgba(239, 68, 68, 0.25) !important;
    }
    /* تنسيق الجدول الزمني بالتواريخ */
    .roadmap-card {
      margin-top: 20px;
      padding: 20px;
      border-radius: 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
    }
    .roadmap-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 14px;
      font-size: 13.5px;
    }
    .roadmap-table th {
      text-align: inherit;
      padding: 10px 12px;
      background: rgba(49, 95, 202, 0.08);
      color: var(--blue);
      font-weight: 700;
      border-bottom: 1px solid var(--border);
    }
    .roadmap-table td {
      padding: 12px;
      border-bottom: 1px solid var(--border);
      vertical-align: middle;
    }
    .roadmap-table tr:last-child td {
      border-bottom: none;
    }
    .date-pill {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(49, 95, 202, 0.12);
      color: var(--blue);
      font-weight: 600;
      font-size: 12px;
      white-space: nowrap;
    }
    .step-check {
      width: 17px;
      height: 17px;
      accent-color: #10b981;
      cursor: pointer;
    }
  `;
  document.head.appendChild(enhancedStyles);

 
  let selectedLens = "balanced";

  const lenses = [
      { id: "advocate", label: "🏛️ المحامي (إقناع الطرف الآخر)", prompt: "CRITICAL INSTRUCTION: Act as a brilliant Persuasion Lawyer & Master Negotiator (المحامي). Your mission is to defend the user's idea and build an undeniable, persuasive case to convince a skeptical person (investor, partner, manager, or family member). Provide: 1) The strongest 3 logical & financial arguments, 2) How to frame the idea around the other person's self-interest, and 3) Ready-to-say sharp replies to their top 3 expected objections." },
    { id: "balanced", label: "⚖ Balanced", prompt: "" },
    { id: "devil", label: "😈 Devil's Advocate", prompt: "CRITICAL INSTRUCTION: Act as a strict Devil's Advocate. Challenge the user's assumption, expose hidden flaws, worst-case scenarios, and blind spots brutally and honestly." },
    { id: "rule10", label: "⏳ 10-10-10 Rule", prompt: "CRITICAL INSTRUCTION: Apply the 10-10-10 Rule. Explicitly analyze the consequences and emotional impact of this decision after 10 minutes, after 10 months, and after 10 years." }
  ];

  const countriesList = [
    { code: "AUTO", name: "Global / Auto-Detect", currency: "USD ($)", keywords: [] },
    { code: "EG", name: "Egypt (مصر)", currency: "EGP (جنيه مصري)", keywords: ["مصر", "القاهرة", "الاسكندرية", "الإسكندرية", "جنيه", "egypt", "cairo"] },
    { code: "SA", name: "Saudi Arabia (السعودية)", currency: "SAR (ريال سعودي)", keywords: ["السعودية", "السعوديه", "الرياض", "جدة", "الدمام", "ريال", "saudi", "ksa", "riyadh"] },
    { code: "AE", name: "UAE (الإمارات)", currency: "AED (درهم إماراتي)", keywords: ["الامارات", "الإمارات", "دبي", "ابوظبي", "أبوظبي", "درهم", "uae", "dubai"] },
    { code: "KW", name: "Kuwait (الكويت)", currency: "KWD (دينار كويتي)", keywords: ["الكويت", "دينار كويتي", "kuwait"] },
    { code: "QA", name: "Qatar (قطر)", currency: "QAR (ريال قطري)", keywords: ["قطر", "الدوحة", "qatar", "doha"] },
    { code: "JO", name: "Jordan (الأردن)", currency: "JOD (دينار أردني)", keywords: ["الاردن", "الأردن", "عمان", "jordan", "amman"] },
    { code: "MA", name: "Morocco (المغرب)", currency: "MAD (درهم مغربي)", keywords: ["المغرب", "الدار البيضاء", "الرباط", "morocco"] },
    { code: "IQ", name: "Iraq (العراق)", currency: "IQD (دينار عراقي)", keywords: ["العراق", "بغداد", "اربيل", "iraq", "baghdad"] }
  ];

  function getSavedCountry() {
    return localStorage.getItem("decide_country") || "AUTO";
  }

  function setSavedCountry(code, isAutoDetected) {
    if (!code) return;
    localStorage.setItem("decide_country", code);
    updateSidebarCountryBadge();
    if (isAutoDetected) {
      const cObj = countriesList.find(function(c) { return c.code === code; });
      if (cObj) showToast("📍 تم حفظ دولتك تلقائياً: " + cObj.name + " لتخصيص الأسعار.");
    }
  }

  function detectCountryFromText(text) {
    if (!text) return null;
    const lower = text.toLowerCase();
    for (let i = 1; i < countriesList.length; i++) {
      const c = countriesList[i];
      for (let j = 0; j < c.keywords.length; j++) {
        if (lower.includes(c.keywords[j])) {
          return c.code;
        }
      }
    }
    return null;
  }

  function showToast(msg) {
    const toast = document.createElement("div");
    toast.textContent = msg;
    toast.style.cssText = "position: fixed; bottom: 22px; right: 22px; background: #1e293b; color: #fff; border: 1px solid #315FCA; padding: 12px 18px; border-radius: 12px; font-size: 13px; z-index: 9999; box-shadow: 0 10px 25px rgba(0,0,0,0.25);";
    document.body.appendChild(toast);
    setTimeout(function() { toast.remove(); }, 4000);
  }

  function getAuthUser() {
    return JSON.parse(localStorage.getItem("decide_google_user") || "null");
  }

  function applyAuthUI() {
    const user = getAuthUser();
    const profileEl = document.getElementById("sidebarProfile");
    const avatarEl = document.getElementById("headerAvatar");
    const authBtn = document.getElementById("googleAuthSidebarBtn");

    if (user && user.name) {
      if (profileEl) profileEl.textContent = user.name;
      if (avatarEl) {
        if (user.photo) {
          avatarEl.innerHTML = "<img src='" + user.photo + "' style='width:100%;height:100%;border-radius:50%;object-fit:cover;'>";
        } else {
          avatarEl.textContent = user.name.charAt(0).toUpperCase();
        }
      }
      if (authBtn) {
        authBtn.innerHTML = "<span style='color:#10b981;'>●</span> <span>Signed in (" + user.name.split(" ")[0] + ")</span>";
      }
    } else if (authBtn) {
      authBtn.innerHTML = "<span style='font-weight:bold;color:#4285F4;'>G</span> <span>Sign in with Google</span>";
    }
  }

  const sidebarBottom = document.querySelector(".sidebar-bottom");
  const themeToggle = document.getElementById("themeToggle");

  if (sidebarBottom && themeToggle) {
    const countryBadge = document.createElement("div");
    countryBadge.id = "sidebarCountryBadge";
    countryBadge.style.cssText = "font-size: 11px; color: var(--blue); margin-bottom: 10px; padding: 6px 10px; border-radius: 8px; background: rgba(49,95,202,0.08); cursor: pointer; text-align: center;";
    countryBadge.title = "Click to change country in Settings";
    countryBadge.addEventListener("click", function() {
      const settingsLink = document.querySelector("nav a[data-nav='settings']");
      if (settingsLink) settingsLink.click();
    });
    sidebarBottom.insertBefore(countryBadge, themeToggle);

    const googleBtn = document.createElement("button");
    googleBtn.type = "button";
    googleBtn.id = "googleAuthSidebarBtn";
    googleBtn.style.cssText = "width: 100%; padding: 10px; margin-bottom: 10px; border: 1px solid var(--border); border-radius: 10px; background: var(--surface); color: var(--text); cursor: pointer; font-size: 13px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px;";
    googleBtn.addEventListener("click", handleGoogleSignInClick);
    sidebarBottom.insertBefore(googleBtn, countryBadge);
  }

  function updateSidebarCountryBadge() {
    const badge = document.getElementById("sidebarCountryBadge");
    if (!badge) return;
    const code = getSavedCountry();
    const cObj = countriesList.find(function(c) { return c.code === code; }) || countriesList[0];
    badge.textContent = "📍 " + (code === "AUTO" ? "Global Market" : cObj.name);
  }

  updateSidebarCountryBadge();
  applyAuthUI();

  function handleGoogleSignInClick() {
    const currentUser = getAuthUser();
    if (currentUser) {
      if (confirm("Signed in as " + currentUser.name + ". Do you want to sign out?")) {
        if (window.firebase) window.firebase.auth().signOut();
        localStorage.removeItem("decide_google_user");
        location.reload();
      }
      return;
    }

    if (window.firebase) {
      const provider = new window.firebase.auth.GoogleAuthProvider();
      window.firebase.auth().signInWithPopup(provider).then(function(res) {
        const u = res.user;
        localStorage.setItem("decide_google_user", JSON.stringify({
          name: u.displayName,
          email: u.email,
          photo: u.photoURL
        }));
        applyAuthUI();
        showToast("✓ Welcome, " + u.displayName + "!");
      }).catch(function(err) {
        alert("Google Sign-In Error: " + err.message);
      });
    } else {
      alert("Firebase SDK is loading, please try again in a second.");
    }
  }

  const askCard = document.getElementById("askSection");
  const problemInput = document.getElementById("problemInput");
if (askCard && problemInput) {
const lensBar = document.createElement("div");
lensBar.style.cssText = "display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; align-items: center;";
const titleSpan = document.createElement("span");
titleSpan.textContent = "Thinking Style:";
titleSpan.style.cssText = "font-size: 11px; font-weight: bold; color: var(--muted); margin-right: 4px;";
lensBar.appendChild(titleSpan);
lenses.forEach(function(lens) {
const btn = document.createElement("button");
btn.type = "button";
btn.textContent = lens.label;
btn.dataset.lens = lens.id;
btn.className = "prompt-chip lens-btn";
if (lens.id === "balanced") {
btn.style.borderColor = "var(--blue)";
btn.style.color = "var(--blue)";
btn.style.fontWeight = "bold";
}
btn.addEventListener("click", function() {
selectedLens = lens.id;
lensBar.querySelectorAll(".lens-btn").forEach(function(b) {
b.style.borderColor = "var(--border)";
b.style.color = "var(--text)";
b.style.fontWeight = "normal";
});
btn.style.borderColor = "var(--blue)";
btn.style.color = "var(--blue)";
btn.style.fontWeight = "bold";
});
lensBar.appendChild(btn);
});
askCard.insertBefore(lensBar, problemInput);
}
const catCards = document.querySelectorAll(".category-card");
catCards.forEach(function(card) {
card.addEventListener("click", function() {
catCards.forEach(function(item) { item.classList.remove("selected"); });
card.classList.add("selected");
const category = card.dataset.category;
const categoryNames = {
buying: "Buying Decisions",
business: "Business & Growth",
life: "Life Decisions",
ideas: "Ideas & Projects"
};
if (problemInput) {
problemInput.placeholder = "Describe your " + (categoryNames[category] || "") + " decision...";
problemInput.focus();
}
});
});
const originalFetch = window.fetch;
window.fetch = function(url, options) {
if (url === "/api/decide" && options && options.body) {
try {
const bodyObj = JSON.parse(options.body);
const detected = detectCountryFromText(bodyObj.problem);
if (detected && detected !== getSavedCountry()) {
setSavedCountry(detected, true);
}
const activeCode = getSavedCountry();
const activeCountry = countriesList.find(function(c) { return c.code === activeCode; });
let extraContext = "";
if (activeCountry && activeCode !== "AUTO") {
extraContext += " USER LOCATION & CURRENCY: The user is located in " + activeCountry.name + ". Always prioritize local market prices in " + activeCountry.currency + " and local availability in " + activeCountry.name + ".";
}
if (selectedLens !== "balanced") {
const activeLens = lenses.find(function(l) { return l.id === selectedLens; });
if (activeLens && activeLens.prompt) {
extraContext += " " + activeLens.prompt;
}
}
bodyObj.context = (bodyObj.context || "") + extraContext;
options.body = JSON.stringify(bodyObj);
} catch (e) {}
}
return originalFetch.apply(this, arguments);
};
function getRecommendationText() {
const recBox = resultDiv.querySelector("div[style*='16,185,129'] p");
return recBox ? recBox.textContent.trim() : "Clarity begins with one question.";
}
// 2. دالة تنسيق التواريخ وبناء الجدول الزمني للتنفيذ
function formatFutureDate(daysToAdd, isAr) {
const d = new Date();
d.setDate(d.getDate() + daysToAdd);
return d.toLocaleDateString(isAr ? "ar-EG" : "en-US", {
weekday: "short",
month: "short",
day: "numeric",
year: "numeric"
});
}
function buildTimelineTable(recText) {
const isAr = /[\u0600-\u06FF]/.test(recText);
const steps = isAr ? [
{ dayOffset: 0, label: "اليوم (البداية)", action: "تأكيد المواصفات/الشروط ومقارنة 3 عروض أو بدائل فعلية", status: "جاهز للبدء" },
{ dayOffset: 3, label: "بعد 3 أيام", action: "فحص التكاليف الخفية أو تجربة الخيار الأفضل عملياً", status: "قيد التخطيط" },
{ dayOffset: 7, label: "بعد أسبوع", action: "حسم القرار النهائي والبدء في التنفيذ الفعلي", status: "مرحلة الحسم" },
{ dayOffset: 30, label: "بعد شهر", action: "مراجعة النتائج وقياس العائد الفعلي من القرار", status: "متابعة" }
] : [
{ dayOffset: 0, label: "Today (Start)", action: "Verify exact specs/terms & compare top 3 real offers", status: "Ready" },
{ dayOffset: 3, label: "In 3 Days", action: "Audit hidden costs & test/validate the top choice", status: "Planned" },
{ dayOffset: 7, label: "In 1 Week", action: "Commit to final decision & execute action step", status: "Milestone" },
{ dayOffset: 30, label: "In 1 Month", action: "Review real-world outcome & ROI of your choice", status: "Review" }
];
const wrapper = document.createElement("div");
wrapper.id = "decisionTimelineCard";
wrapper.className = "roadmap-card";
if (isAr) wrapper.style.direction = "rtl";
let rowsHtml = "";
steps.forEach(function(st) {
const exactDate = formatFutureDate(st.dayOffset, isAr);
rowsHtml += `
📅 \({exactDate}</span><div style="font-size:11px;color:var(--muted);margin-top:3px;">\){st.label}${st.action}${st.status}`;
});
wrapper.innerHTML = `

🗓 ${isAr ? "الجدول الزمني المقترح للتنفيذ بالتواريخ" : "Action Roadmap & Target Dates"}
${isAr ? "حدّد المربعات لمتابعة تقدمك" : "Check boxes to track progress"}

${rowsHtml}

✓	${isAr ? "التاريخ المستهدف" : "Target Date"}	${isAr ? "الخطوة المطلوبة" : "Action Step"}	${isAr ? "الحالة" : "Stage"}

`;
return wrapper;
}
const resultDiv = document.getElementById("result");
if (resultDiv) {
const observer = new MutationObserver(function() {
const saveSettingsBtn = document.getElementById("saveSettingsBtn");
if (saveSettingsBtn && !document.getElementById("setCountrySelect")) {
const row = document.createElement("div");
row.className = "setting-row";
const lbl = document.createElement("label");
lbl.textContent = "Your Country / Local Currency (Auto-updated from chat)";
row.appendChild(lbl);
const sel = document.createElement("select");
sel.id = "setCountrySelect";
sel.className = "setting-input";
const currentC = getSavedCountry();
countriesList.forEach(function(c) {
const o = document.createElement("option");
o.value = c.code;
o.textContent = c.name + " — " + c.currency;
if (c.code === currentC) o.selected = true;
sel.appendChild(o);
});
row.appendChild(sel);
saveSettingsBtn.parentNode.insertBefore(row, saveSettingsBtn);
saveSettingsBtn.addEventListener("click", function() {
setSavedCountry(sel.value, false);
});
}
const printBtn = document.getElementById("printResultBtn");
if (printBtn && !document.getElementById("shareImgBtn")) {
const btnContainer = printBtn.parentNode;
btnContainer.style.flexWrap = "wrap";
const shareBtn = document.createElement("button");
shareBtn.type = "button";
shareBtn.id = "shareImgBtn";
shareBtn.className = "copy-btn";
shareBtn.textContent = "🖼 Share Card";
shareBtn.addEventListener("click", generateDecisionCardImage);
btnContainer.appendChild(shareBtn);
const waBtn = document.createElement("button");
waBtn.type = "button";
waBtn.id = "shareWaBtn";
waBtn.className = "copy-btn";
waBtn.style.borderColor = "rgba(37, 211, 102, 0.4)";
waBtn.textContent = "💬 WhatsApp";
waBtn.addEventListener("click", function() {
const recText = getRecommendationText();
const shareMsg = "✧ DECIDE Recommendation:\n\n" + recText + "\n\nTry DECIDE AI: " + window.location.origin;
window.open("whatsapp.com" + encodeURIComponent(shareMsg), "_blank");
});
btnContainer.appendChild(waBtn);
const xBtn = document.createElement("button");
xBtn.type = "button";
xBtn.id = "shareXBtn";
xBtn.className = "copy-btn";
xBtn.textContent = "𝕏 Post";
xBtn.addEventListener("click", function() {
const recText = getRecommendationText();
const shortRec = recText.length > 180 ? recText.substring(0, 177) + "..." : recText;
const tweetText = "✧ DECIDE AI Recommendation:\n" + shortRec + "\n\n";
window.open("twitter.com" + encodeURIComponent(tweetText) + "&url=" + encodeURIComponent(window.location.origin), "_blank");
});
btnContainer.appendChild(xBtn);
// حقن الجدول الزمني بالتواريخ تلقائياً أسفل التوصية
if (!document.getElementById("decisionTimelineCard")) {
const recText = getRecommendationText();
const timelineEl = buildTimelineTable(recText);
const resultCard = printBtn.closest(".card") || resultDiv;
resultCard.appendChild(timelineEl);
}
}
});
observer.observe(resultDiv, { childList: true, subtree: true });
}
function generateDecisionCardImage() {
const recText = getRecommendationText();
const isAr = /[\u0600-\u06FF]/.test(recText);
const canvas = document.createElement("canvas");
canvas.width = 900;
canvas.height = 520;
const ctx = canvas.getContext("2d");
const grad = ctx.createLinearGradient(0, 0, 900, 520);
grad.addColorStop(0, "#111827");
grad.addColorStop(1, "#1e293b");
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 900, 520);
ctx.strokeStyle = "#315FCA";
ctx.lineWidth = 3;
ctx.strokeRect(28, 28, 844, 464);
ctx.fillStyle = "#79A2FF";
ctx.font = "bold 26px Segoe UI, sans-serif";
ctx.textAlign = "left";
ctx.fillText("✧ DECIDE — AI DECISION INTELLIGENCE", 56, 78);
ctx.fillStyle = "#10b981";
ctx.font = "bold 22px Segoe UI, Tahoma, sans-serif";
ctx.textAlign = isAr ? "right" : "left";
ctx.fillText(isAr ? "التوصية النهائية:" : "Final Recommendation:", isAr ? 840 : 56, 135);
ctx.fillStyle = "#F1F5FC";
ctx.font = "22px Segoe UI, Tahoma, sans-serif";
const words = recText.split(" ");
let line = "";
let y = 180;
const maxWidth = 780;
for (let i = 0; i < words.length; i++) {
const testLine = line + words[i] + " ";
if (ctx.measureText(testLine).width > maxWidth && i > 0) {
ctx.fillText(line.trim(), isAr ? 840 : 56, y);
line = words[i] + " ";
y += 36;
if (y > 410) {
line += "...";
break;
}
} else {
line = testLine;
}
}
ctx.fillText(line.trim(), isAr ? 840 : 56, y);
ctx.fillStyle = "#9AA8BC";
ctx.font = "16px Segoe UI, sans-serif";
ctx.textAlign = "left";
ctx.fillText("Generated by DECIDE • Think Clearly. Choose Wisely.", 56, 465);
const link = document.createElement("a");
link.download = "DECIDE-Recommendation.png";
link.href = canvas.toDataURL("image/png");
link.click();
}
})();
  // تحويل قسم My Decisions إلى جدول منظم بالتواريخ والأزرار المنفصلة
  function upgradeMyDecisionsToTable() {
    if (!resultDiv) return;
    const viewButtons = resultDiv.querySelectorAll("button");
    let hasHistoryButtons = false;
    viewButtons.forEach(function(b) {
      if (b.textContent.trim() === "View Analysis") hasHistoryButtons = true;
    });

    if (!hasHistoryButtons || document.getElementById("historyProTable")) return;

    const historyData = JSON.parse(localStorage.getItem("decide_history") || "[]");
    if (!historyData.length) return;

    let rows = "";
    historyData.forEach(function(item, idx) {
      const dateStr = item.date || new Date().toLocaleDateString();
      const catStr = item.mode || "home";
      rows += `
        <tr style="border-bottom: 1px solid var(--border, rgba(255,255,255,0.08));">
          <td style="padding: 12px; white-space: nowrap;"><span class="date-pill">📅 ${dateStr}</span></td>
          <td style="padding: 12px; font-weight: 500; line-height: 1.5;">${item.problem}</td>
          <td style="padding: 12px;"><span style="padding: 3px 9px; border-radius: 8px; background: rgba(16,185,129,0.12); color: #10b981; font-size: 11px; font-weight: 600;">${catStr}</span></td>
          <td style="padding: 12px; white-space: nowrap;">
            <button type="button" class="tbl-view-btn" data-idx="${idx}" style="padding: 6px 12px; border-radius: 8px; border: 1px solid #315FCA; background: rgba(49,95,202,0.15); color: #79A2FF; font-size: 12px; font-weight: 600; cursor: pointer; margin-right: 6px;">👁 View</button>
            <button type="button" class="tbl-del-btn" data-idx="${idx}" style="padding: 6px 12px; border-radius: 8px; border: 1px solid rgba(239,68,68,0.3); background: rgba(239,68,68,0.12); color: #f87171; font-size: 12px; font-weight: 600; cursor: pointer;">🗑 Delete</button>
          </td>
        </tr>
      `;
    });

    resultDiv.innerHTML = `
      <div class="card" id="historyProTable" style="padding: 20px; border-radius: 16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <h3 style="margin:0; font-size:16px; color:var(--blue);">📋 سجل القرارات السابقة (${historyData.length})</h3>
          <span style="font-size:12px; color:var(--muted);">مرتبة بالتاريخ</span>
        </div>
        <div style="overflow-x:auto;">
          <table class="roadmap-table" style="width:100%; border-collapse:collapse;">
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>القرار / السؤال</th>
                <th>القسم</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
    `;

    // ربط أزرار العرض والحذف في الجدول الجديد
    resultDiv.querySelectorAll(".tbl-view-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        const i = Number(btn.dataset.idx);
        const target = historyData[i];
        if (!target || !target.data) return;
        const d = target.data;
        let optsHtml = (d.optionsComparison || []).map(function(o) {
          return `<div class="option-card" style="padding:14px; margin-bottom:10px; border:1px solid var(--border); border-radius:12px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
              <strong>${o.option}</strong>
              <span style="font-size:12px; color:#f59e0b;">${o.riskLevel}</span>
            </div>
            <div style="font-size:13px; color:#10b981;">✓ ${(o.pros || []).join(" • ")}</div>
            <div style="font-size:13px; color:#f87171; margin-top:4px;">✕ ${(o.cons || []).join(" • ")}</div>
          </div>`;
        }).join("");

        resultDiv.innerHTML = `
          <div class="card" style="padding:20px;">
            <button type="button" id="backToHistoryBtn" class="copy-btn" style="margin-bottom:14px;">← رجوع إلى الجدول</button>
            <h3 style="margin-top:0; color:var(--blue);">${target.problem}</h3>
            <p style="line-height:1.7;">${d.problemAnalysis || ""}</p>
            ${optsHtml}
            <div style="padding:16px; border-radius:12px; background:rgba(16,185,129,0.1); border:1px solid rgba(16,185,129,0.3); margin-top:12px;">
              <strong style="color:#10b981;">التوصية النهائية:</strong>
              <p style="margin:6px 0 0 0; line-height:1.7;">${d.finalRecommendation || ""}</p>
            </div>
          </div>
        `;
        document.getElementById("backToHistoryBtn").addEventListener("click", function() {
          const navLink = document.querySelector("nav a[data-nav='decisions']");
          if (navLink) navLink.click();
        });
      });
    });

    resultDiv.querySelectorAll(".tbl-del-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        const i = Number(btn.dataset.idx);
        historyData.splice(i, 1);
        localStorage.setItem("decide_history", JSON.stringify(historyData));
        const navLink = document.querySelector("nav a[data-nav='decisions']");
        if (navLink) navLink.click();
      });
    });
  }
  const resultDiv = document.getElementById("result");
  if (resultDiv) {

    const historyObserver = new MutationObserver(function() {
      upgradeMyDecisionsToTable();
    });
    
    historyObserver.observe(resultDiv, { childList: true, subtree: true });
  }
