const themeButton = document.getElementById("themeToggle");

themeButton.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  const isDark = document.body.classList.contains("dark");

  themeButton.textContent = isDark
    ? "☀ Light Mode"
    : "☾ Dark Mode";
});

const sendButton = document.getElementById("sendButton");
const problemInput = document.getElementById("problemInput");
const result = document.getElementById("result");
const categoryCards = document.querySelectorAll(".category-card");

categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    categoryCards.forEach((item) => {
      item.classList.remove("selected");
    });

    card.classList.add("selected");

    const category = card.dataset.category;

    const categoryNames = {
      buying: "Buying Decisions",
      business: "Business & Growth",
      life: "Life Decisions",
      ideas: "Ideas & Projects"
    };

    problemInput.placeholder =
      `Describe your ${categoryNames[category]} decision...`;

    problemInput.focus();
  });
});

sendButton.addEventListener("click", async () => {
  const problem = problemInput.value.trim();
  const selectedCard = document.querySelector(".category-card.selected");

  // 1. لم يختر المستخدم تصنيفاً
  if (!selectedCard) {
    result.style.color = "#e11d48";
    result.textContent = "Please select a category first.";
    return;
  }

  // 2. اختار تصنيفاً ولم يكتب مشكلة
  if (!problem) {
    result.style.color = "#e11d48";
    result.textContent = "Please describe your problem first.";
    return;
  }

  // 3. بدء التحليل الحقيقي عبر Gemini
  const category = selectedCard.dataset.category;
  sendButton.disabled = true;
  sendButton.innerHTML = "Analyzing... <span>⏳</span>";
  result.style.color = "inherit";
  result.innerHTML = `<p style="opacity: 0.8;">✧ Analyzing your ${category} decision with DECIDE AI...</p>`;

  try {
    const data = await analyzeDecision(category, problem);

    // بناء بطاقات مقارنة الخيارات
    const optionsHtml = (data.optionsComparison || []).map(opt => `
      <div style="border: 1px solid rgba(128,128,128,0.2); border-radius: 12px; padding: 16px; margin-top: 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <strong style="font-size: 1.05rem;">${opt.option}</strong>
          <span style="font-size: 0.8rem; padding: 3px 10px; border-radius: 20px; background: rgba(59,130,246,0.15);">
            Risk: ${opt.riskLevel}
          </span>
        </div>
        <div style="font-size: 0.9rem; margin-bottom: 6px;">
          <strong style="color: #10b981;">✓ Pros:</strong> ${opt.pros.join(" • ")}
        </div>
        <div style="font-size: 0.9rem;">
          <strong style="color: #ef4444;">✕ Cons:</strong> ${opt.cons.join(" • ")}
        </div>
      </div>
    `).join("");

    // عرض النتيجة الكاملة داخل عنصر result
    result.innerHTML = `
      <div style="text-align: start; line-height: 1.6;">
        <h3 style="margin-bottom: 8px;">◈ Problem Analysis</h3>
        <p style="margin-bottom: 18px; opacity: 0.9;">${data.problemAnalysis}</p>

        <h3 style="margin-bottom: 8px;">▤ Options Comparison</h3>
        ${optionsHtml}

        <div style="margin-top: 20px; padding: 16px; border-radius: 12px; background: rgba(16,185,129,0.1); border-left: 4px solid #10b981;">
          <h3 style="margin-bottom: 6px; color: #10b981;">✧ Final Recommendation</h3>
          <p style="margin: 0;">${data.finalRecommendation}</p>
        </div>
      </div>
    `;

  } catch (error) {
    result.style.color = "#e11d48";
    result.textContent = error.message || "Unable to complete analysis at the moment. Please try again.";
  } finally {
    sendButton.disabled = false;
    sendButton.innerHTML = "Analyze <span>→</span>";
  }
});

// دالة الاتصال الحقيقية بسرفر Gemini
async function analyzeDecision(category, problem) {
  const response = await fetch("/api/decide", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      problem: problem,
      context: `Decision Category: ${category}. Respond in the same language the user wrote the problem in (Arabic if Arabic, English if English).`
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Server error");
  }

  return data;
}
