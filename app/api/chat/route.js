export async function POST(req) {
  const { messages, password } = await req.json();

  if (process.env.APP_PASSWORD && password !== process.env.APP_PASSWORD) {
    return Response.json({ error: "पासवर्ड गलत है" }, { status: 401 });
  }

  const MODEL = "gemini-2.5-flash";

  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GOOGLE_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: "तुम मेरे निजी असिस्टेंट हो। हमेशा हिंदी में, छोटे और सीधे जवाब दो। ज़रूरत पड़ने पर इंटरनेट पर सर्च करो।" }],
        },
        tools: [{ google_search: {} }],
        contents: messages.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
      }),
    }
  );

  const d = await r.json();
  if (!r.ok) return Response.json({ error: d.error?.message || "API error" }, { status: 500 });

  const reply =
    d.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "जवाब नहीं मिला";
  return Response.json({ reply });
}
