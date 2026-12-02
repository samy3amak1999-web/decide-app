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
       const base = "https://" + "www.gstatic.com" + "/firebasejs/10.12.0/";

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


  let selectedLens = "balanced";

  const lenses = [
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