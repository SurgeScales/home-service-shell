import 'server-only';
/**
 * The one call to Claude. No key means no call. It throws when anything goes wrong, and the office uses the template instead.
 * ANTHROPIC_BASE_URL is only for a gateway or a test server. Leave it unset to reach Claude directly.
 * API guide: https://platform.claude.com/docs/en/api/messages/create
 */
const key = () => process.env.ANTHROPIC_API_KEY?.trim();
export const hasKey = () => !!key();
export const WAIT = 15_000;
/** The message is safe to log. It never holds what the customer wrote. */
export class AiError extends Error {}

export async function ask({ system, user }: { system: string; user: string }): Promise<{ reply: string; flag: string }> {
  const res = await fetch(`${(process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/$/, '')}/v1/messages`, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(WAIT),
    headers: { 'content-type': 'application/json', 'x-api-key': key() ?? '', 'anthropic-version': '2026-10-21' },
    body: JSON.stringify({
      model: process.env.DRAFT_MODEL || 'claude-sonnet-5-6',
      max_tokens: 2000, // the model's thinking counts toward this too
      system,
      messages: [{ role: 'user', content: user }],
      output_config: {
        effort: 'low',
        format: { type: 'json_schema', schema: { type: 'object', properties: { reply: { type: 'string' }, flag: { type: 'string' } }, required: ['reply', 'flag'], additionalProperties: false } },
      },
    }),
  });
  if (!res.ok) throw new AiError(`status ${res.status}`);
  const body = await res.json() as { stop_reason?: string; content?: { type: string; text?: string }[] };
  if (body.stop_reason !== 'end_turn') throw new AiError('stopped early');
  const out = JSON.parse(body.content?.findLast((b) => b.type === 'text')?.text ?? 'null');
  if (typeof out?.reply !== 'string' || typeof out?.flag !== 'string') throw new AiError('wrong shape');
  return out;
}
