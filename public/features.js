(function() {
  let selectedLens = "balanced";

  const lenses = [
    { id: "balanced", label: "⚖ Balanced", prompt: "" },
    { id: "devil", label: "😈 Devil's Advocate", prompt: "CRITICAL INSTRUCTION: Act as a strict Devil's Advocate. Challenge the user's assumption, expose hidden flaws, worst-case scenarios, and blind spots brutally and honestly." },
    { id: "rule10", label: "⏳ 10-10-10 Rule", prompt: "CRITICAL INSTRUCTION: Apply the 10-10-10 Rule. Explicitly analyze the consequences and emotional impact of this decision after 10 minutes, after 10 months, and after 10 years." }
  ];

  // إضافة شريط عدسات التفكير فوق مربع النص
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

  // حقن تعليمات العدسة المختارة في طلبات الـ API تلقائياً
  const originalFetch = window.fetch;
  window.fetch = function(url, options) {
    if (url === "/api/decide" && options && options.body && selectedLens !== "balanced") {
      try {
        const bodyObj = JSON.parse(options.body);
        const activeLens = lenses.find(function(l) { return l.id === selectedLens; });
        if (activeLens && activeLens.prompt) {
          bodyObj.context = (bodyObj.context || "") + " " + activeLens.prompt;
          options.body = JSON.stringify(bodyObj);
        }
      } catch (e) {}
    }
    return originalFetch.apply(this, arguments);
  };

  // دالة استخراج التوصية النهائية
  function getRecommendationText() {
    const recBox = resultDiv.querySelector("div[style*='16,185,129'] p");
    return recBox ? recBox.textContent.trim() : "Clarity begins with one question.";
  }

  // مراقبة ظهور النتيجة لإضافة أزرار المشاركة (صورة + واتساب + X)
  const resultDiv = document.getElementById("result");
  if (resultDiv) {
    const observer = new MutationObserver(function() {
      const printBtn = document.getElementById("printResultBtn");
      if (printBtn && !document.getElementById("shareImgBtn")) {
        const btnContainer = printBtn.parentNode;
        btnContainer.style.flexWrap = "wrap";

        // 1. زر تحميل كصورة
        const shareBtn = document.createElement("button");
        shareBtn.type = "button";
        shareBtn.id = "shareImgBtn";
        shareBtn.className = "copy-btn";
        shareBtn.textContent = "🖼 Share Card";
        shareBtn.addEventListener("click", generateDecisionCardImage);
        btnContainer.appendChild(shareBtn);

        // 2. زر مشاركة واتساب
        const waBtn = document.createElement("button");
        waBtn.type = "button";
        waBtn.id = "shareWaBtn";
        waBtn.className = "copy-btn";
        waBtn.style.borderColor = "rgba(37, 211, 102, 0.4)";
        waBtn.textContent = "💬 WhatsApp";
        waBtn.addEventListener("click", function() {
          const recText = getRecommendationText();
          const siteUrl = window.location.origin;
          const shareMsg = "✧ DECIDE Recommendation:\n\n" + recText + "\n\nTry DECIDE AI: " + siteUrl;
          window.open("https://whatsapp.com" + encodeURIComponent(shareMsg), "_blank");
        });
        btnContainer.appendChild(waBtn);

        // 3. زر مشاركة منصة X
        const xBtn = document.createElement("button");
        xBtn.type = "button";
        xBtn.id = "shareXBtn";
        xBtn.className = "copy-btn";
        xBtn.textContent = "𝕏 Post";
        xBtn.addEventListener("click", function() {
          const recText = getRecommendationText();
          const shortRec = recText.length > 180 ? recText.substring(0, 177) + "..." : recText;
          const siteUrl = window.location.origin;
          const tweetText = "✧ DECIDE AI Recommendation:\n" + shortRec + "\n\n";
          window.open("https://twitter.com" + encodeURIComponent(tweetText) + "&url=" + encodeURIComponent(siteUrl), "_blank");
        });
        btnContainer.appendChild(xBtn);
      }
    });
    observer.observe(resultDiv, { childList: true, subtree: true });
  }

  // رسم بطاقة النتيجة وتحميلها كصورة PNG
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
    // تفعيل البطاقات الأربع في الصفحة الرئيسية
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

})();
