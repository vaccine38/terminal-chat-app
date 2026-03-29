const BASE_URL = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";
const MODEL = process.env.OLLAMA_MODEL ?? "llama3.2:1b";
const API_KEY = process.env.GROQ_API_KEY ?? "";
const MAX_LENGTH = parseInt(process.env.NEXT_PUBLIC_MAX_MESSAGE_LENGTH ?? "2000", 10);

export async function POST(request: Request) {
  const { message } = await request.json();

  if (typeof message !== "string" || !message.trim()) {
    return Response.json({ error: "Invalid message." }, { status: 400 });
  }
  if (message.length > MAX_LENGTH) {
    return Response.json({ error: `Message too long (max ${MAX_LENGTH} characters).` }, { status: 400 });
  }

  const response = await fetch(`${BASE_URL}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(API_KEY && { Authorization: `Bearer ${API_KEY}` }),
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: message }],
      stream: false,
    }),
  });

  if (!response.ok) {
    return Response.json(
      { error: "Ollama request failed. Is Ollama running?" },
      { status: 502 }
    );
  }

  const data = await response.json();
  const reply = data.choices?.[0]?.message?.content ?? "No response";
  return Response.json({ reply });
}
