export type ExtractedVehicle = {
  plaka?: string;
  marka?: string;
  model?: string;
  yil?: number;
};

export type ExtractedJobPhoto = {
  plaka: string;
  marka: string;
  model: string;
  yil: string;
  musteriAd: string;
};

const TRANSIENT_STATUSES = new Set([429, 500, 502, 503, 504]);
const DEFAULT_TIMEOUT_MS = 8_000;

/**
 * En hızlı ve en ucuzdan en pahalıya doğru sıralı Gemini model listesi.
 */
const DEFAULT_GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.8-flash",
] as const;

export function getGeminiModels(): string[] {
  const customList = process.env.GEMINI_MODELS
    ?.split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  if (customList && customList.length > 0) {
    return Array.from(new Set(customList));
  }

  const preferred = [
    process.env.GEMINI_MODEL?.trim(),
    process.env.GEMINI_FALLBACK_MODEL?.trim(),
    ...DEFAULT_GEMINI_MODELS,
  ].filter((m): m is string => Boolean(m));

  return Array.from(new Set(preferred));
}

function bufferToBase64(buffer: Buffer) {
  return buffer.toString("base64");
}

async function callGeminiModel(
  model: string,
  apiKey: string,
  prompt: string,
  buffer: Buffer,
  mimeType: string,
  timeoutMs: number
): Promise<{ ok: true; text: string } | { ok: false; status: number; body: string }> {
  let res: Response;
  try {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: mimeType,
                    data: bufferToBase64(buffer),
                  },
                },
              ],
            },
          ],
        }),
      }
    );
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === "TimeoutError" || err.name === "AbortError");
    return {
      ok: false,
      status: isTimeout ? 504 : 503,
      body: err instanceof Error ? err.message : "Ağ hatası",
    };
  }

  if (!res.ok) {
    const body = await res.text();
    return { ok: false, status: res.status, body };
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return { ok: true, text };
}

async function geminiGenerateText(
  apiKey: string,
  prompt: string,
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  const models = getGeminiModels();
  const timeoutMs = Number(process.env.GEMINI_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;
  let lastError: { status: number; body: string } = { status: 503, body: "" };

  for (const model of models) {
    const result = await callGeminiModel(
      model,
      apiKey,
      prompt,
      buffer,
      mimeType,
      timeoutMs
    );
    if (result.ok) return result.text;

    lastError = { status: result.status, body: result.body };

    // Kalıcı istek/yetki hatasında (400, 401, 403 vb.) diğer modellere geçme
    if (!TRANSIENT_STATUSES.has(result.status) && result.status !== 404) {
      break;
    }
  }

  throw new Error(`Gemini hata: ${lastError.status} ${lastError.body.slice(0, 300)}`);
}

export async function geminiExtract(
  buffer: Buffer,
  mimeType: string
): Promise<ExtractedVehicle> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY yapılandırılmamış.");

  const text =
    (await geminiGenerateText(
      apiKey,
      'Bu ruhsat fotoğrafından plaka, marka, model ve model yılını çıkar. Sadece JSON döndür: {"plaka":"","marka":"","model":"","yil":0}. Bilinmiyorsa boş bırak.',
      buffer,
      mimeType
    )) || "{}";
  const match = text.match(/\{[\s\S]*\}/);
  return JSON.parse(match ? match[0] : "{}");
}

export async function openaiExtract(
  buffer: Buffer,
  mimeType: string
): Promise<ExtractedVehicle> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY yapılandırılmamış.");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: 'Bu ruhsat fotoğrafından plaka, marka, model ve model yılını çıkar. Sadece JSON döndür: {"plaka":"","marka":"","model":"","yil":0}. Bilinmiyorsa boş bırak.',
            },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${bufferToBase64(buffer)}`,
              },
            },
          ],
        },
      ],
      max_tokens: 200,
    }),
  });

  if (!res.ok) throw new Error(`OpenAI hata: ${res.status}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || "{}";
  const match = text.match(/\{[\s\S]*\}/);
  return JSON.parse(match ? match[0] : "{}");
}

export function providerForPlan(plan: string) {
  if (process.env.AI_PROVIDER === "openai") return "openai";
  if (process.env.AI_PROVIDER === "gemini") return "gemini";
  return plan === "PREMIUM" ? "openai" : "gemini";
}

function normalizeBelirsiz(val: unknown, upper = false): string {
  if (typeof val !== "string") return "-";
  const trimmed = val.trim();
  if (!trimmed || trimmed === "-" || trimmed.toLowerCase() === "bilinmiyor") {
    return "-";
  }
  return upper ? trimmed.toLocaleUpperCase("tr-TR") : trimmed;
}

export async function aracBilgiExtract(
  buffer: Buffer,
  mimeType: string
): Promise<ExtractedJobPhoto> {
  const prompt =
    'Bu fotoğraf bir araç fotoğrafı veya araç ruhsatı olabilir. Fotoğraftan yalnızca KESİN olarak emin olduğun bilgileri çıkar ve sadece JSON döndür: {"plaka":"","marka":"","model":"","yil":"","musteriAd":""}. Emin olmadığın, net okuyamadığın veya fotoğrafta görünmeyen alanlara tam olarak "-" yaz; asla tahmin yürütme.';

  const apiKey = process.env.GEMINI_API_KEY;
  let rawText = "";

  if (apiKey) {
    rawText = await geminiGenerateText(apiKey, prompt, buffer, mimeType);
  } else {
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!openaiKey) throw new Error("AI servisi yapılandırılmamış.");
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${buffer.toString("base64")}`,
                },
              },
            ],
          },
        ],
        max_tokens: 150,
      }),
    });
    if (!res.ok) throw new Error(`OpenAI hata: ${res.status}`);
    const data = await res.json();
    rawText = data?.choices?.[0]?.message?.content || "{}";
  }

  const match = rawText.match(/\{[\s\S]*\}/);
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(match ? match[0] : "{}");
  } catch {
    parsed = {};
  }

  const rawPlaka = normalizeBelirsiz(parsed.plaka, true);
  const plaka =
    rawPlaka === "-"
      ? "-"
      : rawPlaka.replace(/[^A-Z0-9 ]/gi, "").trim() || "-";

  const rawYil =
    typeof parsed.yil === "number" ? String(parsed.yil) : parsed.yil;
  const yilStr = normalizeBelirsiz(rawYil, false);
  const yil = /^\d{4}$/.test(yilStr) ? yilStr : "-";

  return {
    plaka,
    marka: normalizeBelirsiz(parsed.marka, true),
    model: normalizeBelirsiz(parsed.model, true),
    yil,
    musteriAd: normalizeBelirsiz(parsed.musteriAd, false),
  };
}

export async function plakaExtract(
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  // Gemini öncelikli (ücretsiz)
  if (apiKey) {
    const text = await geminiGenerateText(
      apiKey,
      "Bu fotoğraftaki araç plakasını oku. Sadece plaka metnini döndür (ör. 34 ABC 123). Başka hiçbir şey yazma.",
      buffer,
      mimeType
    );
    return text.trim().replace(/[^A-Z0-9 ]/gi, "").trim();
  }

  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Bu fotoğraftaki araç plakasını oku. Sadece plaka metnini döndür (ör. 34 ABC 123).",
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${buffer.toString("base64")}`,
                },
              },
            ],
          },
        ],
        max_tokens: 50,
      }),
    });
    if (!res.ok) throw new Error(`OpenAI hata: ${res.status}`);
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content || "";
    return text.trim().replace(/[^A-Z0-9 ]/gi, "").trim();
  }

  throw new Error("AI servisi yapılandırılmamış.");
}
