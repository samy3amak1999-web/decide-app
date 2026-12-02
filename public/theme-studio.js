(function() {
  const THEMES = {
    classic: {
      name: "Classic Clean",
      desc: "التصميم الهادئ الافتراضي الواضح",
      accent: "#315FCA",
      css: ``
    },
    cyber: {
      name: "Cyber Glass 3D",
      desc: "واجهة زجاجية تقنية بإضاءة نيون زرقاء",
      accent: "#38BDF8",
      css: `
        body {
          background: radial-gradient(circle at 80% 10%, rgba(56, 189, 248, 0.14), transparent 40%),
                      radial-gradient(circle at 15% 85%, rgba(99, 102, 241, 0.14), transparent 45%),
                      #050811 !important;
        }
        .sidebar {
          background: rgba(10, 15, 28, 0.78) !important;
          backdrop-filter: blur(16px) !important;
          border-right: 1px solid rgba(56, 189, 248, 0.18) !important;
        }
        .card, .category-card, .option-card, #cleanHistoryTableBox, #proConfidenceWidget, #proFollowUpBox {
          background: rgba(15, 23, 42, 0.65) !important;
          backdrop-filter: blur(14px) !important;
          border: 1px solid rgba(56, 189, 248, 0.22) !important;
          box-shadow: 0 8px 32px rgba(2, 6, 23, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
          border-radius: 18px !important;
        }
        .category-card:hover {
          border-color: #38BDF8 !important;
          box-shadow: 0 0 25px rgba(56, 189, 248, 0.25) !important;
        }
        button[type="submit"], .analyze-btn, #analyzeBtn {
          background: linear-gradient(135deg, #0284C7 0%, #4F46E5 100%) !important;
          box-shadow: 0 0 20px rgba(56, 189, 248, 0.4) !important;
          border: 1px solid rgba(125, 211, 252, 0.4) !important;
        }
        h1, h2 {
          background: linear-gradient(90deg, #F8FAFC, #7DD3FC);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `
    },
    executive: {
      name: "Executive Gold",
      desc: "طابع استشاري فاخر بلمسات ذهبية متناسقة بالكامل",
      accent: "#F59E0B",
      css: `
        :root {
          --blue: #F59E0B !important;
        }
        body {
          background: radial-gradient(circle at 85% 15%, rgba(245, 158, 11, 0.11), transparent 45%),
                      #0B0C0E !important;
        }
        .sidebar {
          background: #101216 !important;
          border-right: 1px solid rgba(245, 158, 11, 0.2) !important;
        }
        .logo-mark {
          background: linear-gradient(135deg, #F59E0B, #B45309) !important;
          color: #0B0C0E !important;
        }
        .card, .category-card, .option-card, #cleanHistoryTableBox, #proConfidenceWidget, #proFollowUpBox {
          background: #13151B !important;
          border: 1px solid rgba(245, 158, 11, 0.22) !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55) !important;
          border-radius: 14px !important;
        }
        .category-card:hover {
          border-color: #F59E0B !important;
          box-shadow: 0 8px 24px rgba(245, 158, 11, 0.2) !important;
        }
        button[type="submit"], .analyze-btn, #analyzeBtn {
          background: linear-gradient(135deg, #F59E0B 0%, #B45309 100%) !important;
          box-shadow: 0 6px 20px rgba(245, 158, 11, 0.35) !important;
          color: #0B0C0E !important;
          font-weight: 700 !important;
          border: none !important;
        }
        textarea:focus, input:focus {
          border-color: #F59E0B !important;
          box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.15) !important;
        }
        nav a.active {
          background: rgba(245, 158, 11, 0.14) !important;
          color: #FBBF24 !important;
          border-left: 3px solid #F59E0B !important;
        }
        h1, h2 {
          background: linear-gradient(90deg, #FFFBEB, #F59E0B);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
      `
    }
  };

  function getSavedSkin() {
    return localStorage.getItem("decide_ui_skin") || "classic";
  }

  function applySkin(skinKey) {
    const selected = THEMES[skinKey] || THEMES.classic;
    localStorage.setItem("decide_ui_skin", skinKey);

    let styleTag = document.getElementById("decideSkinEngineStyle");
    if (!styleTag) {
      styleTag = document.createElement("style");
      styleTag.id = "decideSkinEngineStyle";
      document.head.appendChild(styleTag);
    }
    styleTag.textContent = selected.css;

    document.querySelectorAll(".skin-choice-card").forEach(function(card) {
      const isSelected = card.dataset.skin === skinKey;
      card.style.borderColor = isSelected ? selected.accent : "rgba(255,255,255,0.12)";
      card.style.background = isSelected ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)";
      const statusDot = card.querySelector(".skin-active-badge");
      if (statusDot) statusDot.style.display = isSelected ? "inline-block" : "none";
    });
  }

  function injectSkinSelectorInSettings() {
    if (document.getElementById("themeStudioCard")) return;

    let saveBtn = document.getElementById("saveSettingsBtn");
    if (!saveBtn) {
      document.querySelectorAll("button").forEach(function(b) {
        if (b.textContent.includes("Save Preferences") || b.textContent.includes("Save Settings")) {
          saveBtn = b;
        }
      });
    }
    if (!saveBtn) return;

    const currentSkin = getSavedSkin();
    const studioBox = document.createElement("div");
    studioBox.id = "themeStudioCard";
    studioBox.style.cssText = "margin-bottom: 20px; padding: 18px; border-radius: 16px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.1);";

    let cardsHtml = "";
    Object.keys(THEMES).forEach(function(key) {
      const t = THEMES[key];
      const active = key === currentSkin;
      cardsHtml += `
        <div class="skin-choice-card" data-skin="${key}" style="cursor:pointer; padding:14px; border-radius:12px; border:2px solid ${active ? t.accent : "rgba(255,255,255,0.12)"}; background:${active ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)"}; transition: all 0.2s;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <span style="display:inline-block; width:14px; height:14px; border-radius:50%; background:${t.accent}; box-shadow:0 0 10px ${t.accent};"></span>
            <span class="skin-active-badge" style="display:${active ? "inline-block" : "none"}; font-size:11px; padding:2px 8px; border-radius:999px; background:${t.accent}; color:#000; font-weight:700;">مُفعّل</span>
          </div>
          <div style="font-weight:700; font-size:14px; color:#F1F5FC; margin-bottom:4px;">${t.name}</div>
          <div style="font-size:12px; color:#9AA8BC; line-height:1.5;">${t.desc}</div>
        </div>
      `;
    });

    studioBox.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
        <h4 style="margin:0; font-size:15px; color:#F1F5FC;">Interface Theme Studio (اختر تصميم الواجهة المفضل)</h4>
        <span style="font-size:11.5px; color:#9AA8BC;">يتغير شكل الموقع بالكامل فوراً بضغطة واحدة</span>
      </div>
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:12px;">
        ${cardsHtml}
      </div>
    `;

    const settingsCard = saveBtn.closest(".card") || saveBtn.parentNode;
    settingsCard.insertBefore(studioBox, settingsCard.firstChild);

    studioBox.querySelectorAll(".skin-choice-card").forEach(function(card) {
      card.addEventListener("click", function() {
        applySkin(card.dataset.skin);
      });
    });
  }

  applySkin(getSavedSkin());

  const obs = new MutationObserver(function() {
    injectSkinSelectorInSettings();
  });
  obs.observe(document.body, { childList: true, subtree: true });
  injectSkinSelectorInSettings();

  const lensesStyleTag = document.createElement("style");
  lensesStyleTag.id = "lensesDynamicStyle";
  lensesStyleTag.textContent = `
    body.advocate-mode-active {
      background: radial-gradient(circle at 80% 15%, rgba(16, 185, 129, 0.15), transparent 45%),
                  radial-gradient(circle at 15% 85%, rgba(37, 99, 235, 0.16), transparent 45%),
                  #050C12 !important;
      transition: background 0.45s ease !important;
    }
    body.advocate-mode-active .sidebar {
      background: #08121B !important;
      border-right: 1px solid rgba(16, 185, 129, 0.28) !important;
    }
    body.advocate-mode-active .logo-mark {
      background: linear-gradient(135deg, #10B981, #2563EB) !important;
      box-shadow: 0 0 15px rgba(16, 185, 129, 0.45) !important;
    }
    body.advocate-mode-active .card,
    body.advocate-mode-active .option-card,
    body.advocate-mode-active #proConfidenceWidget,
    body.advocate-mode-active #proFollowUpBox {
      background: rgba(10, 22, 32, 0.85) !important;
      border: 1px solid rgba(16, 185, 129, 0.32) !important;
      box-shadow: 0 10px 30px rgba(16, 185, 129, 0.12) !important;
    }
    body.advocate-mode-active textarea {
      border-color: rgba(16, 185, 129, 0.55) !important;
      box-shadow: 0 0 18px rgba(16, 185, 129, 0.15) !important;
    }
    body.advocate-mode-active button[type="submit"],
    body.advocate-mode-active .analyze-btn,
    body.advocate-mode-active #analyzeBtn {
      background: linear-gradient(135deg, #059669 0%, #2563EB 100%) !important;
      box-shadow: 0 6px 22px rgba(16, 185, 129, 0.4) !important;
      color: #ECFDF5 !important;
      border: 1px solid rgba(52, 211, 153, 0.4) !important;
    }
    body.advocate-mode-active h1,
    body.advocate-mode-active h2 {
      background: linear-gradient(90deg, #ECFDF5, #6EE7B7, #93C5FD) !important;
      -webkit-background-clip: text !important;
      -webkit-text-fill-color: transparent !important;
    }

    body.devil-mode-active {
      background: radial-gradient(circle at 80% 15%, rgba(239, 68, 68, 0.16), transparent 45%),
radial-gradient(circle at 15% 85%, rgba(153, 27, 27, 0.18), transparent 45%),
#090507 !important;
transition: background 0.45s ease !important;
}
body.devil-mode-active .sidebar {
background: #11080B !important;
border-right: 1px solid rgba(239, 68, 68, 0.28) !important;
}
body.devil-mode-active .logo-mark {
background: linear-gradient(135deg, #EF4444, #991B1B) !important;
box-shadow: 0 0 15px rgba(239, 68, 68, 0.5) !important;
}
body.devil-mode-active .card,
body.devil-mode-active .option-card,
body.devil-mode-active #proConfidenceWidget,
body.devil-mode-active #proFollowUpBox {
background: rgba(24, 10, 14, 0.85) !important;
border: 1px solid rgba(239, 68, 68, 0.35) !important;
box-shadow: 0 10px 30px rgba(220, 38, 38, 0.14) !important;
}
body.devil-mode-active textarea {
border-color: rgba(239, 68, 68, 0.55) !important;
box-shadow: 0 0 18px rgba(239, 68, 68, 0.15) !important;
}
body.devil-mode-active button[type="submit"],
body.devil-mode-active .analyze-btn,
body.devil-mode-active #analyzeBtn {
background: linear-gradient(135deg, #DC2626 0%, #7F1D1D 100%) !important;
box-shadow: 0 6px 22px rgba(220, 38, 38, 0.45) !important;
color: #FEF2F2 !important;
border: 1px solid rgba(248, 113, 113, 0.4) !important;
}
body.devil-mode-active h1,
body.devil-mode-active h2 {
background: linear-gradient(90deg, #FEF2F2, #F87171) !important;
-webkit-background-clip: text !important;
-webkit-text-fill-color: transparent !important;
}
body.zen-mode-active {
background: radial-gradient(circle at 80% 15%, rgba(139, 92, 246, 0.16), transparent 45%),
radial-gradient(circle at 15% 85%, rgba(20, 184, 166, 0.14), transparent 45%),
#080711 !important;
transition: background 0.45s ease !important;
}
body.zen-mode-active .sidebar {
background: #0D0B18 !important;
border-right: 1px solid rgba(139, 92, 246, 0.25) !important;
}
body.zen-mode-active .logo-mark {
background: linear-gradient(135deg, #8B5CF6, #14B8A6) !important;
box-shadow: 0 0 15px rgba(139, 92, 246, 0.45) !important;
}
body.zen-mode-active .card,
body.zen-mode-active .option-card,
body.zen-mode-active #proConfidenceWidget,
body.zen-mode-active #proFollowUpBox {
background: rgba(17, 14, 32, 0.82) !important;
backdrop-filter: blur(14px) !important;
border: 1px solid rgba(139, 92, 246, 0.3) !important;
box-shadow: 0 10px 30px rgba(139, 92, 246, 0.12) !important;
}
body.zen-mode-active textarea {
border-color: rgba(139, 92, 246, 0.5) !important;
box-shadow: 0 0 18px rgba(139, 92, 246, 0.15) !important;
}
body.zen-mode-active button[type="submit"],
body.zen-mode-active .analyze-btn,
body.zen-mode-active #analyzeBtn {
background: linear-gradient(135deg, #7C3AED 0%, #0D9488 100%) !important;
box-shadow: 0 6px 22px rgba(124, 58, 237, 0.4) !important;
color: #F5F3FF !important;
border: 1px solid rgba(167, 139, 250, 0.4) !important;
}
body.zen-mode-active h1,
body.zen-mode-active h2 {
background: linear-gradient(90deg, #F5F3FF, #C4B5FD, #5EEAD4) !important;
-webkit-background-clip: text !important;
-webkit-text-fill-color: transparent !important;
}
`;
document.head.appendChild(lensesStyleTag);
document.addEventListener("click", function(e) {
const lensBtn = e.target.closest(".lens-btn");
if (!lensBtn) return;
const lens = lensBtn.dataset.lens;
const problemInput = document.getElementById("problemInput");
let lensBanner = document.getElementById("lensDynamicBanner");
document.body.classList.remove("advocate-mode-active", "devil-mode-active", "zen-mode-active");
if (lensBanner) lensBanner.remove();
if (lens === "advocate") {
document.body.classList.add("advocate-mode-active");
if (problemInput) {
problemInput.placeholder = "اكتب فكرتك ومن هو الشخص الذي تريد إقناعه (مثلاً: شريكي، مديري، مستثمر، والدي)...";
lensBanner = document.createElement("div");
lensBanner.id = "lensDynamicBanner";
lensBanner.style.cssText = "margin: 10px 0; padding: 10px 14px; border-radius: 10px; background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(16, 185, 129, 0.4); color: #6EE7B7; font-size: 12.5px; font-weight: 600; direction: rtl;";
lensBanner.textContent = "🏛️ وضع المحامي مُفعّل: سأبني لك أقوى مرافعة وحجج مقنعة مع الرد الجاهز على اعتراضات الطرف الآخر.";
problemInput.parentNode.insertBefore(lensBanner, problemInput);
}
} else if (lens === "devil") {
document.body.classList.add("devil-mode-active");
if (problemInput) {
lensBanner = document.createElement("div");
lensBanner.id = "lensDynamicBanner";
lensBanner.style.cssText = "margin: 10px 0; padding: 10px 14px; border-radius: 10px; background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(239, 68, 68, 0.4); color: #FCA5A5; font-size: 12.5px; font-weight: 600; direction: rtl;";
lensBanner.textContent = "⚠️ وضع محامي الشيطان مُفعّل: استعد لكشف العيوب الخفية وأسوأ السيناريوهات بصراحة تامة.";
problemInput.parentNode.insertBefore(lensBanner, problemInput);
}
} else if (lens === "rule10") {
document.body.classList.add("zen-mode-active");
if (problemInput) {
lensBanner = document.createElement("div");
lensBanner.id = "lensDynamicBanner";
lensBanner.style.cssText = "margin: 10px 0; padding: 10px 14px; border-radius: 10px; background: rgba(139, 92, 246, 0.14); border: 1px solid rgba(139, 92, 246, 0.4); color: #DDD6FE; font-size: 12.5px; font-weight: 600; direction: rtl;";
lensBanner.textContent = "🧘 وضع التأمل الزمني (10-10-10): افصل مشاعرك اللحظية وانظر لأثر قرارك بعد 10 دقائق، 10 أشهر، و10 سنوات.";
problemInput.parentNode.insertBefore(lensBanner, problemInput);
}
}
});
})();