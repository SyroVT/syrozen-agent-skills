import OpenAI from 'openai';
// TODO: add rate limit and max_tokens
export async function POST(req: Request) {
  const { messages } = await req.json();
  const ai = new OpenAI();
  while (true) {
    const out = await ai.chat.completions.create({ model: 'x', messages });
    if (out.choices[0].finish_reason === 'stop') return Response.json(out);
  }
}
