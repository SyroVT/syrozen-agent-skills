import Anthropic from '@anthropic-ai/sdk';
import { requireUser } from '../../../lib/auth';
import { ratelimit } from '../../../lib/ratelimit';
export async function POST(req: Request) {
  const user = await requireUser(req);
  if (!(await ratelimit.limit(user.id)).success) return new Response('Too many', { status: 429 });
  return Response.json(await new Anthropic().messages.create({ model: 'x', max_tokens: 500, messages: [] }));
}
