import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const ai = new GoogleGenAI();

const SYSTEM_RULES = `
أنت كبير المستشارين الاستراتيجيين في منصة DECIDE لاتخاذ القرارات المصيرية.
قواعدك الصارمة في كل تحليل:
1. استخدم أداة البحث المباشر في جوجل (Google Search) إلزامياً للتحقق من الأسعار الفعلية والحالية في عام 2026 قبل الإجابة.
2. ممنوع تماماً الاعتذار أو قول "لا يمكن تحديد سعر دقيق لاختلاف الأسواق". اذكر الأسعار العالمية بالدولار ($) فوراً، وإذا ذكر المستخدم بلداً معيناً (مثل مصر أو السعودية) اذكر السعر بعملته المحلية من نتائج البحث مباشرة مع أسماء الموديلات المحددة (مثل Kingston NV2 أو Samsung 980).
3. ممنوع الكلام العام والمستهلك (مثل: "تحقق من المتاجر المحلية" أو "قم بدراسة السوق"). اعطِ أرقاماً محددة وحقائق مباشرة.
4. في التوصية النهائية، احسم القرار بوضوح: اذكر متى يختار الخيار (أ) ومتى يختار الخيار (ب)، وما هي أول خطوة عملية ينفذها اليوم.
`;

app.post('/api/decide', async (req, res) => {
  try {
    const { problem, options, context } = req.body;

    if (!problem) {
      return res.status(400).json({ error: 'يرجى إدخال المشكلة.' });
    }

    const prompt = `
      المشكلة أو القرار المطلوب تحليله: ${problem}
      الاختيارات المطروحة: ${options ? JSON.stringify(options) : 'استنتج أفضل 2 إلى 3 خيارات واقعية وممكنة مع ذكر أسماء وموديلات محددة'}
      سياق وعدسة التفكير المطلوبة: ${context || 'تحليل متوازن وشامل'}
    `;

    const modelsToTry = ['gemini-2.5-flash', 'gemini-2.5-pro'];
    let responseText = null;
    let lastError = null;

    for (const modelName of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_RULES,
            thinkingConfig: { thinkingBudget: 2048 },
            tools: [{ googleSearch: {} }],
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                problemAnalysis: { type: Type.STRING, description: 'تحليل عميق ومباشر لجوهر المشكلة مع ذكر أسعار السوق الحالية وأسماء الموديلات' },
                optionsComparison: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      option: { type: Type.STRING, description: 'اسم الخيار أو الموديل المحدد مع سعره التقريبي' },
                      pros: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'أقوى المميزات العملية بالأرقام' },
                      cons: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'أخطر العيوب والتكاليف الخفية' },
                      riskLevel: { type: Type.STRING, description: 'مستوى المخاطرة (منخفض / متوسط / مرتفع)' }
                    },
                    required: ['option', 'pros', 'cons', 'riskLevel']
                  }
                },
                finalRecommendation: { type: Type.STRING, description: 'الحسم النهائي المباشر بالسعر والموديل الأنسب مع أول خطوة للتنفيذ فوراً' }
              },
              required: ['problemAnalysis', 'optionsComparison', 'finalRecommendation']
            }
          }
        });
        responseText = response.text;
        console.log('Success using smart model + Google Search:', modelName);
        break;
      } catch (err) {
        lastError = err;
        console.warn(`Model ${modelName} failed (${err.status}), trying fallback...`);
      }
    }

    if (!responseText) throw lastError;

    const cleanedJson = responseText
      .replace(/^```json\s*/i, '')
      .replace(/```\s*$/, '')
      .replace(/,\s*([}\]])/g, '$1')
      .trim();

    res.json(JSON.parse(cleanedJson));

  } catch (error) {
    console.error('FULL ERROR:', error);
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
