import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(request: Request) {
  const { code, output } = await request.json();

  if (!code?.trim()) {
    return Response.json({ error: "No code provided" }, { status: 400 });
  }

  const prompt = `You are a friendly Python tutor helping someone who is learning to code. Analyze this Python code and explain it clearly.

<code>
${code}
</code>
${output !== undefined ? `\n<output>\n${output || "(no output)"}\n</output>` : ""}

Respond in this exact JSON structure:
{
  "summary": "One sentence: what does this code do overall?",
  "lines": [
    {
      "line": 1,
      "code": "exact code from that line",
      "explanation": "plain English explanation of what this line does and why"
    }
  ],
  "concepts": ["concept1", "concept2"],
  "tips": ["A helpful tip or thing to try next", "Another tip"],
  "difficulty": "beginner" | "intermediate" | "advanced"
}

Rules:
- Skip blank lines and comment-only lines in the lines array
- Explain WHY, not just WHAT — focus on the learning
- Keep explanations short (1-2 sentences each)
- concepts: list Python concepts demonstrated (e.g. "list comprehension", "f-string", "recursion")
- tips: 2 actionable things the learner could try to deepen understanding
- Be encouraging and specific`;

  const stream = await client.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 2000,
    messages: [{ role: "user", content: prompt }],
  });

  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        if (
          chunk.type === "content_block_delta" &&
          chunk.delta.type === "text_delta"
        ) {
          controller.enqueue(encoder.encode(chunk.delta.text));
        }
      }
      controller.close();
    },
  });

  return new Response(readable, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
