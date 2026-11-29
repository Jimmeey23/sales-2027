# 2027 offers: suggested changes, 30 Nov 2026

**Nothing here is applied.** The live offers were restored to their original values (only the team names were kept). Each suggestion appears in the app on the Planned offers page, and on the shareable page /offers-board#suggestions, with **Apply** and **Discard** buttons. Suggestions live in src/data/offerSuggestions2027.ts.

## Over the 25% cap
| Offer | Now | Suggested |
|---|---|---|
| The Class Cartel (Dec, KC) | 42.9%: recipient +1 class, buyer +2 classes | 21.5%: recipient gets 5 classes for 4; socks for buyers of 2+ cards |
| Cyber Monday Ransom Note (Nov) | 37.5%: 16 classes for the price of 10 | 18%: 10-class pack ₹15,929 (KK ₹10,332) |
| The Walking Red Flag (Dec) | 32–34%: up to 5 expired classes restored | 14.9% / 17.3%: up to 2 restored + bonus class + travel freeze; pop-ups 15% |
| Naughty, New & Slightly Overweight (Dec) | 33.3%: full price + 15 days, 2 passes, consult, socks | ~20%: 1-Month 15% off (₹17,203 / ₹12,406) + 1 guest pass, start by 20 Jan |
| The Christmas Eve Extortion (Dec) | 20% off, or full price + 15 days + private + kit (~70% value) | 15%: gift card ₹17,203 / ₹12,406; the VIP option is removed |

## Under the cap but more generous than needed
| Offer | Now | Suggested |
|---|---|---|
| Premature Evacuation (Jan) | 22.8–24.5% on ~90 early renewals | 14.3%: 1–2 bonus classes or 3–7 days, no consult |
| Stockholm Syndrome: Annual (Jan, KC) | 23.7% | 17.5%: 15% off + 1 private + quarterly check-ins |
| Platinum Tier Delusion (Mar) | 23.1% | 16%: the 9 extra days are dropped |
| The Glute Walk of Shame (Mar) | 24.5% | 17.1–17.3%: weekly credit capped at ₹2,000 (KK ₹1,500) |
| Last Seen Wearing Leggings (Apr) | 24.8% | 18%: 3M ₹47,441, no free private; pop-ups 15% |
| Humiliate Me in Private (May, KC) | 24.4% | 18.2%: 10% off + 1 bonus private |
| Mom's Gone Rogue (May, PU) | 24.3% | 20%: 10% off + guest pass |
| The Insufferably Smug Annual (Aug) | 24.1% | 21%: standard 20% + 2028 price lock; bonus days, gift classes and quarterly checks dropped |
| Partners in Crime (Sep) | 24.3% | 20%: standard lapsed 15% |
| The Pre-Diwali Prenup (Sep) | 23.2% | 16%: the 14 extra days are dropped |
| FOMO, Fatso (Oct) | 24.4% | 18.5%: 15% off annual + gold card, private, 2 passes |
| Mothers I'd Like to Tuck (Oct) | 23.4–24.5% | 15–17%: gift card 10% off; the 7 extra days are dropped |
| Ghosted? We Saved Your Spot (PU, 7 months) | 24.3% | 15%: standard lapsed pack price ₹5,891 |
| Pop-up rows of Wanted / Lazy Bastard Rehab | 24.3% | 15% |

## Data clean-ups
- Your Future Self Is Unreliable, Kenkere House: price ₹13,136 → ₹14,595 (the offer is at list price).
- Generic Nov/Dec headlines rewritten. The "Kemps Corner Alibi" headline was showing at every studio.
- The Booty Black Market objective now describes the pack, not a 3-Month.
- Put a Ring On It keeps its mixed-term revenue (₹12L / ₹7.8L / ₹3.44L), now locked as an override.

## Left as designed (20–25%, deliberate)
Plank Or Pay (April floor price), Nine Month Sentence, Closure, Love at First Plié, Red Alert Red Hot, Euro Summer Eviction, Lazy Bastard Rehab, Drop-Ins With Benefits, Suspiciously Clean Record / Prove It pop-up rows. These are the standard 15% plus perks, or April's planned showpieces.
Note: The January Delulu Club shows 24.9% at Kemps Corner and 20% at the other studios, because the full refund at 20 classes is counted at KC only.

## Team names
Every offer now has a professional "Team name" (stored as mechanics.altName). It shows on the cards, in the offer sheet and in every export. See offer-fixes-spec.js for the full list.
