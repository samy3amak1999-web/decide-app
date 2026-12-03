(function() {
  // 1. أيقونة التبويب (SVG Favicon)
  if (!document.querySelector("link[rel*='icon']")) {
    const svgIcon = `<svg xmlns="http://w3.org" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#315FCA"/><stop offset="100%" stop-color="#6366F1"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Segoe UI, sans-serif" font-weight="bold" font-size="36">D</text></svg>`;
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.href = "data:image/svg+xml," + encodeURIComponent(svgIcon);
    document.head.appendChild(link);
  }

  // 2. المؤثرات البصرية ووضع التركيز
  const fxStyles = document.createElement("style");
  fxStyles.textContent = `
    .card, .category-card, .option-card { position: relative; overflow: hidden; }
    .card::before, .category-card::before, .option-card::before {
      content: ""; position: absolute; inset: 0;
      background: radial-gradient(450px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(121, 162, 255, 0.08), transparent 45%);
      opacity: 0; transition: opacity 0.3s ease; pointer-events: none; z-index: 0;
    }
    .card:hover::before, .category-card:hover::before, .option-card:hover::before { opacity: 1; }
    @keyframes decideSlideUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
    #result > div, .option-card, #proConfidenceWidget, #decisionTimelineCard { animation: decideSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    body.decide-focus-mode .sidebar { display: none !important; }
    body.decide-focus-mode .main, body.decide-focus-mode main { margin: 0 auto !important; max-width: 920px !important; padding-top: 20px !important; }
    body.decide-focus-mode .categories-grid, body.decide-focus-mode .explore-section { display: none !important; }
    @keyframes pulseDot { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.4); opacity: 0.4; } }
    .thinking-pulse-dot { display: inline-block; width: 9px; height: 9px; border-radius: 50%; background: #38BDF8; animation: pulseDot 1.2s infinite ease-in-out; }
  `;
  document.head.appendChild(fxStyles);

  document.addEventListener("mousemove", function(e) {
    const card = e.target.closest(".card, .category-card, .option-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", (e.clientX - rect.left) + "px");
    card.style.setProperty("--mouse-y", (e.clientY - rect.top) + "px");
  });

  // 3. زر وضع التركيز (Focus Mode)
  const headerRight = document.querySelector(".header-actions, .topbar-right, header");
  if (headerRight && !document.getElementById("focusModeToggleBtn")) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "focusModeToggleBtn";
    btn.style.cssText = "padding: 6px 12px; border-radius: 999px; border: 1px solid rgba(121,162,255,0.28); background: rgba(49,95,202,0.12); color: #93C5FD; font-size: 12px; font-weight: 600; cursor: pointer; margin-right: 10px; display: inline-flex; align-items: center; gap: 6px;";
    btn.innerHTML = `<span>Focus Mode</span>`;
    btn.addEventListener("click", function() {
      const active = document.body.classList.toggle("decide-focus-mode");
      btn.style.background = active ? "#315FCA" : "rgba(49,95,202,0.12)";
      btn.style.color = active ? "#ffffff" : "#93C5FD";
      btn.querySelector("span").textContent = active ? "Exit Focus" : "Focus Mode";
    });
    headerRight.insertBefore(btn, headerRight.firstChild);
  }

     // 4. النزول لمرة واحدة فقط عند كل ضغطة على زر Analyze في حال وجود خطأ أحمر
  let allowErrorScroll = false;

  function scrollToElementClean(el) {
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    document.querySelectorAll("div, main, section").forEach(function(container) {
      if (container.scrollHeight > container.clientHeight) {
        const containerTop = container.getBoundingClientRect().top;
        const elTop = el.getBoundingClientRect().top;
        container.scrollBy({ top: elTop - containerTop - 120, behavior: "smooth" });
      }
    });
  }

  function triggerErrorScrollCheck() {
    allowErrorScroll = true;
    let checks = 0;
    const poll = setInterval(function() {
      checks++;
      if (!allowErrorScroll || checks > 15) {
        clearInterval(poll);
        allowErrorScroll = false;
        return;
      }

      const elements = document.querySelectorAll("p, span, div, small");
      for (let i = 0; i < elements.length; i++) {
        const el = elements[i];
        if (el.children.length > 0 || el.offsetParent === null) continue;
        const txt = el.textContent.trim();
        if (txt.length < 4 || txt.length > 160) continue;

        const color = window.getComputedStyle(el).color;
        if (color.startsWith("rgb")) {
          const rgb = color.match(/\d+/g);
          if (rgb && parseInt(rgb[0]) > 180 && parseInt(rgb[1]) < 140 && parseInt(rgb[2]) < 140) {
            allowErrorScroll = false; // إغلاق القفل فوراً حتى لا يسحبك للأسفل عندما تصعد
            clearInterval(poll);
            scrollToElementClean(el);
            break;
          }
        }
      }
    }, 80);
  }

  document.addEventListener("click", function(e) {
    if (e.target.closest("button, [type='submit'], #analyzeBtn, .analyze-btn")) {
      triggerErrorScrollCheck();
    }
  }, true);

  document.addEventListener("submit", function() {
    triggerErrorScrollCheck();
  }, true);



  // 5. شاشة التفكير الحي + الحالة الثانية: النزول بعد ظهور الإجابة الفعلية
  let thinkingTimer = null;
  const origFetch = window.fetch;
  window.fetch = function(url, options) {
    if (url === "/api/decide" && options && options.body) {
      let isFollowUp = false;
      try { isFollowUp = JSON.parse(options.body).isFollowUp; } catch (e) {}
      const resultDiv = document.getElementById("result");
      if (resultDiv && !isFollowUp) {
        const steps = ["فحص المعطيات ومقارنة الخيارات...", "تقييم المخاطر وحساب التكاليف...", "صياغة التوصية النهائية الحاسمة..."];
        let stepIdx = 0;
        resultDiv.innerHTML = `
          <div class="card" style="padding: 22px; border-radius: 16px; border: 1px solid rgba(56,189,248,0.3); background: rgba(15,23,42,0.75); direction: rtl;">
            <div style="display:flex; align-items:center; gap:10px; margin-bottom:8px;">
              <span class="thinking-pulse-dot"></span>
              <strong style="color:#7DD3FC; font-size:14.5px;">المستشار الذكي يحلل قرارك الآن...</strong>
            </div>
            <div id="liveThinkingStepText" style="color:#CBD5E1; font-size:13.5px; padding-right:19px;">${steps[0]}</div>
          </div>`;
        clearInterval(thinkingTimer);
        thinkingTimer = setInterval(function() {
          stepIdx = (stepIdx + 1) % steps.length;
          const el = document.getElementById("liveThinkingStepText");
          if (el) el.textContent = steps[stepIdx];
        }, 1600);
      }
    }

    return origFetch.apply(this, arguments).then(function(response) {
      if (url === "/api/decide") {
        clearInterval(thinkingTimer);
        
        if (response.status === 502 || response.status === 503 || response.status === 504) {
          const resultDiv = document.getElementById("result");
          if (resultDiv) {
            let secondsLeft = 25;
            resultDiv.innerHTML = `
              <div class="card" style="padding: 22px; border-radius: 16px; border: 1px solid rgba(245, 158, 11, 0.35); background: rgba(24, 18, 10, 0.85); direction: rtl; text-align: center;">
                <div style="font-size: 15px; font-weight: 700; color: #FBBF24; margin-bottom: 8px;">⏳ جاري تجهيز وتنشيط محرك المستشار الذكي...</div>
                <p style="color: #E2E8F0; font-size: 13.5px; margin: 0 0 12px 0;">الخادم يستيقظ الآن؛ سيتم تحليل سؤالك تلقائياً خلال <strong id="wakeCountdown" style="color: #FBBF24;">${secondsLeft}</strong> ثانية.</p>
                <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.1); border-radius: 999px; overflow: hidden;">
                  <div id="wakeProgressBar" style="width: 0%; height: 100%; background: linear-gradient(90deg, #F59E0B, #10B981); transition: width 1s linear;"></div>
                </div>
              </div>`;
            scrollToElementClean(resultDiv);
            const timer = setInterval(function() {
              secondsLeft--;
              const c = document.getElementById("wakeCountdown");
              const b = document.getElementById("wakeProgressBar");
              if (c) c.textContent = Math.max(0, secondsLeft);
              if (b) b.style.width = (((25 - secondsLeft) / 25) * 100) + "%";
              if (secondsLeft <= 0) {
                clearInterval(timer);
                const btn = document.querySelector("button[type='submit'], #analyzeBtn, .analyze-btn");
                if (btn) btn.click();
              }
            }, 1000);
          }
          return new Response(JSON.stringify({ silentWake: true }), { status: 200, headers: { "Content-Type": "application/json" } });
        }

        // الحالة الثانية: النزول بهدوء إلى بداية الإجابة بعد ظهورها بالكامل
        if (response.ok) {
          setTimeout(function() {
            const resDiv = document.getElementById("result");
            if (resDiv) {
              resDiv.scrollIntoView({ behavior: "smooth", block: "start" });
              document.querySelectorAll("div, main, section").forEach(function(container) {
                if (container.scrollHeight > container.clientHeight) {
                  const containerTop = container.getBoundingClientRect().top;
                  const elTop = resDiv.getBoundingClientRect().top;
                  container.scrollBy({ top: elTop - containerTop - 30, behavior: "smooth" });
                }
              });
            }
          }, 400);
        }
      }
      return response;
    });
  };
})();
