/* Suggested offer changes (30 Nov 2026, revised: aim for 20–24% effective, inside the 25% cap). Nothing here is applied automatically: the Planned offers
   sheet shows each one with Apply and Discard. Keys are "month|offer name"; "*|name" matches every month.
   prices: location -> [suggested price ₹, suggested effective discount %]. */
export type SuggestionKind = 'cap' | 'generous' | 'data' | 'copy' | 'boost';
export interface OfferSuggestion {
  kind: SuggestionKind;
  why: string;
  prices: Record<string, [number, number]>;
  text: { headline?: string; benefit?: string; rationale?: string; objective?: string };
  mech: { simple?: string; calc?: string; when?: string; bullets?: string[] };
}
export const SUGGESTION_KIND_LABEL: Record<SuggestionKind, string> = { cap: 'Over the 25% cap', generous: 'More generous than needed', data: 'Data fix', copy: 'Copy fix', boost: 'Make it work harder' };
export const SUGGESTIONS: Record<string, OfferSuggestion> = {
  "11|Cyber Monday Ransom Note": {
    "kind": "cap",
    "why": "16 classes for the price of 10 is 37.5% effective, over the 25% cap. 13 for 10 keeps the free-classes headline and the 20-buyer scarcity at about 23%.",
    "prices": {
      "Kemps Corner": [
        19425,
        23.1
      ],
      "Bandra": [
        19425,
        23.1
      ],
      "Kenkere House": [
        12600,
        23.1
      ]
    },
    "text": {
      "headline": "Ransom demand: 10 classes. We release 13. Twelve hours only.",
      "benefit": "Buy 10 classes, get 3 free: 13 classes for ₹19,425 (Kenkere House ₹12,600), with 90-day validity. For first-time and existing pack clients. Limited to 20 purchases per studio.",
      "rationale": "Three free classes is still an easy, loud Cyber Monday message and a real reason to buy today, without the 37.5% give-away that trains clients to wait for the sale."
    },
    "mech": {
      "simple": "13 classes for the price of 10, valid 90 days; first 20 buyers per studio.",
      "calc": "Give-away value: 3 free classes on 10 paid (23.1% effective)."
    }
  },
  "12|Naughty, New & Slightly Overweight": {
    "kind": "cap",
    "why": "15 bonus days, 2 guest passes, a consult and socks is about 33% effective, over the cap. Keeping it at full price with 7 bonus days, a guest pass and socks protects the cash price and lands at about 23%.",
    "prices": {
      "Kemps Corner": [
        20239,
        23
      ],
      "Bandra": [
        20239,
        23
      ],
      "Kenkere House": [
        14595,
        23
      ]
    },
    "text": {
      "headline": "Buy it in December. Start it by 20 January. Get an extra week on us.",
      "benefit": "Buy a 1-Month Unlimited at full price (₹20,239; Kenkere House ₹14,595) between 1 and 31 Dec and activate it any time up to 20 Jan. You get 7 bonus days, 1 guest pass to bring a friend, and a pair of P57 grip socks.",
      "rationale": "Pre-sells January starts with December cash at full price. The extra week and the flexible start date answer the holiday-travel objection, and the guest pass brings the next newcomer. The earlier version gave away about a third of the month."
    },
    "mech": {
      "simple": "Newcomers buy 1 Month in December at full price, start by 20 January, and get 7 bonus days, a guest pass and grip socks.",
      "calc": "Give-away value: 7 bonus days + guest pass + socks (about 23% effective)."
    }
  },
  "12|The Walking Red Flag": {
    "kind": "cap",
    "why": "Restoring up to 5 expired classes plus a bonus class is 32–34% effective. Up to 3 restored classes keeps the amnesty generous at about 22%.",
    "prices": {
      "Kemps Corner": [
        20239,
        22.9
      ],
      "Bandra": [
        20239,
        22.9
      ],
      "Kenkere House": [
        14595,
        21.6
      ]
    },
    "text": {
      "headline": "Your expired classes called. Three of them want to come home.",
      "benefit": "Buy a 1-Month Unlimited (₹20,239; Kenkere House ₹14,595) or a 12-Class Pack between 1 and 31 Dec and we restore up to 3 of your expired 2026 classes, add 1 bonus class if you buy before 20 Dec, and include a 14-day travel freeze so the holidays don't eat into your comeback.",
      "rationale": "Restoring classes the client already paid for answers the guilt objection at almost no cash cost. Three restored classes plus the bonus is still a real comeback gift, inside the 25% cap."
    },
    "mech": {
      "simple": "Buy a 1 Month or 12-class pack and up to 3 expired 2026 classes come back, plus a bonus class before 20 Dec and a 14-day travel freeze.",
      "calc": "Give-away value: up to 3 restored + 1 bonus class (21.6–22.9% effective)."
    }
  },
  "12|The Class Cartel": {
    "kind": "cap",
    "why": "Recipient bonus plus 2 free classes for every buyer is 42.9% effective. Keep the recipient's fifth class and pay the buyer through the referral ladder only when the recipient buys: about 21.5% up front.",
    "prices": {
      "Kemps Corner": [
        7088,
        21.5
      ]
    },
    "text": {
      "headline": "Buy four. They get five. You get paid when they get hooked.",
      "benefit": "Buy a 4-Class Pack gift card (₹7,088) between 1 and 24 Dec in holiday packaging: the recipient gets 5 classes instead of 4. Buy 2 or more cards and you get a pair of grip socks. When your recipient buys a membership or pack, you earn the referral reward (7 days or 2 classes).",
      "rationale": "The bonus sits with the recipient, who is the new client we want, and the buyer's reward is paid only when that recipient converts."
    },
    "mech": {
      "simple": "4-class gift card loads 5 classes for the recipient; socks for 2+ cards, and the buyer earns the referral reward when the recipient buys.",
      "calc": "Give-away value: +1 class for the recipient, socks on 2+ cards (21.5% effective); referral reward paid on conversion."
    }
  },
  "12|The Christmas Eve Extortion": {
    "kind": "cap",
    "why": "The full-price option (15 bonus days, a private class and a welcome kit) is worth about 70% of the price. Keep both options, with option B at 7 bonus days and the welcome kit: both near 20%.",
    "prices": {
      "Kemps Corner": [
        16191,
        21
      ],
      "Bandra": [
        16191,
        21
      ],
      "Kenkere House": [
        11676,
        21
      ]
    },
    "text": {
      "headline": "The Dec 24th Ransom Drop: 20% off, or full price with an extra week.",
      "benefit": "24 Dec only, 9 am to 9 pm on WhatsApp, capped at 30 cards. Option A: a 1-Month Unlimited gift card at 20% off (₹16,191, list ₹20,239; Kenkere House ₹11,676). Option B: pay full price and the recipient gets 7 bonus days and a P57 welcome kit.",
      "rationale": "A choice between a clear one-day 20% and a premium full-price bundle catches both deal-hunters and gift-givers who don't want a discounted gift, without the 70% give-away."
    },
    "mech": {
      "simple": "Dec 24 only, 30 cards: 1-Month gift card at 20% off, or full price with 7 bonus days and a welcome kit.",
      "calc": "Give-away value: option A 20%; option B 7 days + kit (about 21%)."
    }
  },
  "1|Premature Evacuation (Of Funds)": {
    "kind": "generous",
    "why": "About 90 early renewals sit at 22.8–24.5%. Dropping only the trainer consult on the 14-day tier keeps every bonus class and day, at about 21.5–22.5%.",
    "prices": {
      "Kemps Corner": [
        19688,
        21.5
      ],
      "Bandra": [
        19688,
        21.5
      ],
      "Kenkere House": [
        13125,
        22.5
      ]
    },
    "text": {
      "benefit": "The earlier you renew, the more you get. 7+ days before expiry: 2 bonus classes on an 8-class pack or bigger, or 3 extra days and 1 extra freeze on a membership. 14+ days before expiry: 3 bonus classes on a 12-class pack or bigger (₹19,688 for a 12-class pack; Kenkere House ₹13,125), or, on a 3-Month or longer, 9 extra days and 1 extra freeze. Full price, no % off."
    },
    "mech": {
      "simple": "Renew early at full price and get extras: 7+ days early earns bonus classes or days; 14+ days early earns more."
    }
  },
  "1|Stockholm Syndrome: Annual Pass": {
    "kind": "generous",
    "why": "15% off plus double freezes, 2 privates, 2 guest passes and quarterly consults is 23.7%. Keep the privates, passes and check-ins and use the standard Annual freezes: about 22%.",
    "prices": {
      "Kemps Corner": [
        186532,
        22
      ]
    },
    "text": {
      "benefit": "Annual Unlimited at 15% off (₹1,86,532 instead of ₹2,19,450) with the standard Annual perks, 2 private sessions, 2 guest passes, and a 30-minute trainer consult every quarter (4 in the year) to reset goals."
    },
    "mech": {
      "simple": "Annual Unlimited at 15% off, with 2 private sessions, 2 guest passes and a trainer check-in every quarter."
    }
  },
  "3|The Glute Walk of Shame": {
    "kind": "generous",
    "why": "Weekly credit up to ₹3,500 plus a free class is 24.5%. Up to ₹3,000 (Kenkere ₹2,250) keeps the weekly reward meaningful at about 22%.",
    "prices": {
      "Kemps Corner": [
        20239,
        22
      ],
      "Bandra": [
        20239,
        22
      ],
      "Kenkere House": [
        14595,
        21.5
      ]
    },
    "text": {
      "benefit": "First comeback class free, no questions asked. Then a 1-Month Unlimited at full price (₹20,239; Kenkere House ₹14,595); every week with 3 or more classes earns ₹750 in credit (Kenkere House ₹560), up to ₹3,000 (₹2,250), spent on the next membership or pack."
    },
    "mech": {
      "simple": "Lapsed clients get a free comeback class, then 1 month at full price; every week with 3+ classes earns credit (up to ₹3,000) for the next purchase."
    }
  },
  "4|Last Seen Wearing Leggings": {
    "kind": "generous",
    "why": "18% off plus a free in-studio private is 24.8% in the month we most want to protect price. A virtual private keeps the form reset at about 22%.",
    "prices": {
      "Kemps Corner": [
        47441,
        22
      ],
      "Bandra": [
        47441,
        22
      ],
      "Kenkere House": [
        34612,
        21.6
      ]
    },
    "text": {
      "benefit": "A personalised respond.io message: the client's own record as an image — last class date, days elapsed, their old regular slot, their best streak. Missing-persons voice: \"Last seen 14 August, 7am Signature, third barre from the window. Reward offered.\" Then the 3-Month Unlimited at ₹47,441 (list ₹57,855; Kenkere House ₹34,612), plus one virtual private to rebuild form. Zero print run, zero staffing."
    },
    "mech": {
      "simple": "Lapsed clients get a personal message with their own class history, then a 3-Month at a comeback price plus 1 virtual private."
    }
  },
  "8|The Insufferably Smug Annual": {
    "kind": "generous",
    "why": "Kitchen-sink perks put it at 24.1%. The 2028 price lock does the selling; keep the bonus days and one gift class, drop the quarterly checks: about 22.5%.",
    "prices": {
      "Kemps Corner": [
        175560,
        22.5
      ],
      "Bandra": [
        175560,
        22.5
      ],
      "Kenkere House": [
        124992,
        22.5
      ]
    },
    "text": {
      "benefit": "Five days only. Annual Unlimited at the standard 20% (net ₹1,75,560; Kenkere House ₹1,24,992) with your 2028 renewal price locked at 2027 rates in writing, 15 bonus days, 12 freeze days, 1 transferable gift class, 48-hour priority booking all year, and your name on the Annual Wall. Monthly instalment route available (₹14,438 a month × 12), card on file, non-cancellable for 12 months. Upgrading from a live 3-Month or 6-Month? The unused balance is credited in full."
    },
    "mech": {
      "simple": "Annual at the standard 20% off, 13–17 Aug only, with your 2028 price locked, 15 bonus days, 12 freeze days, a gift class, priority booking and your name on the Annual Wall. Monthly instalments available."
    }
  },
  "10|FOMO, Fatso": {
    "kind": "generous",
    "why": "18% off plus hoodie, priority booking, a private and 4 passes is 24.4%. Keep 18% off, the gold card, the private, priority booking and 2 passes: about 22.5%.",
    "prices": {
      "Kemps Corner": [
        179949,
        22.5
      ],
      "Bandra": [
        179949,
        22.5
      ],
      "Kenkere House": [
        128117,
        22.5
      ]
    },
    "text": {
      "benefit": "Annual Unlimited at 18% off (₹1,79,949; Kenkere House ₹1,28,117) with a gold-foil membership card, 1 private session, 2 guest passes and priority booking for the year. One day only."
    },
    "mech": {
      "simple": "One day only: Annual Unlimited at 18% off, with a gold card, a private session, 2 guest passes and priority booking."
    }
  },
  "*|Ghosted? We Saved Your Spot": {
    "kind": "generous",
    "why": "Runs in most months at 24.3%, close to the cap all year. 10% off plus the bonus class keeps it attractive at 20%.",
    "prices": {
      "Pop-up": [
        6237,
        20
      ]
    },
    "text": {
      "benefit": "8-class pack at 10% off (₹6,237 instead of ₹6,930) plus 1 bonus class."
    },
    "mech": {
      "simple": "For lapsed pop-up clients: 8-class pack at 10% off, plus 1 extra class."
    }
  },
  "4|Your Future Self Is Unreliable": {
    "kind": "data",
    "why": "Kenkere House is priced at ₹13,136 (10% off) though the offer is at list price. Suggest ₹14,595.",
    "prices": {
      "Kenkere House": [
        14595,
        16
      ]
    },
    "text": {},
    "mech": {}
  },
  "11|The Booty Black Market": {
    "kind": "copy",
    "why": "Headline reads like a banner, and the objective describes a 3-Month though the offer is a 10-class pack.",
    "prices": {},
    "text": {
      "headline": "Twelve classes for the price of ten. Black Friday, first-timers only.",
      "objective": "Turn Black Friday first-timers into regulars with a 12-class start, without asking for a 3-month commitment."
    },
    "mech": {}
  },
  "11|The Glute Custody Battle": {
    "kind": "copy",
    "why": "Headline reads like a banner; suggest one in the plan voice.",
    "prices": {},
    "text": {
      "headline": "Renew early. The longer you stay, the more you keep."
    },
    "mech": {}
  },
  "11|Wanted: Dead or Deadlifting": {
    "kind": "copy",
    "why": "Headline reads like a banner; suggest one in the plan voice.",
    "prices": {},
    "text": {
      "headline": "Reward offered: one private session, on us, the day you come back."
    },
    "mech": {}
  },
  "12|Till Debt Do Us Part": {
    "kind": "copy",
    "why": "Headline reads like a banner; suggest one in the plan voice.",
    "prices": {},
    "text": {
      "headline": "Renew before the holidays. Freeze straight through wedding season."
    },
    "mech": {}
  },
  "1|Texting Your Toxic Ex": {
    "kind": "boost",
    "why": "The text has no deadline, so 'later' wins. A 7-day expiry from the text turns curiosity into a decision without adding a rupee of discount.",
    "prices": {},
    "text": {
      "benefit": "A personal 9 pm \"u up?\" WhatsApp from their old trainer, then ₹500 off a 1-Month Unlimited or bigger for every month they have been away, up to ₹4,000 (8 months). The price is held for 7 days from the text. Away 5 months: the 1-Month is ₹17,739 instead of ₹20,239."
    },
    "mech": {
      "bullets": [
        "Old trainer sends a personal 9 pm \"u up?\" WhatsApp",
        "₹500 off a 1-Month or bigger for every month away (max ₹4,000)",
        "Price held for 7 days from the text",
        "For clients lapsed 60+ days"
      ]
    }
  },
  "5|The “Look What You Lost” Tour": {
    "kind": "boost",
    "why": "The tour has no clock, so the 3-Month upsell can drift past May. A 30-day window to finish and 7 days to claim the 3-Month price keeps the second purchase inside the plan.",
    "prices": {},
    "text": {
      "benefit": "Come back on a 1-Month Unlimited at full price (₹20,239) and get a tour pass with four stops: four different formats or trainers, one per week. Finish all four within 30 days and unlock a 3-Month Unlimited at 20% off (₹46,284), claimable within 7 days of the last stamp, plus a glow-up photo shoot in studio."
    },
    "mech": {
      "bullets": [
        "Come back on a 1-Month Unlimited at full price",
        "Tour pass: 4 formats or trainers, one a week, finished within 30 days",
        "Then a 3-Month at 20% off, claimed within 7 days of the last stamp",
        "Plus a glow-up photo shoot in studio"
      ]
    }
  },
  "5|Mother's Day Guilt Trip": {
    "kind": "boost",
    "why": "One day and a 3-Month minimum gives this 1 planned buyer. Running 7–9 May and letting 1-Month buyers in with a 2-class gift widens it without touching the 3-Month price.",
    "prices": {},
    "text": {
      "benefit": "7–9 May. Buy a 3-Month Unlimited or bigger at the standard price (₹57,855) and get a 4-class pack gift card for your mother (or anyone who raised you), in a card she can frame. Buy a 1-Month at the standard price and she gets a 2-class gift card."
    },
    "mech": {
      "when": "7–9 May (Mother's Day weekend)",
      "bullets": [
        "7–9 May (Mother's Day weekend)",
        "3-Month or bigger at the standard price: 4-class gift card for your mother",
        "1-Month at the standard price: 2-class gift card",
        "In a card she can frame"
      ]
    }
  },
  "6|The Newcomers Honey Trap": {
    "kind": "boost",
    "why": "Only a 3-Month buyer gets anything back, so newcomers not ready for 3 months walk. Adding the Situationship path (half back on a 1-Month) catches them at about 19.5% effective, still inside the cap.",
    "prices": {
      "Kemps Corner": [
        7875,
        19.5
      ],
      "Bandra": [
        7875,
        19.5
      ],
      "Kenkere House": [
        6038,
        19.5
      ]
    },
    "text": {
      "benefit": "Newcomers 2-Week Unlimited at ₹7,875 with a named trainer and a written 2-week plan on day one. Buy within 7 days of the 2 weeks ending: half (₹3,938) comes off a 1-Month Unlimited, or the full ₹7,875 comes off a 3-Month Unlimited."
    },
    "mech": {
      "bullets": [
        "Newcomers 2-Week Unlimited with a named trainer and a written plan",
        "Buy within 7 days of the 2 weeks ending",
        "Half the price comes off a 1-Month",
        "All of it comes off a 3-Month"
      ]
    }
  },
  "6|Dad Bod Intervention": {
    "kind": "boost",
    "why": "A 48-hour window is too short for gifting; most gifts are bought in the week before. Opening it 14–20 Jun gives members time to buy without changing the price.",
    "prices": {},
    "text": {
      "benefit": "14–20 June. A 4-class pack gift for him at 20% off (₹5,670). If he books his first class within 14 days, the member earns on the referral ladder (1 bonus class)."
    },
    "mech": {
      "when": "14–20 Jun (Father's Day week)",
      "bullets": [
        "4-class pack gift for him at 20% off",
        "He books his first class within 14 days: member earns 1 bonus class",
        "Father's Day week, 14–20 Jun"
      ]
    }
  },
  "7|Red Alert, Red Hot": {
    "kind": "data",
    "why": "If July has no IMD red alert, the flash never runs and its revenue is lost. A fallback date (26 Jul) guarantees the spike.",
    "prices": {},
    "text": {
      "benefit": "12-class pack at 15% off (₹16,734) plus 1 bonus class, valid 60 days longer than usual. Runs for 12 hours on the first IMD red-alert day in July, announced that morning; if there is no red alert by 25 July, it runs on 26 July."
    },
    "mech": {
      "bullets": [
        "12-class pack at 15% off",
        "1 bonus class and 60 extra days of validity",
        "12 hours on the first IMD red-alert day in July",
        "No red alert by 25 Jul? It runs on 26 Jul"
      ]
    }
  },
  "9|Palpitations Pricing": {
    "kind": "boost",
    "why": "29 Sep is a Wednesday; a single weekday loses the clients who decide over a call with family. 48 hours (28–29 Sep) keeps the urgency and doubles the window.",
    "prices": {},
    "text": {
      "benefit": "28–29 September (World Heart Day). 3-Month Unlimited at 18% off (₹47,441) with a free heart-rate and fitness assessment at the start and the end."
    },
    "mech": {
      "when": "28–29 Sep (48 hours)",
      "bullets": [
        "3-Month Unlimited at 18% off",
        "Free heart-rate and fitness check at the start and end",
        "48 hours: 28–29 Sep (World Heart Day)"
      ]
    }
  },
  "2|Closure (Finally)": {
    "kind": "boost",
    "why": "The free comeback class only converts if it gets booked. Having the desk book it on the call, with the 72-hour price written on a card handed after class, removes the two places this offer leaks.",
    "prices": {},
    "text": {
      "benefit": "Lapsed 61–365 days: one free comeback class, no questions asked, booked by the desk on the call. After class they get a card with their 72-hour price: the standard 15% off a 1-Month Unlimited (₹17,203) or a 3-Month Unlimited (₹49,177) with 7 extra days."
    },
    "mech": {
      "bullets": [
        "For clients lapsed 61–365 days",
        "One free comeback class, booked by the desk on the call",
        "Card after class with their 72-hour price",
        "Standard 15% off a 1-Month or 3-Month, plus 7 extra days"
      ]
    }
  }
};
