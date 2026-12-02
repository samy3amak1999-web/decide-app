(function() {
  function generateHistoryCardImage(problemText, recText) {
    const isAr = /[\u0600-\u06FF]/.test(recText || problemText);
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");

    const grad = ctx.createLinearGradient(0, 0, 900, 540);
    grad.addColorStop(0, "#111827");
    grad.addColorStop(1, "#1e293b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 540);

    ctx.strokeStyle = "#315FCA";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 844, 484);

    ctx.fillStyle = "#79A2FF";
    ctx.font = "bold 24px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("✧ DECIDE — AI DECISION ARCHIVE", 56, 75);

    ctx.fillStyle = "#10b981";
    ctx.font = "bold 20px Segoe UI, Tahoma, sans-serif";
    ctx.textAlign = isAr ? "right" : "left";
    ctx.fillText(isAr ? "التوصية النهائية:" : "Final Recommendation:", isAr ? 840 : 56, 130);

    ctx.fillStyle = "#F1F5FC";
    ctx.font = "21px Segoe UI, Tahoma, sans-serif";
    const words = (recText || "").split(" ");
    let line = "";
    let y = 175;
    const maxWidth = 780;

    for (let i = 0; i < words.length; i++) {
      const testLine = line + words[i] + " ";
      if (ctx.measureText(testLine).width > maxWidth && i > 0) {
        ctx.fillText(line.trim(), isAr ? 840 : 56, y);
        line = words[i] + " ";
        y += 35;
        if (y > 420) {
          line += "...";
          break;
        }
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), isAr ? 840 : 56, y);

    ctx.fillStyle = "#9AA8BC";
    ctx.font = "15px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("DECIDE • Think Clearly. Choose Wisely.", 56, 480);

    const link = document.createElement("a");
    link.download = "DECIDE-Saved-Decision.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  function exportDecisionToPDF(item) {
    const d = item.data || {};
    const optionsHtml = (d.optionsComparison || []).map(function(opt) {
      return `
        <div style="border:1px solid #cbd5e1; border-radius:10px; padding:14px; margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; font-weight:bold; font-size:15px; margin-bottom:6px;">
            <span>${opt.option}</span>
            <span style="color:#b45309;">${opt.riskLevel}</span>
          </div>
          <div style="color:#047857; font-size:13px; margin-bottom:4px;">✓ ${(opt.pros || []).join(" • ")}</div>
          <div style="color:#b91c1c; font-size:13px;">✕ ${(opt.cons || []).join(" • ")}</div>
        </div>
      `;
    }).join("");

    const printWin = window.open("", "_blank", "width=850,height=700");
    printWin.document.write(`
      <html dir="rtl">
      <head>
        <title>DECIDE - ${item.problem}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, sans-serif; padding: 32px; color: #0f172a; line-height: 1.7; }
          .header { border-bottom: 2px solid #315FCA; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
          .rec-box { background: #ecfdf5; border: 1px solid #10b981; border-radius: 10px; padding: 16px; margin-top: 18px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2 style="margin:0; color:#315FCA;">✧ DECIDE — تقرير تحليل القرار</h2>
          <span style="font-size:13px; color:#64748b;">📅 ${item.date || ""}</span>
        </div>
        <h3>السؤال / القرار: ${item.problem}</h3>
        <p>${d.problemAnalysis || ""}</p>
        <h4>مقارنة الخيارات:</h4>
        ${optionsHtml}
        <div class="rec-box">
          <strong style="color:#047857;">التوصية النهائية:</strong>
          <p style="margin:6px 0 0 0;">${d.finalRecommendation || ""}</p>
        </div>
        <script>window.onload = function() { window.print(); };<\/script>
      </body>
      </html>
    `);
    printWin.document.close();
  }

  function renderCleanHistoryTable() {
    const resultDiv = document.getElementById("result");
    if (!resultDiv) return;

    if (!resultDiv.textContent.includes("View Analysis") || document.getElementById("cleanHistoryTableBox")) {
      return;
    }

    const historyData = JSON.parse(localStorage.getItem("decide_history") || "[]");
    if (!historyData.length) return;

    let rowsHtml = "";
    historyData.forEach(function(item, idx) {
      const dateText = item.date || "2026/12/2";
      const categoryText = item.mode || "General";
      rowsHtml += `
        <tr style="border-bottom: 1px solid rgba(255,255,255,0.08); transition: background 0.2s;" onmouseover="this.style.background='rgba(49,95,202,0.08)'" onmouseout="this.style.background='transparent'">
          <td style="padding: 14px 16px; white-space: nowrap; color: #79A2FF; font-weight: 600; font-size: 13px;">
            📅 ${dateText}
          </td>
          <td style="padding: 14px 16px; color: #F1F5FC; font-size: 14px; line-height: 1.6; max-width: 480px;">
            ${item.problem}
          </td>
          <td style="padding: 14px 16px; white-space: nowrap;">
            <span style="padding: 4px 10px; border-radius: 999px; background: rgba(16,185,129,0.14); color: #10b981; font-size: 12px; font-weight: 600;">
              ${categoryText}
            </span>
          </td>
          <td style="padding: 14px 16px; white-space: nowrap; text-align: left;">
            <button type="button" class="clean-view-btn" data-idx="${idx}" style="padding: 7px 14px; border-radius: 8px; border: 1px solid #315FCA; background: rgba(49,95,202,0.2); color: #93C5FD; font-size: 12px; font-weight: 600; cursor: pointer; margin-right: 6px;">
              👁 عرض التحليل
            </button>
            <button type="button" class="clean-del-btn" data-idx="${idx}" style="padding: 7px 12px; border-radius: 8px; border: 1px solid rgba(239,68,68,0.35); background: rgba(239,68,68,0.15); color: #FCA5A5; font-size: 12px; font-weight: 600; cursor: pointer;">
              🗑 حذف
            </button>
          </td>
        </tr>
      `;
    });

    resultDiv.innerHTML = `
      <div id="cleanHistoryTableBox" style="background: #141C2B; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.25); direction: rtl;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.08);">
          <h3 style="margin: 0; font-size: 16px; color: #F1F5FC;">📋 سجل قراراتك السابقة (${historyData.length} قرارات)</h3>
          <span style="font-size: 12px; color: #9AA8BC;">مرتبة في جدول منفصل بالتواريخ</span>
        </div>
        <div style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; text-align: right;">
            <thead>
              <tr style="background: rgba(49,95,202,0.12); color: #79A2FF; font-size: 13px;">
                <th style="padding: 12px 16px; border-radius: 0 10px 10px 0;">التاريخ</th>
                <th style="padding: 12px 16px;">السؤال / القرار</th>
                <th style="padding: 12px 16px;">القسم</th>
                <th style="padding: 12px 16px; border-radius: 10px 0 0 10px;">الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    `;

    resultDiv.querySelectorAll(".clean-view-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        const idx = Number(btn.dataset.idx);
        const item = historyData[idx];
        if (!item || !item.data) return;
        const d = item.data;

        const optionsHtml = (d.optionsComparison || []).map(function(opt) {
          return `
            <div style="background: #1A2436; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 16px; margin-bottom: 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <strong style="color: #F1F5FC; font-size: 15px;">${opt.option}</strong>
                <span style="padding: 3px 10px; border-radius: 999px; background: rgba(245,158,11,0.15); color: #FBBF24; font-size: 12px;">${opt.riskLevel}</span>
              </div>
              <div style="color: #34D399; font-size: 13px; margin-bottom: 6px;">✓ ${(opt.pros || []).join(" • ")}</div>
              <div style="color: #F87171; font-size: 13px;">✕ ${(opt.cons || []).join(" • ")}</div>
            </div>
          `;
        }).join("");

        resultDiv.innerHTML = `
          <div style="background: #141C2B; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 22px; direction: rtl;">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px;">
              <button type="button" id="backToTableBtn" style="padding: 8px 16px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15); background: rgba(255,255,255,0.05); color: #F1F5FC; cursor: pointer; font-size: 13px;">
                → الرجوع إلى جدول القرارات
              </button>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                <button type="button" id="histPdfBtn" style="padding: 8px 14px; border-radius: 8px; border: 1px solid #ef4444; background: rgba(239,68,68,0.15); color: #FCA5A5; cursor: pointer; font-size: 12px; font-weight: 600;">
                  📄 حفظ PDF / طباعة
                </button>
                <button type="button" id="histImgBtn" style="padding: 8px 14px; border-radius: 8px; border: 1px solid #315FCA; background: rgba(49,95,202,0.2); color: #93C5FD; cursor: pointer; font-size: 12px; font-weight: 600;">

📅 ${item.date || ""}
${item.problem}
${d.problemAnalysis || ""}
${optionsHtml}

✧ التوصية النهائية:
${d.finalRecommendation || ""}
`;
document.getElementById("backToTableBtn").addEventListener("click", function() {
resultDiv.innerHTML = "View Analysis";
renderCleanHistoryTable();
});
document.getElementById("histPdfBtn").addEventListener("click", function() {
exportDecisionToPDF(item);
});
document.getElementById("histImgBtn").addEventListener("click", function() {
generateHistoryCardImage(item.problem, d.finalRecommendation);
});
document.getElementById("histWaBtn").addEventListener("click", function() {
const shareMsg = "✧ DECIDE — " + item.problem + "\n\nالتوصية النهائية:\n" + (d.finalRecommendation || "") + "\n\n" + window.location.origin;
window.open("whatsapp.com" + encodeURIComponent(shareMsg), "_blank");
});
});
});
resultDiv.querySelectorAll(".clean-del-btn").forEach(function(btn) {
btn.addEventListener("click", function() {
const idx = Number(btn.dataset.idx);
historyData.splice(idx, 1);
localStorage.setItem("decide_history", JSON.stringify(historyData));
resultDiv.innerHTML = "View Analysis";
renderCleanHistoryTable();
});
});
}
const targetResult = document.getElementById("result");
if (targetResult) {
const instantObserver = new MutationObserver(function() {
renderCleanHistoryTable();
});
instantObserver.observe(targetResult, { childList: true, subtree: true });
renderCleanHistoryTable();
}
})();