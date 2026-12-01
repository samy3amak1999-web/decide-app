import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));


const ai = new GoogleGenAI();

app.post('/api/decide', async (req, res) => {
  try {
    const { problem, options, context } = req.body;

    if (!problem) {
      return res.status(400).json({ error: 'يرجى إدخال المشكلة.' });
    }

    const prompt = `
      أنت مساعد خبير في اتخاذ القرارات لتطبيق يُدعى DECIDE.
      قم بتحليل المشكلة التالية وأعد الإجابة بصيغة JSON فقط بدون أي نص خارج الـ JSON:
      المشكلة: ${problem}
      الاختيارات: ${options ? JSON.stringify(options) : 'اقترح أفضل الخيارات'}
      معلومات إضافية: ${context || 'لا يوجد'}

      المفاتيح المطلوبة في الـ JSON:
      {
        "problemAnalysis": "تحليل مختصر للمشكلة",
        "optionsComparison": [
          { "option": "اسم الخيار", "pros": ["ميزة 1"], "cons": ["عيب 1"], "riskLevel": "منخفض / متوسط / مرتفع" }
        ],
        "finalRecommendation": "التوصية النهائية"
      }
    `;

    // تجربة الموديلات المتاحة تلقائياً لضمان عدم حدوث خطأ 404
    const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-3.8-flash', 'gemini-4-hydrogen', 'gemini-2.5-flash'];
    let responseText = null;
    let lastError = null;

    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });
        responseText = response.text;
        console.log('Success using model:', modelName);
        break;
      } catch (err) {
        lastError = err;
        if (err.status !== 404) throw err; // لو الخطأ مش 404 اخرج فوراً واعرضه
      }
    }

    if (!responseText) throw lastError;

    res.json(JSON.parse(responseText));

  } catch (error) {
    console.error('FULL ERROR:', error);
    // إرجاع سبب الخطأ الحقيقي مباشرة بدل إخفائه
    res.status(500).json({ 
      error: error.message || 'خطأ غير معروف',
      status: error.status || 500
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
