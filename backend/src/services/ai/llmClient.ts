import { env } from "../../config/env";

export interface LLMResult<T> {
  usedLlm: boolean;
  provider?: "gemini" | "openai";
  modelName?: string;
  data?: T;
}

/**
 * Calls an external LLM API only when a backend API key is configured.
 * Never fabricates AI output; returns { usedLlm: false } when unavailable.
 */
export async function generateStructuredInsight<T>(
  systemPrompt: string,
  userPayload: unknown
): Promise<LLMResult<T>> {
  const promptText = `${systemPrompt}\n\nRespond ONLY with valid JSON matching the requested schema. Data:\n${JSON.stringify(userPayload)}`;

  if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 10) {
    try {
      const model = env.AI_MODEL || "gemini-2.0-flash";
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY.trim())}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.25 }
        }),
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (res.ok) {
        const json = (await res.json()) as any;
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text) as T;
          return { usedLlm: true, provider: "gemini", modelName: model, data: parsed };
        }
      }
    } catch {
      // Fall back transparently to rule-based analysis
    }
  }

  if (env.OPENAI_API_KEY && env.OPENAI_API_KEY.trim().length > 10) {
    try {
      const model = env.AI_MODEL.startsWith("gpt") ? env.AI_MODEL : "gpt-4o-mini";
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.OPENAI_API_KEY.trim()}`
        },
        body: JSON.stringify({
          model,
          response_format: { type: "json_object" },
          temperature: 0.25,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: JSON.stringify(userPayload) }
          ]
        }),
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (res.ok) {
        const json = (await res.json()) as any;
        const text = json?.choices?.[0]?.message?.content;
        if (text) {
          const parsed = JSON.parse(text) as T;
          return { usedLlm: true, provider: "openai", modelName: model, data: parsed };
        }
      }
    } catch {
      // Fall back transparently to rule-based analysis
    }
  }

  return { usedLlm: false };
}
