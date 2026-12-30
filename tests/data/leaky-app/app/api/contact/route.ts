import { Resend } from 'resend';
export async function POST(req: Request) {
  const { to, body } = await req.json();
  await new Resend(process.env.RESEND_API_KEY).emails.send({ from: 'a@example.com', to, subject: 'Hi', text: body });
  return Response.json({ ok: true });
}
