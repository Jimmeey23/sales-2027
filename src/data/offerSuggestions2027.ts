/* Suggested offer changes (30 Nov 2026). Nothing here is applied automatically: the Planned offers
   sheet shows each one with Apply and Discard. Keys are "month|offer name"; "*|name" matches every month.
   prices: location -> [suggested price ₹, suggested effective discount %]. */
export type SuggestionKind = 'cap' | 'generous' | 'data' | 'copy';
export interface OfferSuggestion {
  kind: SuggestionKind;
  why: string;
  prices: Record<string, [number, number]>;
  text: { headline?: string; benefit?: string; rationale?: string; objective?: string };
  mech: { simple?: string; calc?: string };
}
export const SUGGESTION_KIND_LABEL: Record<SuggestionKind, string> = { cap: 'Over the 25% cap', generous: 'More generous than needed', data: 'Data fix', copy: 'Copy fix' };
export const SUGGESTIONS: Record<string, OfferSuggestion> = {
  "11|Cyber Monday Ransom Note": {
    "kind": "cap",
    "why": "37.5% effective (6 free classes on 10) breaks the 25% cap and trains clients to wait for Cyber Monday. Suggest a clean 18% on the 10-class pack.",
    "prices": {
      "Kemps Corner": [
        15929,
        18
      ],
      "Bandra": [
        15929,
        18
      ],
      "Kenkere House": [
        10332,
        18
      ]
    },
    "text": {
      "headline": "Twelve hours. Twenty packs. No ransom negotiations.",
      "benefit": "10-Class Pack at 18% off (₹15,929 instead of ₹19,425; Kenkere House ₹10,332 instead of ₹12,600), valid 90 days. For first-time and existing pack clients. Limited to 20 purchases per studio.",
      "rationale": "A clear 18% on the 10-class pack closes Black Friday weekend for clients not ready for 3 months. The earlier 6-free-classes version (37.5% effective) broke the 25% cap and trains clients to wait for Cyber Monday."
    },
    "mech": {
      "simple": "10-class pack at 18% off, valid 90 days; first 20 buyers per studio.",
      "calc": "Give-away value: 18% off the 10-class pack (18% effective)."
    }
  },
  "12|Naughty, New & Slightly Overweight": {
    "kind": "cap",
    "why": "Full price plus 15 bonus days, 2 guest passes, a consult and socks is about 33% effective, over the cap. Suggest the standard newcomer 15% plus 1 guest pass and the flexible start date.",
    "prices": {
      "Kemps Corner": [
        17203,
        20
      ],
      "Bandra": [
        17203,
        20
      ],
      "Kenkere House": [
        12406,
        20
      ]
    },
    "text": {
      "headline": "Buy it in December. Start it in January. Thank yourself in February.",
      "benefit": "Buy a 1-Month Unlimited between 1 and 31 Dec at the standard 15% off (₹17,203; Kenkere House ₹12,406; pop-ups 10-class pack with 2 bonus classes) and activate it any time up to 20 Jan. Includes 1 guest pass to bring a friend to any class.",
      "rationale": "Pre-sells January starts with December cash at the standard newcomer 15%. The flexible start date is the real hook for holiday travellers. The earlier version (full price plus 15 bonus days, 2 guest passes, a consult and socks) gave away about a third of the month, above the 25% cap."
    },
    "mech": {
      "simple": "Newcomers buy 1 Month in December at 15% off, start any time up to 20 January, and get a guest pass for a friend.",
      "calc": "Give-away value: 15% off plus 1 guest pass (about 20% effective)."
    }
  },
  "12|The Walking Red Flag": {
    "kind": "cap",
    "why": "Restoring up to 5 classes plus a bonus class is 32–34% effective. Capping restored classes at 2 keeps the guilt-free comeback at about 15–17%.",
    "prices": {
      "Kemps Corner": [
        20239,
        14.9
      ],
      "Bandra": [
        20239,
        14.9
      ],
      "Kenkere House": [
        14595,
        17.3
      ],
      "Pop-up": [
        5891,
        15
      ]
    },
    "text": {
      "headline": "Your expired classes called. Two of them want to come home.",
      "benefit": "Buy a 1-Month Unlimited (₹20,239; Kenkere House ₹14,595) or a 12-Class Pack between 1 and 31 Dec and we restore up to 2 of your expired 2026 classes, add 1 bonus class if you buy before 20 Dec, and include a 14-day travel freeze so the holidays don't eat into your comeback. Pop-ups: 8-class pack at the standard 15% (₹5,891).",
      "rationale": "Restoring classes the client already paid for answers the guilt objection at almost no cash cost. Capping it at 2 restored classes (down from 5) keeps the offer at about 15–17% effective instead of 34%."
    },
    "mech": {
      "simple": "Buy a 1 Month or 12-class pack and up to 2 expired 2026 classes come back, plus a bonus class before 20 Dec and a 14-day travel freeze.",
      "calc": "Give-away value: up to 2 restored + 1 bonus class (14.9–17.3% effective)."
    }
  },
  "12|The Class Cartel": {
    "kind": "cap",
    "why": "Recipient bonus plus 2 free classes for the buyer is 42.9% effective. Keep the bonus with the recipient (the new client) and drop the buyer classes: 21.5%.",
    "prices": {
      "Kemps Corner": [
        7088,
        21.5
      ]
    },
    "text": {
      "headline": "Buy four. They get five. Everyone gets a January habit.",
      "benefit": "Buy a 4-Class Pack gift card (₹7,088) between 1 and 24 Dec in holiday packaging: the recipient gets 5 classes instead of 4. Buy 2 or more cards and you get a pair of grip socks.",
      "rationale": "The bonus sits with the recipient, who is the new client we want. The buyer's 2 free classes, which took the offer to 42.9% effective, are removed."
    },
    "mech": {
      "simple": "4-class gift card loads 5 classes for the recipient; buy 2 or more cards and get a pair of grip socks.",
      "calc": "Give-away value: +1 class for the recipient, socks on 2+ cards (21.5% effective)."
    }
  },
  "12|The Christmas Eve Extortion": {
    "kind": "cap",
    "why": "The full-price option (15 bonus days, a private class and a welcome kit) is worth about 70% of the price. Suggest one clear 15% gift-card price.",
    "prices": {
      "Kemps Corner": [
        17203,
        15
      ],
      "Bandra": [
        17203,
        15
      ],
      "Kenkere House": [
        12406,
        15
      ]
    },
    "text": {
      "headline": "Last-minute gift. First-class workout. Twelve hours only.",
      "benefit": "24 Dec only, 9 am to 9 pm on WhatsApp, capped at 30 cards: a 1-Month Unlimited gift card at 15% off (₹17,203 instead of ₹20,239; Kenkere House ₹12,406), delivered as a printed card or a digital voucher.",
      "rationale": "One clear price for last-minute gift buyers. The full-price option with 15 bonus days, a private class and a welcome kit was worth roughly 70% of the price and is removed."
    },
    "mech": {
      "simple": "24 Dec only, 30 cards: 1-Month gift card at 15% off.",
      "calc": "Give-away value: 15% off (15% effective)."
    }
  },
  "1|Premature Evacuation (Of Funds)": {
    "kind": "generous",
    "why": "22.8–24.5% effective on about 90 early renewals, most of whom would renew anyway. The reward only needs to move the date: about 14%.",
    "prices": {
      "Kemps Corner": [
        19688,
        14.3
      ],
      "Bandra": [
        19688,
        14.3
      ],
      "Kenkere House": [
        13125,
        14.3
      ]
    },
    "text": {
      "benefit": "The earlier you renew, the more you get. 7+ days before expiry: 1 bonus class on an 8-class pack or bigger, or 3 extra days on a membership. 14+ days before expiry: 2 bonus classes on a 12-class pack or bigger (₹19,688 for a 12-class pack; Kenkere House ₹13,125), or 7 extra days and 1 extra freeze on a 3-Month or longer. Full price, no % off.",
      "rationale": "Renewals cluster at the expiry date and members who leave it to the last day lapse more. A reward that grows with how early they commit moves the decision and protects price. Extras are trimmed to about 14% effective (from up to 24.5%): these are the highest-volume renewals of the quarter and most would renew anyway, so the reward only needs to move the date."
    },
    "mech": {
      "simple": "Renew early at full price: 7+ days early earns a bonus class or 3 extra days; 14+ days early earns 2 bonus classes, or 7 days and a freeze."
    }
  },
  "1|Stockholm Syndrome: Annual Pass": {
    "kind": "generous",
    "why": "15% off plus double freezes, 2 privates, 2 guest passes and quarterly consults is 23.7%. Keep 15% off, 1 private and the quarterly check-ins: about 17.5%.",
    "prices": {
      "Kemps Corner": [
        186532,
        17.5
      ]
    },
    "text": {
      "benefit": "Annual Unlimited at 15% off (₹1,86,532 instead of ₹2,19,450) with the standard Annual perks, 1 private session, and a 30-minute trainer consult every quarter (4 in the year) to reset goals."
    },
    "mech": {
      "simple": "Annual Unlimited at 15% off, with 1 private session and a trainer check-in every quarter."
    }
  },
  "8|The Insufferably Smug Annual": {
    "kind": "generous",
    "why": "Kitchen-sink perks put it at 24.1%. The 2028 price lock does the selling; drop bonus days, gift classes and quarterly checks: about 21%.",
    "prices": {
      "Kemps Corner": [
        175560,
        21
      ],
      "Bandra": [
        175560,
        21
      ],
      "Kenkere House": [
        124992,
        21
      ]
    },
    "text": {
      "benefit": "Five days only. Annual Unlimited at the standard 20% (net ₹1,75,560; Kenkere House ₹1,24,992) with your 2028 renewal price locked at 2027 rates in writing, 12 freeze days to use whenever your year goes sideways, 48-hour priority booking all year, and your name on the Annual Wall. Prefer not to pay in one go? The same lock on the monthly instalment route (₹14,438 a month × 12), card on file, non-cancellable for 12 months. Upgrading from a live 3-Month or 6-Month? The unused balance is credited in full.",
      "rationale": "A price lock costs nothing in 2027 and answers the renewal-price objection a year early, so the annual sells on certainty rather than a deeper cut. Every lock is a 2028 renewal already in the book. Bonus days, gift classes and quarterly checks are dropped so the offer sits near the standard 20% rather than at the 25% ceiling."
    },
    "mech": {
      "simple": "Annual at the standard 20% off, 13–17 Aug only, with your 2028 price locked, 12 freeze days, priority booking and your name on the Annual Wall. Monthly instalments available."
    }
  },
  "10|FOMO, Fatso": {
    "kind": "generous",
    "why": "18% off plus hoodie, priority booking and 4 passes is 24.4%. Dhanteras itself drives the purchase; 15% off plus a gold card, a private and 2 passes is about 18.5%.",
    "prices": {
      "Kemps Corner": [
        186533,
        18.5
      ],
      "Bandra": [
        186533,
        18.5
      ],
      "Kenkere House": [
        132804,
        18.5
      ]
    },
    "text": {
      "benefit": "Annual Unlimited at 15% off (₹1,86,533; Kenkere House ₹1,32,804) with a gold-foil membership card, 1 private session and 2 guest passes. One day only.",
      "rationale": "Dhanteras is a day when clients expect to make a big purchase, and an Annual is the largest single sale the studio can make. The perks are trimmed (from 18% off plus a hoodie, priority booking and 4 passes, 24.4% effective) because the day itself does the selling."
    },
    "mech": {
      "simple": "One day only: Annual Unlimited at 15% off, with a gold card, a private session and 2 guest passes."
    }
  },
  "9|Partners in Crime & Joint Inflammation": {
    "kind": "generous",
    "why": "17% off plus perks is 24.3% for a lapsed 1-Month. Use the standard lapsed 15% and keep the trainer check-ins: about 20%.",
    "prices": {
      "Kemps Corner": [
        17203,
        20
      ],
      "Bandra": [
        17203,
        20
      ],
      "Kenkere House": [
        12406,
        20
      ]
    },
    "text": {
      "benefit": "Come back on a 1-Month Unlimited at the standard 15% off (₹17,203; Kenkere House ₹12,406) with a named trainer as your partner in crime: a 15-minute check-in in week 1 and week 3, and 1 guest pass if you want company. Renew at the end of the month and get the \"Partners in Crime\" tee."
    },
    "mech": {
      "simple": "A returning client buys 1 month at 15% off with a named trainer checking in twice and a guest pass; renew and get the tee."
    }
  },
  "4|Last Seen Wearing Leggings": {
    "kind": "generous",
    "why": "18% off plus a free private is 24.8% in the month we most want to protect price. Keep the 18% comeback price without the private.",
    "prices": {
      "Kemps Corner": [
        47441,
        18
      ],
      "Bandra": [
        47441,
        18
      ],
      "Kenkere House": [
        34612,
        18
      ],
      "Pop-up": [
        5891,
        15
      ]
    },
    "text": {
      "benefit": "A personalised respond.io message: the client's own record as an image — last class date, days elapsed, their old regular slot, their best streak. Missing-persons voice: \"Last seen 14 August, 7am Signature, third barre from the window. Reward offered.\" Then the 3-Month Unlimited at ₹47,441 (list ₹57,855; Kenkere House ₹34,612). Pop-ups: 8-class pack at the standard 15% (₹5,891). Zero print run, zero staffing."
    },
    "mech": {
      "simple": "Lapsed clients get a personal message with their own class history, then a 3-Month at an 18% comeback price."
    }
  },
  "10|Mothers I'd Like to Tuck": {
    "kind": "generous",
    "why": "5% off plus a bonus class, a consult and 7 extra days is 23–24.5%. A 10% gift card with the consult and the buyer bonus class is about 17%.",
    "prices": {
      "Kemps Corner": [
        18215,
        17
      ],
      "Bandra": [
        18215,
        17
      ],
      "Kenkere House": [
        13136,
        17
      ],
      "Pop-up": [
        7655,
        15
      ]
    },
    "text": {
      "benefit": "Buy a 1-Month Unlimited gift card at 10% off (₹18,215; Kenkere House ₹13,136; pop-ups 10-class pack ₹7,655): the buyer gets 1 bonus class, and the recipient gets a 30-minute trainer consult when they book their first class within 14 days."
    },
    "mech": {
      "simple": "Buy a 1-Month gift card at 10% off: you get a bonus class; the recipient gets a free trainer consult."
    }
  },
  "5|Humiliate Me in Private, Coach": {
    "kind": "generous",
    "why": "10% off plus a bonus private and a virtual private is 24.4%. Keep 10% off plus the bonus private: 18.2%.",
    "prices": {
      "Kemps Corner": [
        47250,
        18.2
      ]
    },
    "text": {
      "benefit": "10-private pack at 10% off (₹47,250 instead of ₹52,500) plus 1 bonus private session."
    },
    "mech": {
      "simple": "10-private-session pack at 10% off, plus 1 bonus private."
    }
  },
  "3|Platinum Tier Delusion": {
    "kind": "generous",
    "why": "15% off plus 9 days, a freeze and early access is 23.1%. Early access costs nothing; drop the 9 days: about 16%.",
    "prices": {
      "Kemps Corner": [
        49177,
        16
      ],
      "Bandra": [
        49177,
        16
      ],
      "Kenkere House": [
        35878,
        16
      ]
    },
    "text": {
      "benefit": "Renew on a 3-Month Unlimited at 15% off (₹49,177; Kenkere House ₹35,878) plus 1 extra freeze, and get Platinum status for the anniversary: 48-hour early access to the April limited editions (the 9-Month Unlimited and the 9-Class Pack), first pick of numbered 9-Month keys and a reserved spot at the Golden Glute Awards."
    },
    "mech": {
      "simple": "Renew on a 3-Month at 15% off with an extra freeze, plus first access to the April anniversary offers."
    }
  },
  "9|The Pre-Diwali Prenup": {
    "kind": "generous",
    "why": "15% off a 6-Month plus 14 days, 2 freezes and a consult is 23.2%. Drop the 14 days: about 16%.",
    "prices": {
      "Kemps Corner": [
        96658,
        16
      ],
      "Bandra": [
        96658,
        16
      ],
      "Kenkere House": [
        69883,
        16
      ]
    },
    "text": {
      "benefit": "Renew on a 6-Month Unlimited at 15% off (₹96,658; Kenkere House ₹69,883) plus 2 extra festive freezes and a 30-minute \"damage report\" trainer consult in November."
    },
    "mech": {
      "simple": "Renew on a 6-Month at 15% off, with 2 festive freezes and a trainer consult in November."
    }
  },
  "3|The Glute Walk of Shame": {
    "kind": "generous",
    "why": "Weekly credit up to ₹3,500 plus a free class is 24.5%. Cap credit at ₹2,000 (Kenkere ₹1,500): about 17%.",
    "prices": {
      "Kemps Corner": [
        20239,
        17.1
      ],
      "Bandra": [
        20239,
        17.1
      ],
      "Kenkere House": [
        14595,
        17.3
      ]
    },
    "text": {
      "benefit": "First comeback class free, no questions asked. Then a 1-Month Unlimited at full price (₹20,239; Kenkere House ₹14,595); every week with 3 or more classes earns ₹500 in credit (Kenkere House ₹375), up to ₹2,000 (₹1,500), spent on the next membership or pack."
    },
    "mech": {
      "simple": "Lapsed clients get a free comeback class, then 1 month at full price; every week with 3+ classes earns credit (up to ₹2,000) for the next purchase."
    }
  },
  "*|Ghosted? We Saved Your Spot": {
    "kind": "generous",
    "why": "Runs in most months at 24.3%, which trains pop-up clients to lapse for a deal. Use the standard 15% lapsed pack price.",
    "prices": {
      "Pop-up": [
        5891,
        15
      ]
    },
    "text": {
      "benefit": "8-class pack at the standard 15% lapsed-client discount (₹5,891 instead of ₹6,930).",
      "rationale": "A small pack is the easiest yes for a lapsed drop-in client. It runs most months, so it stays at the standard 15% (it was 14% off plus a bonus class, 24.3% effective) to avoid training pop-up clients to lapse for a deal."
    },
    "mech": {
      "simple": "For lapsed pop-up clients: 8-class pack at the standard 15% off."
    }
  },
  "5|Mom's Gone Rogue": {
    "kind": "generous",
    "why": "14% off plus a guest pass is 24.3%. 10% off plus the guest pass is about 20%.",
    "prices": {
      "Pop-up": [
        6237,
        20
      ]
    },
    "text": {
      "benefit": "8-class pack at 10% off (₹6,237 instead of ₹6,930) plus 1 guest pass to bring her mother or a friend."
    },
    "mech": {
      "simple": "8-class pack at 10% off, plus 1 guest pass."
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
  "10|Lazy Bastard Rehab": {
    "kind": "generous",
    "why": "The pop-up row is 24.3%. Use the standard 15% lapsed pack price.",
    "prices": {
      "Pop-up": [
        5891,
        15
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
    "why": "Headline reads like a banner, and the pop-up row is 24.3%; suggest the plan voice and the standard 15% for pop-ups.",
    "prices": {
      "Pop-up": [
        5891,
        15
      ]
    },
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
  }
};
