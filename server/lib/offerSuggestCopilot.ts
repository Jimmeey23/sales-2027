// AI offer suggestions: on request, Claude drafts up to three alternative versions of one planned
// offer (all its locations at once) in the same shape as the static suggestions, so the Planned
// offers sheet can show them with Apply and Discard. Nothing is saved here; Apply goes through
// the normal offer update route, which keeps versioning and the audit log.
import { z } from 'zod';
import { anthropicClient, COPILOT_MODEL } from './offerEditCopilot.js';

export interface SuggestOfferRow {
  id: number;
  studio: string;
  name: string;
  month: number | null;
  plan_slot?: string | null;
  headline?: string | null;
  benefit?: string | null;
  audience?: string | null;
  objective?: string | null;
  when?: string | null;
  simple?: string | null;
  list_price?: number | null;
  expected_asp?: number | null;
  effective_discount?: number | null;
  target_purchases?: number | null;
}
export interface SuggestContext {
  year: number;
  month: number | null;
  theme?: string | null;
  planObjective?: string | null;
  brief?: string | null;
}

const optionSchema = z.object({
  options: z
    .array(
      z.object({
        title: z.string(),
        angle: z.enum(['bolder', 'balanced', 'leaner', 'copy']),
        why: z.string(),
        simple: z.string(),
        headline: z.string(),
        benefit: z.string(),
        prices: z.array(z.object({ studio: z.string(), price: z.number(), effective_discount: z.number() })),
      }),
    ),
});

const SYSTEM = `You design offers for Physique 57 India's 2027 sales plan (premium barre, cycle and strength studios in Mumbai and Bengaluru). You receive one planned offer, with its terms at every location, the month's theme and commercial job, and sometimes a brief from the planner.

Return up to three distinct alternative versions of the offer. Each must do the same commercial job (new clients, win-back, renewal, upsell, flash or referral) better than the current version.

Rules that are never broken:
- Effective discount is at most 25%, with every extra (bonus classes, days, privates, guest passes, merchandise) valued at list price. Aim for 18–24%: generous enough to feel like a real reason to buy, never a giveaway, never a token gesture.
- Prefer value-adds and commitment-length incentives to cash discounts. Protect the cash price where you can.
- One offer per purchase; never stack on standing perks.
- Prices are Indian rupees. A price is the amount the client pays for the product at that location and is never above its list price. Return one price line for every location given, using the exact location names.
- Copy is short, concrete and premium. The headline can be witty and cheeky, in the brand's playful voice. No emojis, no exclamation marks, no invented statistics, no Hindi or Indian-themed wordplay.
- simple is one sentence a front-desk associate can say out loud. benefit is the full mechanics, with prices, in two to four sentences.
- why is one or two sentences on the commercial effect: what problem it solves and why the discount level is right.
- angle: "bolder" (more value, still inside 25%), "balanced", "leaner" (protects price more), or "copy" (same terms, better positioning). Make the three options genuinely different.
- If the planner's brief asks for something that breaks a rule, follow the brief as far as the rules allow and say so in why.`;

export async function aiOfferSuggestions(rows: SuggestOfferRow[], context: SuggestContext) {
  const { zodOutputFormat } = await import('@anthropic-ai/sdk/helpers/zod');
  const client = await anthropicClient(90_000);
  const response = await client.messages.parse({
    model: COPILOT_MODEL,
    max_tokens: 16000,
    output_config: { effort: 'medium', format: zodOutputFormat(optionSchema) },
    system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: JSON.stringify({ context, offer: rows }) }],
  });
  if (response.stop_reason === 'refusal') throw new Error('Claude declined this request.');
  if (response.stop_reason === 'max_tokens') throw new Error('the answer was cut off; try a shorter brief');
  const parsed = response.parsed_output;
  if (!parsed) throw new Error('Claude returned an answer that did not match the suggestion format.');
  const studios = new Map(rows.map(r => [r.studio, r]));
  // Validate every price line against the real rows: known location, positive, never above list, cap 25%.
  return parsed.options.slice(0, 3).map(o => {
    const prices: Record<string, [number, number]> = {};
    for (const p of o.prices) {
      const row = studios.get(p.studio);
      if (!row || !(p.price > 0)) continue;
      const list = Number(row.list_price || 0);
      const price = Math.round(list > 0 ? Math.min(p.price, list) : p.price);
      const eff = Math.max(0, Math.min(25, Math.round(Number(p.effective_discount) * 10) / 10));
      prices[p.studio] = [price, eff];
    }
    return {
      title: o.title.slice(0, 120),
      kind: 'ai' as const,
      angle: o.angle,
      why: o.why.slice(0, 600),
      prices,
      text: { headline: o.headline.slice(0, 300), benefit: o.benefit.slice(0, 1000) },
      mech: { simple: o.simple.slice(0, 400) },
    };
  });
}
