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
1. ممنوع تماماً الاعتذار أو قول "لا يمكن تحديد سعر دقيق". اذكر أسعار السوق الحالية وأسماء الموديلات الحقيقية بعملة بلد المستخدم مباشرة.
2. ممنوع الكلام العام والمستهلك (مثل: "قم بدراسة السوق"). اعطِ أرقاماً محددة وحقائق مباشرة.
3. في التوصية النهائية، احسم القرار بوضوح: اذكر متى يختار الخيار (أ) ومتى يختار الخيار (ب)، وما هي أول خطوة عملية ينفذها اليوم.
`;

app.post('/api/decide', async (req, res) => {
  try {
    const { problem, options, context } = req.body;

    if (!problem) {
      return res.status(400).json({ error: 'يرجى إدخال المشكلة.' });
    }

    const prompt = `
      المشكلة أو القرار المطلوب تحليله: ${problem}
      الاختيارات المطروحة: ${options ? JSON.stringify(options) : 'استنتج أفضل 2 إلى 3 خيارات واقعية وممكنة'}
      سياق وعدسة التفكير المطلوبة: ${context || 'تحليل متوازن وشامل'}
    `;

    const modelsToTry = ['gemini-2.5-flash', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'];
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
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                problemAnalysis: { type: Type.STRING },
                optionsComparison: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      option: { type: Type.STRING },
                      pros: { type: Type.ARRAY, items: { type: Type.STRING } },
                      cons: { type: Type.ARRAY, items: { type: Type.STRING } },
                      riskLevel: { type: Type.STRING }
                    },
                    required: ['option', 'pros', 'cons', 'riskLevel']
                  }
                },
                finalRecommendation: { type: Type.STRING }
              },
              required: ['problemAnalysis', 'optionsComparison', 'finalRecommendation']
            }
          }
        });
        responseText = response.text;
        console.log('Success using model:', modelName);
        break;
      } catch (err) {
        lastError = err;
        console.warn(`Model ${modelName} failed:`, err.message);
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
