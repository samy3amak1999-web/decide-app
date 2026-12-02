(function() {
  const DEFAULT_PREFS = {
    tone: "detailed",
    lang: "auto",
    riskProfile: "balanced",
    fontSize: "medium",
    autoSave: true,
    soundAlert: true
  };

  function getPrefs() {
    try {
      return Object.assign({}, DEFAULT_PREFS, JSON.parse(localStorage.getItem("decide_pro_prefs") || "{}"));
    } catch (e) {
      return DEFAULT_PREFS;
    }
  }

  function savePrefs(newPrefs) {
    localStorage.setItem("decide_pro_prefs", JSON.stringify(newPrefs));
    applyVisualPrefs(newPrefs);
  }

  function applyVisualPrefs(prefs) {
    const sizes = { small: "13px", medium: "15px", large: "17.5px" };
    document.documentElement.style.setProperty("--decide-font-size", sizes[prefs.fontSize] || "15px");
    let styleEl = document.getElementById("proFontSizeStyle");
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "proFontSizeStyle";
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
      #result p, #result li, #result td, #problemInput {
        font-size: var(--decide-font-size, 15px) !important;
      }
    `;
  }

  function playSoftChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch (e) {}
  }

  const origFetch = window.fetch;
  window.fetch = function(url, options) {
    const prefs = getPrefs();
    if (url === "/api/decide" && options && options.body) {
      try {
        const bodyObj = JSON.parse(options.body);
        let rules = "";

        if (prefs.tone === "concise") {
          rules += " OUTPUT STYLE: Be ultra-concise and executive. Give bullet points and a direct verdict in maximum 3-4 short lines.";
        } else {
          rules += " OUTPUT STYLE: Provide a deep, detailed analytical breakdown with concrete numbers and examples.";
        }

        if (prefs.lang === "ar") {
          rules += " OUTPUT LANGUAGE: Always respond in clear Arabic regardless of the input language.";
        } else if (prefs.lang === "en") {
          rules += " OUTPUT LANGUAGE: Always respond in clear English regardless of the input language.";
        }

        if (prefs.riskProfile === "conservative") {
          rules += " RISK PROFILE: The user is risk-averse/conservative. Prioritize capital protection, safety, and lowest risk options.";
        } else if (prefs.riskProfile === "aggressive") {
          rules += " RISK PROFILE: The user prefers high-growth/bold moves. Prioritize maximum ROI and speed even with higher calculated risk.";
        }

        bodyObj.context = (bodyObj.context || "") + rules;
        options.body = JSON.stringify(bodyObj);
      } catch (e) {}
    }

    return origFetch.apply(this, arguments).then(function(res) {
      if (url === "/api/decide" && res.ok) {
        const currentPrefs = getPrefs();
        if (currentPrefs.soundAlert) playSoftChime();
        if (!currentPrefs.autoSave) {
          setTimeout(function() {
            const hist = JSON.parse(localStorage.getItem("decide_history") || "[]");
            if (hist.length > 0) {
              hist.shift();
              localStorage.setItem("decide_history", JSON.stringify(hist));
            }
          }, 500);
        }
      }
      return res;
    });
  };

  function injectProSettingsUI() {
    if (document.getElementById("proSettingsAccordion")) return;

    let saveBtn = document.getElementById("saveSettingsBtn");
    if (!saveBtn) {
      document.querySelectorAll("button").forEach(function(b) {
        if (b.textContent.includes("Save Preferences") || b.textContent.includes("Save Settings")) {
          saveBtn = b;
        }
      });
    }
    if (!saveBtn) return;

    const prefs = getPrefs();
    const container = document.createElement("div");
    container.id = "proSettingsAccordion";
    container.style.cssText = "margin: 20px 0; display: flex; flex-direction: column; gap: 16px; border-top: 1px solid var(--border, rgba(255,255,255,0.1)); padding-top: 20px;";

    container.innerHTML = `
      <div style="background: rgba(49, 95, 202, 0.06); border: 1px solid rgba(49, 95, 202, 0.2); border-radius: 14px; padding: 16px;">
        <h4 style="margin: 0 0 14px 0; font-size: 14px; color: #79A2FF; display: flex; align-items: center; gap: 8px;">
          🧠 AI Advisor Preferences (تخصيص المستشار الذكي)
        </h4>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px;">
          <div>
            <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:6px;">Response Style (أسلوب الرد)</label>
            <select id="prefTone" class="setting-input" style="width:100%;">
              <option value="detailed" ${prefs.tone === "detailed" ? "selected" : ""}>📊 مفصّل وتحليلي (Deep Dive)</option>
              <option value="concise" ${prefs.tone === "concise" ? "selected" : ""}>⚡ مختصر وحاسم (Executive Summary)</option>
            </select>
          </div>
          <div>
            <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:6px;">Preferred Language (لغة الرد)</label>
            <select id="prefLang" class="setting-input" style="width:100%;">
              <option value="auto" ${prefs.lang === "auto" ? "selected" : ""}>🌐 تلقائي حسب لغة السؤال (Auto)</option>
              <option value="ar" ${prefs.lang === "ar" ? "selected" : ""}>🇸🇦 العربية دائماً (Arabic)</option>
              <option value="en" ${prefs.lang === "en" ? "selected" : ""}>🇺🇸 الإنجليزية دائماً (English)</option>
            </select>
          </div>
          <div>
            <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:6px;">Risk Tolerance (مستوى المخاطرة)</label>
            <select id="prefRisk" class="setting-input" style="width:100%;">
              <option value="balanced" ${prefs.riskProfile === "balanced" ? "selected" : ""}>⚖ متوازن (Balanced)</option>
              <option value="conservative" ${prefs.riskProfile === "conservative" ? "selected" : ""}>🛡 متحفظ وآمن (Conservative)</option>
              <option value="aggressive" ${prefs.riskProfile === "aggressive" ? "selected" : ""}>🚀 مغامر وعالي العائد (Growth)</option>
            </select>
          </div>
        </div>
      </div>

      <div style="background: rgba(255, 255, 255, 0.02); border: 1px solid var(--border, rgba(255,255,255,0.08)); border-radius: 14px; padding: 16px;">
        <h4 style="margin: 0 0 14px 0; font-size: 14px; color: var(--text); display: flex; align-items: center; gap: 8px;">
          🎨 Display & Notifications (القراءة والتنبيهات)
        </h4>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; align-items: center;">
          <div>
            <label style="display:block; font-size:12px; color:var(--muted); margin-bottom:6px;">Reading Font Size (حجم الخط)</label>
            <select id="prefFontSize" class="setting-input" style="width:100%;">
              <option value="small" ${prefs.fontSize === "small" ? "selected" : ""}>صغير (Compact)</option>
              <option value="medium" ${prefs.fontSize === "medium" ? "selected" : ""}>متوسط - افتراضي (Medium)</option>
              <option value="large" ${prefs.fontSize === "large" ? "selected" : ""}>كبير ومريح للعين (Large)</option>
            </select>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px; padding-top:14px;">
            <label style="display:flex; align-items:center; gap:8px; font-size:13px; cursor:pointer;">
              <input type="checkbox" id="prefSoundAlert" ${prefs.soundAlert ? "checked" : ""} style="width:16px; height:16px; accent-color:#315FCA;">
              <span>🔔 صوت تنبيه هادئ عند انتهاء التحليل</span>
            </label>
            <label style="display:flex; align-items:center; gap:8px; font-size:13px; cursor:pointer;">
              <input type="checkbox" id="prefAutoSave" ${prefs.autoSave ? "checked" : ""} style="width:16px; height:16px; accent-color:#10b981;">
              <span>💾 حفظ القرارات تلقائياً في السجل</span>
            </label>
          </div>
        </div>
      </div>

      <div style="background: rgba(239, 68, 68, 0.05); border: 1px solid rgba(239, 68, 68, 0.2); border-radius: 14px; padding: 16px;">
        <h4 style="margin: 0 0 12px 0; font-size: 14px; color: #FCA5A5; display: flex; align-items: center; gap: 8px;">
          🔒 Privacy & Data Management (الخصوصية والنسخ الاحتياطي)
        </h4>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button type="button" id="exportBackupBtn" style="padding: 8px 14px; border-radius: 9px; border: 1px solid #315FCA; background: rgba(49,95,202,0.15); color: #93C5FD; font-size: 12.5px; font-weight: 600; cursor: pointer;">
            📥 تصدير نسخة احتياطية (JSON)
          </button>
          <button type="button" id="clearAllDataBtn" style="padding: 8px 14px; border-radius: 9px; border: 1px solid rgba(239,68,68,0.4); background: rgba(239,68,68,0.15); color: #FCA5A5; font-size: 12.5px; font-weight: 600; cursor: pointer;">
            🗑 مسح كل سجل القرارات نهائياً
          </button>
        </div>
      </div>
    `;

    saveBtn.parentNode.insertBefore(container, saveBtn);

    saveBtn.addEventListener("click", function() {
      const updated = {
        tone: document.getElementById("prefTone").value,
        lang: document.getElementById("prefLang").value,
riskProfile: document.getElementById("prefRisk").value,
fontSize: document.getElementById("prefFontSize").value,
soundAlert: document.getElementById("prefSoundAlert").checked,
autoSave: document.getElementById("prefAutoSave").checked
};
savePrefs(updated);
});
document.getElementById("exportBackupBtn").addEventListener("click", function() {
const dataStr = localStorage.getItem("decide_history") || "[]";
const blob = new Blob([dataStr], { type: "application/json" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = "DECIDE-Backup-" + new Date().toISOString().slice(0, 10) + ".json";
a.click();
});
document.getElementById("clearAllDataBtn").addEventListener("click", function() {
if (confirm("هل أنت متأكد من مسح جميع القرارات المحفوظة في السجل نهائياً؟")) {
localStorage.removeItem("decide_history");
alert("✓ تم مسح سجل القرارات بنجاح.");
}
});
}
applyVisualPrefs(getPrefs());
const bodyObs = new MutationObserver(function() {
injectProSettingsUI();
});
bodyObs.observe(document.body, { childList: true, subtree: true });
injectProSettingsUI();
})();