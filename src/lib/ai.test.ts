import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { geminiExtract, plakaExtract, aracBilgiExtract, getGeminiModels } from "./ai";

describe("ai sıralı model zinciri ve zaman aşımı", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      GEMINI_API_KEY: "test-key",
    };
    delete process.env.GEMINI_MODEL;
    delete process.env.GEMINI_FALLBACK_MODEL;
    delete process.env.GEMINI_MODELS;
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it("modelleri ucuzdan pahalıya doğru sıralar ve tekrarsız döner", () => {
    const models = getGeminiModels();
    expect(models).toEqual([
      "gemini-3.5-flash-lite",
      "gemini-flash-lite-latest",
      "gemini-3.1-flash-lite",
      "gemini-3.6-flash",
      "gemini-3.8-flash",
    ]);
  });

  it("ilk model 503 verirse sıradaki modele geçip başarılı döner", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("overloaded", { status: 503 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [
              { content: { parts: [{ text: '{"plaka":"34ABC123"}' }] } },
            ],
          }),
          { status: 200 }
        )
      );
    vi.stubGlobal("fetch", fetchMock);

    const res = await geminiExtract(Buffer.from("img"), "image/jpeg");
    expect(res.plaka).toBe("34ABC123");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toContain("gemini-3.5-flash-lite");
    expect(fetchMock.mock.calls[1][0]).toContain("gemini-flash-lite-latest");
  });

  it("ilk iki model TimeoutError / 503 verirse üçüncü modele geçer", async () => {
    const timeoutErr = new Error("The operation was aborted due to timeout");
    timeoutErr.name = "TimeoutError";
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(timeoutErr)
      .mockResolvedValueOnce(new Response("overloaded", { status: 503 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: "07 ALS 392" }] } }],
          }),
          { status: 200 }
        )
      );
    vi.stubGlobal("fetch", fetchMock);

    const plaka = await plakaExtract(Buffer.from("img"), "image/jpeg");
    expect(plaka).toBe("07 ALS 392");
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[0][0]).toContain("gemini-3.5-flash-lite");
    expect(fetchMock.mock.calls[1][0]).toContain("gemini-flash-lite-latest");
    expect(fetchMock.mock.calls[2][0]).toContain("gemini-3.1-flash-lite");
  });

  it("400 gibi kalıcı hatada diğer modellere geçmeden hata fırlatır", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("bad request", { status: 400 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      geminiExtract(Buffer.from("img"), "image/jpeg")
    ).rejects.toThrow("Gemini hata: 400");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("aracBilgiExtract emin olduğu alanları doldurur, belirsizlere '-' yazar", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: '{"plaka":"07 als 392","marka":"Renault","model":"Megane","musteriAd":""}',
                  },
                ],
              },
            },
          ],
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const bilgi = await aracBilgiExtract(Buffer.from("img"), "image/jpeg");
    expect(bilgi).toEqual({
      plaka: "07 ALS 392",
      marka: "RENAULT",
      model: "MEGANE",
      yil: "-",
      musteriAd: "-",
    });
  });
});
