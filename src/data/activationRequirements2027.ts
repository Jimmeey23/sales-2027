/* Month-wise requirements to activate the 2027 plan: the activations (events and in-studio
   mechanics) from each month's plan, the operational items they need (physical kit, events,
   capacity, staffing; CRM set-ups are deliberately left out) and the collateral to produce.
   Per-offer collateral (hero creative, WhatsApp, email, desk card, trainer script) is added
   automatically from the planned offers; the items here are the month-specific extras.
   studios: omitted = all four locations; 'core' = Kemps Corner, Bandra and Kenkere House. */

export type ReqOwner = 'Studio manager' | 'Marketing' | 'Front desk' | 'Trainers' | 'Sales lead' | 'Operations';
export interface ReqItem {
  item: string;
  detail: string;
  owner: ReqOwner;
  due: string; // 'DD Mon' in 2027 (or late 2026 for January prep)
  studios?: 'core' | string[];
}
export interface MonthActivationPlan {
  month: number;
  theme: string;
  activations: { name: string; when: string; what: string; studios?: 'core' | string[]; alert?: boolean }[];
  ops: ReqItem[];
  collateral: ReqItem[];
}

export const REQUIREMENTS_2027: MonthActivationPlan[] = [
  {
    month: 1,
    theme: 'Resolution Season',
    activations: [
      {
        name: 'Delulu Club wall',
        when: '2–31 Jan',
        what: 'Every new member gets a sticker card on the studio wall; 16 and 20 classes are celebrated in class.',
      },
      { name: 'Reset Week', when: '4–10 Jan', what: 'Free form check for every member.', studios: 'core' },
      {
        name: 'New Year 72-hour window',
        when: '2–4 Jan',
        what: 'Countdown clock on Instagram and at the front desk for the 3-Month offer.',
        studios: 'core',
      },
    ],
    ops: [
      {
        item: 'Delulu Club wall build',
        detail:
          'Wall space cleared, sticker cards printed (one per expected new member + 20% spare), sticker sheets for every class.',
        owner: 'Studio manager',
        due: '28 Dec',
      },
      {
        item: 'Reset Week form-check rota',
        detail: 'Trainer slots for 10-minute form checks before or after class, 4–10 Jan.',
        owner: 'Trainers',
        due: '30 Dec',
        studios: 'core',
      },
      {
        item: 'Front-desk countdown clock',
        detail: 'Screen or tablet at the desk running the 72-hour clock, 2–4 Jan.',
        owner: 'Front desk',
        due: '1 Jan',
        studios: 'core',
      },
      {
        item: 'Grip socks stock',
        detail: "Enough pairs for New Year's Regret Window buyers (one pair per 3-Month sale).",
        owner: 'Operations',
        due: '28 Dec',
        studios: 'core',
      },
      {
        item: 'Early-renewal desk script',
        detail: 'Front desk briefed on the 7-day and 14-day reward tiers for Jan–Feb expiries.',
        owner: 'Sales lead',
        due: '31 Dec',
      },
    ],
    collateral: [
      {
        item: 'Delulu Club card + wall header',
        detail: 'Sticker card (A6), wall header (A1), class-count stickers.',
        owner: 'Marketing',
        due: '20 Dec',
      },
      {
        item: '72-hour countdown creatives',
        detail: 'IG Story countdown sticker, feed post, desk screen loop.',
        owner: 'Marketing',
        due: '26 Dec',
        studios: 'core',
      },
      {
        item: 'Reset Week poster',
        detail: 'A3 poster + Story template announcing free form checks.',
        owner: 'Marketing',
        due: '26 Dec',
        studios: 'core',
      },
    ],
  },
  {
    month: 2,
    theme: 'Red Flags, Green Flags',
    activations: [
      { name: 'Stronger in 30 2.0', when: 'February (30 days)', what: 'Members-only 30-day challenge.' },
      { name: 'Green Flag Week', when: 'From 1 Feb', what: 'Love at First Plié 48-hour cards at every desk.' },
      { name: "Galentine's class", when: '13 Feb', what: 'Bring a friend free.' },
      {
        name: 'Partner Barre',
        when: '14 Feb',
        what: "Valentine's Day partner class; counts as class 2 for Love Bombing guests.",
      },
      { name: 'Hate-Squat Hour', when: '15 Feb', what: 'Break-up playlist class for Singles Awareness Day.' },
      {
        name: 'Put a Ring On It moment',
        when: '1–28 Feb',
        what: 'Bell, confetti and class applause for every 3–12 month renewal.',
      },
    ],
    ops: [
      {
        item: 'Stronger in 30 2.0 run sheet',
        detail: 'Rules, daily check-in method at the desk, finisher reward and member-only sign-up list.',
        owner: 'Studio manager',
        due: '25 Jan',
      },
      {
        item: 'Theme classes on the schedule',
        detail:
          "Galentine's (13 Feb), Partner Barre (14 Feb), Hate-Squat Hour (15 Feb) scheduled with extra capacity checked.",
        owner: 'Studio manager',
        due: '20 Jan',
      },
      {
        item: 'Renewal bell + confetti kit',
        detail: 'Desk bell and biodegradable confetti per studio; P57 mini-band "rings" stocked.',
        owner: 'Operations',
        due: '28 Jan',
      },
      {
        item: 'Love letters for members',
        detail: 'Three printed referral love letters per active member at the desk.',
        owner: 'Front desk',
        due: '30 Jan',
      },
      {
        item: 'Wall of Commitment',
        detail: 'Engraving or name plates for Annual renewers.',
        owner: 'Operations',
        due: '30 Jan',
        studios: 'core',
      },
      {
        item: 'Grip socks stock',
        detail: 'For Love at First Plié and Love Bombing buyers.',
        owner: 'Operations',
        due: '28 Jan',
      },
    ],
    collateral: [
      {
        item: 'Stronger in 30 2.0 kit',
        detail: 'Tracker card, leaderboard poster, Story template, finisher certificate.',
        owner: 'Marketing',
        due: '20 Jan',
      },
      {
        item: 'Green Flag 48-hour desk cards',
        detail: 'Card handed after the first class with the 48-hour deadline written on it.',
        owner: 'Marketing',
        due: '24 Jan',
      },
      {
        item: 'Love letter referral cards',
        detail: 'Printed card + WhatsApp version, 2 free classes for a never-been friend.',
        owner: 'Marketing',
        due: '24 Jan',
      },
      {
        item: 'Theme class creatives',
        detail: "Galentine's, Partner Barre and Hate-Squat Hour posts, Stories and playlist art.",
        owner: 'Marketing',
        due: '30 Jan',
      },
    ],
  },
  {
    month: 3,
    theme: 'The Pre-Game',
    activations: [
      { name: "International Women's Day class", when: '8 Mar', what: 'Class with a guest speaker.' },
      { name: 'Platinum list reveal', when: '25 Mar', what: 'Names of every March renewer on the anniversary wall.' },
      { name: 'Et Tu, Twenty? flash', when: '15 Mar', what: '15-hour 20-class pack window.', studios: 'core' },
      {
        name: 'April build month',
        when: 'All March',
        what: 'Receipt printers in, brass keys ordered, Lease Wall prepared, receipts tested on staff.',
        studios: 'core',
      },
    ],
    ops: [
      {
        item: 'Guest speaker for 8 Mar',
        detail: 'Speaker confirmed, brief agreed, class capacity and seating set.',
        owner: 'Studio manager',
        due: '20 Feb',
      },
      {
        item: 'Thermal receipt printers',
        detail: 'One printer per studio (≈₹4,000 each), paper rolls, test prints on staff records.',
        owner: 'Operations',
        due: '15 Mar',
        studios: 'core',
      },
      {
        item: '99 numbered brass keys per city',
        detail: 'Order, engraving check and safe storage for the 9-Month Unlimited.',
        owner: 'Operations',
        due: '10 Mar',
        studios: 'core',
      },
      {
        item: 'Anniversary wall + Lease Wall',
        detail: 'Wall space prepared; Platinum names go up on 25 Mar.',
        owner: 'Studio manager',
        due: '22 Mar',
        studios: 'core',
      },
      {
        item: 'Monogrammed totes',
        detail: 'For Heiress Bundle buyers (Kemps Corner).',
        owner: 'Operations',
        due: '25 Feb',
        studios: ['Kemps Corner'],
      },
      {
        item: 'Grip socks + trainer plans',
        detail: 'Starter Kit for Situationship 2-week newcomers.',
        owner: 'Trainers',
        due: '25 Feb',
        studios: 'core',
      },
    ],
    collateral: [
      {
        item: "Women's Day class creative",
        detail: 'Speaker announcement post, Story, desk poster.',
        owner: 'Marketing',
        due: '25 Feb',
      },
      {
        item: 'Platinum status card + wall art',
        detail: 'Platinum card for March renewers, wall header for the 25 Mar reveal.',
        owner: 'Marketing',
        due: '28 Feb',
        studios: 'core',
      },
      {
        item: 'Et Tu, Twenty? flash creatives',
        detail: 'Feed post, Story countdown, WhatsApp image (15 Mar).',
        owner: 'Marketing',
        due: '10 Mar',
        studios: 'core',
      },
      {
        item: 'Girl Boss 4-class pack card',
        detail: 'In-class card for pop-up regulars.',
        owner: 'Marketing',
        due: '25 Feb',
        studios: ['Pop-up'],
      },
    ],
  },
  {
    month: 4,
    theme: 'Nine Years. We Kept The Receipts.',
    activations: [
      {
        name: 'The Receipt',
        when: '1–30 Apr',
        what: "Thermal printer prints each client's nine-year record with the April offer at the bottom; one receipt per client per month.",
      },
      {
        name: '9:09 windows',
        alert: true,
        when: '9 Apr, 9:09am and 9:09pm',
        what: 'Floor price on the Limited Edition 9-Class Pack for everyone for 99 minutes; siren in studio.',
      },
      { name: 'Plank Or Pay', when: '1–30 Apr', what: 'Hold a plank at the desk to drop the 9-Class Pack price.' },
      {
        name: 'Nine Month Sentence key counter',
        when: '30 Mar – 30 Apr',
        what: 'Live counter of numbered keys sold; price steps at midnight on 18 Apr.',
        studios: 'core',
      },
      { name: 'Referral push', when: '18 Apr', what: 'Prove It: members bring a guest with no record on file.' },
      {
        name: 'Golden Glute Awards',
        when: 'Late April',
        what: 'Platinum holders get reserved spots.',
        studios: 'core',
      },
    ],
    ops: [
      {
        item: 'Receipt printing at every desk',
        detail: 'Printer, paper stock for the month, one-receipt-per-client log, staff trained on tone.',
        owner: 'Front desk',
        due: '28 Mar',
      },
      {
        item: 'ACCOUNT OPENED stamp + desk bell',
        detail: 'For newcomers who buy within 9 hours of their first class.',
        owner: 'Operations',
        due: '25 Mar',
      },
      {
        item: 'Plank timer at the desk',
        detail: 'Visible timer and mat; price tiers at 57s, 1:57 and 2:57.',
        owner: 'Front desk',
        due: '28 Mar',
      },
      {
        item: '9:09 siren + staffing',
        detail: 'Siren/sound cue and two people on the desk for both 99-minute windows on 9 Apr.',
        owner: 'Studio manager',
        due: '5 Apr',
      },
      {
        item: 'Key counter on studio screens',
        detail: 'Screen showing keys sold and the next price step.',
        owner: 'Studio manager',
        due: '28 Mar',
        studios: 'core',
      },
      {
        item: 'Golden Glute Awards event',
        detail: 'Date, venue in studio, awards list and running order.',
        owner: 'Studio manager',
        due: '10 Apr',
        studios: 'core',
      },
      {
        item: 'Hoodies for 150+ class renewers',
        detail: 'Certified Insufferable top tier.',
        owner: 'Operations',
        due: '25 Mar',
      },
      {
        item: 'Dare cards',
        detail: 'Settle Your Account dare cards printed for renewers.',
        owner: 'Front desk',
        due: '28 Mar',
      },
    ],
    collateral: [
      {
        item: 'Receipt template',
        detail: 'Thermal-receipt layout: record lines, status line, offer footer; gold variant for 150+ classes.',
        owner: 'Marketing',
        due: '15 Mar',
      },
      {
        item: 'Anniversary campaign suite',
        detail: 'Hero film, feed + Story set, studio decor, mirror decals, A1 posters.',
        owner: 'Marketing',
        due: '20 Mar',
      },
      {
        item: '9:09 countdown creatives',
        detail: 'Instagram countdown, siren Story, WhatsApp alert image.',
        owner: 'Marketing',
        due: '2 Apr',
      },
      {
        item: 'Lease Wall + key tags',
        detail: 'Wall header and name plates for 9-Month key holders.',
        owner: 'Marketing',
        due: '20 Mar',
        studios: 'core',
      },
      {
        item: 'Last Seen personalised record image',
        detail: 'Template for the lapsed-client missing-persons message.',
        owner: 'Marketing',
        due: '5 Apr',
      },
      {
        item: 'REFERRALS ON FILE receipt line',
        detail: 'Copy line for the Prove It referral push on 18 Apr.',
        owner: 'Marketing',
        due: '10 Apr',
      },
    ],
  },
  {
    month: 5,
    theme: 'The Afterparty',
    activations: [
      { name: 'The Afterparty social class', when: 'Second weekend of May', what: 'Social class for April buyers.' },
      {
        name: "Mother's Day pair class",
        when: '9 May',
        what: 'Members bring their mother (or anyone who raised them).',
      },
      {
        name: 'Look What You Lost tour',
        when: '1–31 May',
        what: 'Tour stamps at the front desk for returning clients (four formats or trainers).',
        studios: 'core',
      },
    ],
    ops: [
      {
        item: 'Afterparty class + hospitality',
        detail: 'Schedule slot, refreshments, playlist, guest list of April buyers.',
        owner: 'Studio manager',
        due: '30 Apr',
      },
      {
        item: "Mother's Day pair class",
        detail: 'Pair class scheduled with extra mats; 4-class gift cards ready to frame.',
        owner: 'Studio manager',
        due: '25 Apr',
      },
      {
        item: 'Tour stamps',
        detail: 'Stamp set at each desk for the four-stop tour pass.',
        owner: 'Front desk',
        due: '28 Apr',
        studios: 'core',
      },
      {
        item: 'Glow-up photo shoot',
        detail: 'Photographer slots for clients who finish the tour.',
        owner: 'Studio manager',
        due: '15 May',
        studios: 'core',
      },
      {
        item: 'Private session capacity',
        detail: 'Trainer hours for the 10-private packs and upgrade privates.',
        owner: 'Trainers',
        due: '28 Apr',
        studios: ['Kemps Corner'],
      },
    ],
    collateral: [
      {
        item: 'Afterparty invite',
        detail: 'Invite image + WhatsApp copy to April buyers.',
        owner: 'Marketing',
        due: '28 Apr',
      },
      {
        item: "Mother's Day gift card",
        detail: 'Frameable 4-class gift card and pair-class Story.',
        owner: 'Marketing',
        due: '25 Apr',
      },
      {
        item: 'Tour pass card',
        detail: 'Four-stop pass with stamp boxes.',
        owner: 'Marketing',
        due: '25 Apr',
        studios: 'core',
      },
    ],
  },
  {
    month: 6,
    theme: 'Out of Office, Not Out of Shape',
    activations: [
      {
        name: 'Travel-ready workouts',
        when: '1–30 Jun',
        what: 'Trainers send a 20-minute hotel-room routine to every member who freezes.',
      },
      {
        name: 'Dad Bod Intervention class',
        when: '20 Jun',
        what: "Father's Day class for members' partners.",
        studios: 'core',
      },
    ],
    ops: [
      {
        item: '20-minute travel routine',
        detail: 'Routine recorded or written by trainers, ready to send on every freeze.',
        owner: 'Trainers',
        due: '25 May',
      },
      {
        item: "Father's Day class",
        detail: 'Class scheduled on 20 Jun; gift pack vouchers ready.',
        owner: 'Studio manager',
        due: '1 Jun',
        studios: 'core',
      },
      {
        item: 'Virtual private capacity',
        detail: 'Trainer slots for virtual privates bundled with renewals and winbacks.',
        owner: 'Trainers',
        due: '28 May',
        studios: 'core',
      },
      {
        item: 'Hoodies for 6-Month upgrades',
        detail: 'Big Glute Energy upgrade gift.',
        owner: 'Operations',
        due: '25 May',
        studios: ['Kemps Corner'],
      },
    ],
    collateral: [
      {
        item: 'Travel routine card',
        detail: 'One-page routine graphic + short video for WhatsApp.',
        owner: 'Marketing',
        due: '28 May',
      },
      {
        item: "Father's Day gift voucher",
        detail: '4-class gift voucher design and class poster.',
        owner: 'Marketing',
        due: '1 Jun',
        studios: 'core',
      },
      {
        item: 'Summer freeze explainer',
        detail: 'Desk card and Story explaining summer freeze rules.',
        owner: 'Marketing',
        due: '25 May',
      },
    ],
  },
  {
    month: 7,
    theme: 'Rain Check',
    activations: [
      {
        name: 'Monsoon class-count board',
        when: '1–31 Jul',
        what: "Every new member's credit total (₹800 a class from class 10) updated daily.",
        studios: 'core',
      },
      {
        name: 'Red-alert flash',
        alert: true,
        when: 'First IMD red-alert day',
        what: '12-hour pack flash announced the morning of the alert.',
        studios: 'core',
      },
      {
        name: 'Free rebook for rained-out trials',
        when: '1–31 Jul',
        what: 'No-penalty rebooking for trials lost to rain.',
      },
    ],
    ops: [
      {
        item: 'Class-count board',
        detail: 'Whiteboard or screen updated daily by the desk.',
        owner: 'Front desk',
        due: '28 Jun',
        studios: 'core',
      },
      {
        item: 'Red-alert watch',
        detail: 'Named person checks IMD alerts each morning and triggers the flash.',
        owner: 'Studio manager',
        due: '30 Jun',
        studios: 'core',
      },
      {
        item: 'Rain-day rebook rule',
        detail: 'Desk briefed: rained-out trials rebook free.',
        owner: 'Front desk',
        due: '30 Jun',
      },
      {
        item: '"On Time, Every Time" bottles',
        detail: 'Water bottles for the 14-day punctuality tier.',
        owner: 'Operations',
        due: '25 Jun',
        studios: 'core',
      },
      {
        item: 'Instalment sign-ups at the desk',
        detail: 'Broke Baddie Bailout: 3-month instalment plan with card on file, plus the extra freeze, explained at the desk.',
        owner: 'Studio manager',
        due: '28 Jun',
        studios: ['Kemps Corner'],
      },
    ],
    collateral: [
      {
        item: 'Red-alert flash kit',
        detail: 'Pre-made Story, feed post and WhatsApp image ready to post within an hour.',
        owner: 'Marketing',
        due: '25 Jun',
        studios: 'core',
      },
      {
        item: 'Class-count board header',
        detail: 'Board design with credit scale.',
        owner: 'Marketing',
        due: '25 Jun',
        studios: 'core',
      },
      {
        item: 'Monsoon pack card',
        detail: 'Wet Season, Hot Body in-class card.',
        owner: 'Marketing',
        due: '25 Jun',
        studios: ['Pop-up'],
      },
    ],
  },
  {
    month: 8,
    theme: 'The Excuse Amnesty',
    activations: [
      { name: 'The Amazing Race 2.0', when: 'All August', what: 'Month-long individual race.' },
      { name: 'Bring-A-Victim Day', when: '1 Aug', what: 'Squad classes: members bring 2–3 first-timers free.' },
      { name: 'Amnesty Day', when: '9 Aug', what: 'Lapsed clients claim a free class back.' },
      { name: 'The Smug Window', when: '13–17 Aug', what: 'Annual with the 2028 price lock.', studios: 'core' },
      {
        name: 'Long Weekend, Longer Holds',
        when: '15 Aug',
        what: 'Freeze-block renewals pushed over the long weekend.',
      },
      { name: 'Sibling Rivalry Barre', when: '17 Aug', what: 'Sibling class.' },
      {
        name: 'Format Infidelity Week',
        when: '24–31 Aug',
        what: 'Format-only members get 7 days of all-access free.',
        studios: 'core',
      },
    ],
    ops: [
      {
        item: 'Amazing Race 2.0 course',
        detail: 'Race rules, checkpoints across formats, standings board, prizes.',
        owner: 'Studio manager',
        due: '20 Jul',
      },
      {
        item: 'Squad class capacity',
        detail: 'Saturday squad slots with room for 2–3 guests per member.',
        owner: 'Studio manager',
        due: '25 Jul',
      },
      {
        item: 'Annual Wall',
        detail: 'Name plates for Smug Annual buyers.',
        owner: 'Operations',
        due: '10 Aug',
        studios: 'core',
      },
      {
        item: 'Exit cards at the desk',
        detail: 'One-line break-up cards for Dump Us Later switches.',
        owner: 'Front desk',
        due: '28 Jul',
      },
      {
        item: 'All-access capacity check',
        detail: 'Room in Cycle and Strength classes for Format Infidelity Week.',
        owner: 'Studio manager',
        due: '15 Aug',
        studios: 'core',
      },
    ],
    collateral: [
      {
        item: 'Amazing Race 2.0 kit',
        detail: 'Race map, standings board, Story templates, finisher medal art.',
        owner: 'Marketing',
        due: '15 Jul',
      },
      {
        item: 'Blame Cards',
        detail: 'Card each buying friend sends to the group chat.',
        owner: 'Marketing',
        due: '20 Jul',
      },
      {
        item: 'Amnesty creatives',
        detail: 'Lapsed-client message image, desk card for resurrected classes.',
        owner: 'Marketing',
        due: '25 Jul',
      },
      {
        item: 'Smug Window suite',
        detail: 'Price-lock certificate, Annual Wall header, 5-day countdown.',
        owner: 'Marketing',
        due: '1 Aug',
        studios: 'core',
      },
    ],
  },
  {
    month: 9,
    theme: 'Heart Month',
    activations: [
      { name: 'Heart Check week', when: '1–7 Sep', what: 'Free assessment for every member.' },
      { name: 'World Heart Day class', when: '29 Sep', what: 'Class plus the 24-hour 3-Month flash.', studios: 'core' },
    ],
    ops: [
      {
        item: 'Assessment kit',
        detail: 'Heart-rate monitors or chest straps, assessment sheet, trainer slots 1–7 Sep.',
        owner: 'Trainers',
        due: '25 Aug',
      },
      {
        item: 'Before/after assessments',
        detail: 'Start and end assessments booked for Palpitations Pricing buyers.',
        owner: 'Trainers',
        due: '28 Sep',
        studios: 'core',
      },
      {
        item: 'Partners in Crime tees',
        detail: 'Tees for returning clients who renew.',
        owner: 'Operations',
        due: '25 Aug',
        studios: 'core',
      },
      {
        item: 'Studio bottles + guest passes',
        detail: '30-class pack upsell gifts.',
        owner: 'Operations',
        due: '25 Aug',
        studios: ['Kemps Corner'],
      },
    ],
    collateral: [
      {
        item: 'Heart Check sign-up',
        detail: 'Desk poster, Story and assessment result card.',
        owner: 'Marketing',
        due: '25 Aug',
      },
      {
        item: 'World Heart Day flash',
        detail: 'Feed post, Story and WhatsApp image for 29 Sep.',
        owner: 'Marketing',
        due: '20 Sep',
        studios: 'core',
      },
    ],
  },
  {
    month: 10,
    theme: 'Gift of Strength',
    activations: [
      { name: 'Diwali gifting desk', when: '1–28 Oct', what: 'Gift-card desk in studio.' },
      { name: 'Festive community class', when: 'Before Diwali week', what: 'Community class for members and guests.' },
      {
        name: 'Dhanteras one-day Annual',
        when: 'Dhanteras (24 hours)',
        what: 'FOMO, Fatso Annual sale.',
        studios: 'core',
      },
    ],
    ops: [
      {
        item: 'Gifting desk setup',
        detail: 'Display, gift-card stock, wrapping and a gift log at each desk.',
        owner: 'Front desk',
        due: '28 Sep',
      },
      {
        item: 'Gold-foil membership cards',
        detail: 'For Dhanteras Annual buyers.',
        owner: 'Operations',
        due: '10 Oct',
        studios: 'core',
      },
      {
        item: 'Festive class',
        detail: 'Date, playlist, decor and refreshments.',
        owner: 'Studio manager',
        due: '5 Oct',
      },
      {
        item: 'Corporate team class',
        detail: 'Free team class slots for corporate 4-class pack buyers.',
        owner: 'Sales lead',
        due: '30 Sep',
        studios: ['Kemps Corner'],
      },
      {
        item: 'New Identity Kits',
        detail: 'Grip socks and a tote for Lazy Bastard Rehab returners on the 3-Month.',
        owner: 'Operations',
        due: '25 Sep',
        studios: 'core',
      },
      {
        item: 'Diwali-week freeze + bonus classes',
        detail: 'Desk briefed on Balls to the Wall rules for 14 days after Diwali.',
        owner: 'Front desk',
        due: '15 Oct',
      },
    ],
    collateral: [
      {
        item: 'Gift card design',
        detail: '1-Month gift card, envelope and desk display card.',
        owner: 'Marketing',
        due: '25 Sep',
      },
      {
        item: 'Dhanteras creatives',
        detail: 'Gold theme feed post, Story and WhatsApp image.',
        owner: 'Marketing',
        due: '15 Oct',
        studios: 'core',
      },
      {
        item: 'Corporate pack one-pager',
        detail: 'PDF for HR teams with tiers and team class.',
        owner: 'Sales lead',
        due: '25 Sep',
        studios: ['Kemps Corner'],
      },
    ],
  },
  {
    month: 11,
    theme: 'Black Friday Hostage Crisis',
    activations: [
      { name: 'Black Friday countdown', when: '19–25 Nov', what: 'Countdown to members and leads.' },
      {
        name: 'Caught Lurking DMs',
        when: 'From 1 Nov',
        what: 'Personal messages to people watching Stories without booking.',
      },
      {
        name: 'Countdown pricing on screens',
        alert: true,
        when: '26–29 Nov',
        what: 'Live pricing on studio screens through Cyber Monday.',
      },
    ],
    ops: [
      {
        item: 'Studio screens',
        detail: 'Countdown and pricing loop on every screen, 26–29 Nov.',
        owner: 'Studio manager',
        due: '20 Nov',
      },
      {
        item: 'Purchase caps',
        detail: 'Desk tracks the 20-buyer Cyber Monday cap per studio.',
        owner: 'Front desk',
        due: '25 Nov',
      },
      {
        item: 'Prepaid credit vault',
        detail: 'Credit tiers set up at the desk with a sign-off sheet.',
        owner: 'Front desk',
        due: '20 Nov',
        studios: ['Kemps Corner'],
      },
      {
        item: 'Week-3 conversion calls',
        detail: 'Rota for calls to Wanted: Dead or Deadlifting returners.',
        owner: 'Sales lead',
        due: '15 Nov',
      },
    ],
    collateral: [
      {
        item: 'Black Friday suite',
        detail: 'Countdown Stories, feed set, screen loops, WhatsApp images.',
        owner: 'Marketing',
        due: '12 Nov',
      },
      {
        item: 'Ransom-note creative',
        detail: 'Cyber Monday ransom-note post and Story.',
        owner: 'Marketing',
        due: '20 Nov',
        studios: 'core',
      },
      {
        item: 'Wanted poster',
        detail: 'Lapsed-client "Reward offered" message image.',
        owner: 'Marketing',
        due: '28 Oct',
      },
    ],
  },
  {
    month: 12,
    theme: 'The Pre-Solution',
    activations: [
      {
        name: '12 Days of Barre-mas',
        when: '12–23 Dec',
        what: "One daily flash perk for members (no stacking with the month's offers).",
      },
      { name: 'Gift-card wall', when: '1–24 Dec', what: 'Passive-aggressive gift-card wall in studio.' },
      { name: 'Year in review', when: 'Late December', what: 'Year-in-review stats for every member.' },
      { name: 'Christmas Eve drop', when: '24 Dec, 9 am–9 pm', what: '30 gift cards on WhatsApp.', studios: 'core' },
    ],
    ops: [
      {
        item: '12 Days perk calendar',
        detail: 'Twelve daily perks agreed, priced inside the cap, and briefed to the desk.',
        owner: 'Studio manager',
        due: '1 Dec',
      },
      {
        item: 'Gift-card wall',
        detail: 'Wall build, card stock, holiday packaging.',
        owner: 'Operations',
        due: '28 Nov',
      },
      {
        item: 'Christmas Eve desk cover',
        detail: 'Two people on WhatsApp and the desk 9 am–9 pm, 30-card cap tracked.',
        owner: 'Studio manager',
        due: '15 Dec',
        studios: 'core',
      },
      {
        item: 'Welcome kits + grip socks',
        detail: 'For Christmas Eve option B and December newcomers.',
        owner: 'Operations',
        due: '1 Dec',
      },
      {
        item: 'Wedding & travel freeze rules',
        detail: 'Desk briefed on the 30-day split freeze for early renewers.',
        owner: 'Front desk',
        due: '1 Dec',
      },
    ],
    collateral: [
      {
        item: '12 Days of Barre-mas set',
        detail: 'Twelve daily Story cards and a desk calendar.',
        owner: 'Marketing',
        due: '28 Nov',
      },
      {
        item: 'Gift-card wall art',
        detail: 'Wall header and passive-aggressive card copy.',
        owner: 'Marketing',
        due: '25 Nov',
      },
      {
        item: 'Year-in-review template',
        detail: 'Personal stats card for every member.',
        owner: 'Marketing',
        due: '10 Dec',
      },
      {
        item: 'Christmas Eve drop creatives',
        detail: 'WhatsApp image and Stories for 24 Dec.',
        owner: 'Marketing',
        due: '18 Dec',
        studios: 'core',
      },
    ],
  },
];
