import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// API Route: External Search for Hadith using Gemini API + Google Search Grounding
app.post("/api/search-hadith", async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || typeof query !== "string" || !query.trim()) {
      return res.status(400).json({ error: "يرجى كتابة نص أو موضوع الحديث للبحث عنه" });
    }

    const ai = getGeminiClient();

    const systemInstruction = `أنت عالم ومحدث خبير ومتخصص في علوم الحديث الشريف والسنة النبوية المطهرة.
عندما يتم طلب البحث عن أي حديث شريف (أو جزء منه أو موضوعه)، قم بالبحث بدقة وأمانة علمية في جوامع وأمهات كتب الحديث المعتمدة (مثل صحيح البخاري، صحيح مسلم، سنن أبي داود، جامع الترمذي، سنن النسائي، سنن ابن ماجه، مسند أحمد، رياض الصالحين، الموطأ، إلخ).

أرجع النتائج كـ JSON يحتوي على قائمة بالأحاديث المطابقة أو الأقرب للبحث (من 1 إلى 3 أحاديث دقيقة).
يجب أن يحتوي كائن كل حديث على الهيكل التالي بالضبط:
[
  {
    "id": "ext_hadith_1",
    "collection": "اسم الكتاب المعتمد (مثال: صحيح البخاري)",
    "number": 1,
    "title": "عنوان موجز ومناسب لموضوع الحديث الشريف",
    "arabicText": "نص الحديث النبوي الشريف كاملاً مع التشكيل الحركي الدقيق",
    "narrator": "الراوي وتخريج الحديث كاملاً (مثال: رواه البخاري في صحيحه عن أبي هريرة رضي الله عنه)",
    "explanation": "شرح ملخص مع بيان الفوائد والأحكام المستفادة من الحديث الشريف",
    "grade": "درجة صحة الحديث (مثال: صحيح، حسن، إلخ)"
  }
]`;

    let responseText = "";
    // Primary model gemini-3.6-flash with Google Search grounding
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `ابحث بدقة في أمهات كتب الحديث الشريف والسنة النبوية عن الحديث التالي وأت بالنتيجة مع التشكيل والتخريج والشرح: "${query.trim()}"`,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json"
        }
      });
      responseText = response.text || "[]";
    } catch (primaryErr: any) {
      console.warn("Primary model gemini-3.6-flash failed, trying fallback model gemini-1.5-flash...", primaryErr?.message);
      try {
        const fallbackResponse = await ai.models.generateContent({
          model: "gemini-1.5-flash",
          contents: `ابحث بدقة في أمهات كتب الحديث الشريف عن الحديث: "${query.trim()}" وأعد النتيجة بصيغة JSON بنفس الهيكل المطلوب: ${systemInstruction}`,
          config: {
            responseMimeType: "application/json"
          }
        });
        responseText = fallbackResponse.text || "[]";
      } catch (fallbackErr: any) {
        throw primaryErr;
      }
    }
    let hadiths = [];
    try {
      hadiths = JSON.parse(responseText);
    } catch (e) {
      const cleanJson = responseText.replace(/```json/gi, "").replace(/```/g, "").trim();
      hadiths = JSON.parse(cleanJson);
    }

    return res.json({
      success: true,
      query: query.trim(),
      hadiths: Array.isArray(hadiths) ? hadiths : [hadiths]
    });
  } catch (err: any) {
    console.error("Hadith search error:", err);
    const errString = String(err?.message || err);
    let userMsg = "حدث خطأ أثناء البحث الخارجي عن الحديث";
    if (errString.includes("429") || errString.includes("RESOURCE_EXHAUSTED") || errString.includes("quota")) {
      userMsg = "تم الوصول إلى الحد الأقصى المؤقت لطلبات البحث الفوري. يرجى الانتظار دقيقة واحدة وإعادة المحاولة.";
    }
    return res.status(500).json({
      error: userMsg
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
