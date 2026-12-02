(function() {
  // 1. إضافة أيقونة التبويب الاحترافية (SVG Favicon) وإلغاء خطأ 404 نهائياً
  if (!document.querySelector("link[rel*='icon']")) {
    const svgIcon = `<svg xmlns="http://w3.org" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#315FCA"/><stop offset="100%" stop-color="#6366F1"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, sans-serif" font-weight="bold" font-size="36">D</text></svg>`;
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.href = "data:image/svg+xml," + encodeURIComponent(svgIcon);
    document.head.appendChild(link);
  }

  // 2. حقن المؤثرات البصرية: Spotlight + Smooth Reveal + Focus Mode + Thinking Pulse
  const fxStyles = document.createElement("style");
  fxStyles.textContent = `
    /* إضاءة تتبع حركة الماوس فوق البطاقات */
    .card, .category-card, .option-card {
      position: relative;
      overflow: hidden;
    }
    .card::before, .category-card::before, .option-card::before {
      content: "";
      position: absolute;
      inset: 0;
      background: radial-gradient(450px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(121, 162, 255, 0.08), transparent 45%);
      opacity: 0;
      transition: opacity 0.3s ease;
      pointer-events: none;
      z-index: 0;
    }
    .card:hover::before, .category-card:hover::before, .option-card:hover::before {
      opacity: 1;
    }

    /* حركة ظهور انسيابية للنتائج */
    @keyframes decideSlideUp {
      from { opacity: 0; transform: translateY(14px); }
      to { opacity: 1; transform: translateY(0); }
    }
    #result > div, .option-card, #proConfidenceWidget, #decisionTimelineCard {
      animation: decideSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    /* وضع التركيز الكامل (Focus Mode) */
    body.decide-focus-mode .sidebar {
      display: none !important;
    }
    body.decide-focus-mode .main,
    body.decide-focus-mode main {
      margin-left: 0 !important;
      max-width: 920px !important;
      margin: 0 auto !important;
      padding-top: 20px !important;
    }
    body.decide-focus-mode .categories-grid,
    body.decide-focus-mode .explore-section {
      display: none !important;
    }

    /* نبض شاشة التفكير الحي */
    @keyframes pulseDot {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.4); opacity: 0.4; }
    }
    .thinking-pulse-dot {
      display: inline-block;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: #38BDF8;
      animation: pulseDot 1.2s infinite ease-in-out;
    }
  `;
  document.head.appendChild(fxStyles);

  // تتبع إحداثيات الماوس لكل بطاقة لتشغيل إضاءة Spotlight
  document.addEventListener("mousemove", function(e) {
    const card = e.target.closest(".card, .category-card, .option-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", (e.clientX - rect.left) + "px");
    card.style.setProperty("--mouse-y", (e.clientY - rect.top) + "px");
  });

  // 3. زر وضع التركيز الكامل (Focus Mode) في شريط الهيدر العلوي
  function injectFocusModeButton() {
    if (document.getElementById("focusModeToggleBtn")) return;
    const headerRight = document.querySelector(".header-actions, .topbar-right, header");
    if (!headerRight) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "focusModeToggleBtn";
    btn.title = "Toggle distraction-free reading mode";
    btn.style.cssText = "padding: 6px 12px; border-radius: 999px; border: 1px solid rgba(121,162,255,0.28); background: rgba(49,95,202,0.12); color: #93C5FD; font-size: 12px; font-weight: 600; cursor: pointer; margin-right: 10px; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s;";
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg><span>Focus Mode</span>`;

    btn.addEventListener("click", function() {
      const active = document.body.classList.toggle("decide-focus-mode");
      btn.style.background = active ? "#315FCA" : "rgba(49,95,202,0.12)";
      btn.style.color = active ? "#ffffff" : "#93C5FD";
      btn.querySelector("span").textContent = active ? "Exit Focus" : "Focus Mode";
    });

    headerRight.insertBefore(btn, headerRight.firstChild);
  }
  injectFocusModeButton();

  // 4. شاشة تفكير المستشار الذكي المتحركة أثناء انتظار رد الـ API
  let thinkingTimer = null;
  const origFetch = window.fetch;
  window.fetch = function(url, options) {
    if (url === "/api/decide" && options && options.body) {
      let isFollowUp = false;
      try { isFollowUp = JSON.parse(options.body).isFollowUp; } catch (e) {}

      const resultDiv = document.getElementById("result");
      if (resultDiv && !isFollowUp) {
        const steps = [
          "فحص المعطيات ومقارنة الخيارات المتاحة...",
          "تقييم المخاطر الخفية وحساب التكاليف والعائد...",
          "صياغة التوصية النهائية الحاسمة وخطة التنفيذ..."
        ];
        let stepIdx = 0;

        resultDiv.innerHTML = `
          <div class="card" style="padding: 24px; border-radius: 16px; border: 1px solid rgba(56,189,248,0.3); background: rgba(15,23,42,0.75); direction: rtl;">
            <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
              <span class="thinking-pulse-dot"></span>
              <strong style="color:#7DD3FC; font-size:14.5px;">المستشار الذكي يحلل قرارك الآن...</strong>
            </div>
            <div id="liveThinkingStepText" style="color:#CBD5E1; font-size:13.5px; padding-right:19px;">${steps[0]}</div>
          </div>
        `;

        clearInterval(thinkingTimer);
        thinkingTimer = setInterval(function() {
          stepIdx = (stepIdx + 1) % steps.length;
          const el = document.getElementById("liveThinkingStepText");
          if (el) el.textContent = steps[stepIdx];
        }, 1600);
      }
    }

    return origFetch.apply(this, arguments).finally(function() {
      if (url === "/api/decide") {
        clearInterval(thinkingTimer);
      }
    });
  };
    // تمرير الشاشة تلقائياً بنعومة نحو النتيجة فور ظهورها
  const autoScrollResultDiv = document.getElementById("result");
  if (autoScrollResultDiv) {
    const scrollObserver = new MutationObserver(function() {
      if (document.getElementById("printResultBtn") && !autoScrollResultDiv.dataset.scrolled) {
        autoScrollResultDiv.dataset.scrolled = "true";
        setTimeout(function() {
          autoScrollResultDiv.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      } else if (!document.getElementById("printResultBtn")) {
        delete autoScrollResultDiv.dataset.scrolled;
      }
    });
    scrollObserver.observe(autoScrollResultDiv, { childList: true, subtree: true });
  }

  
})();
