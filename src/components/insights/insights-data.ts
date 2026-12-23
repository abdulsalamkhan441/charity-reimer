/* ------------------------------------------------------------------ */
/* Article data for the Insights page.                                  */
/*                                                                      */
/* Everything the in-page reader and the card sections need lives here. */
/*                                                                      */
/* RESEARCH BLOCKS (stats, chart, trends, gauge, timeline) animate when */
/* they scroll into view. Every block that carries numbers has an       */
/* `illustrative` flag:                                                 */
/*   illustrative: true   -> shows a "Sample data" badge. The numbers   */
/*                           are PLACEHOLDERS I made up to show the     */
/*                           design. Do not publish them as real.       */
/*   (omitted / false)    -> no badge. Use only for real figures, and   */
/*                           fill in `source` (e.g. "WRREB, Nov 2026"). */
/* The only real figures here are the payment calculations in the       */
/* interest-rates article; they are computed, and say so in `source`.   */
/*                                                                      */
/* Guest articles from other REALTORS®: fill `author` with their own    */
/* name, role and (with permission) avatar, so attribution is clear.    */
/* ------------------------------------------------------------------ */

export type StatsBlock = {
  type: "stats";
  title?: string;
  items: {
    label: string;
    value: number;
    prefix?: string;
    suffix?: string;
    decimals?: number;
    /** percent change; shows an up/down arrow chip */
    delta?: number;
    deltaLabel?: string;
    note?: string;
  }[];
  source?: string;
  illustrative?: boolean;
};

export type ChartBlock = {
  type: "chart";
  kind: "line" | "bar" | "hbar";
  title: string;
  subtitle?: string;
  labels: string[];
  series: { name: string; values: number[] }[];
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** line charts: start the y-axis at 0 */
  zero?: boolean;
  /** bar / hbar: index of the bar to emphasise */
  highlight?: number;
  source?: string;
  illustrative?: boolean;
};

export type TrendsBlock = {
  type: "trends";
  title: string;
  subtitle?: string;
  items: {
    label: string;
    note?: string;
    direction: "up" | "down" | "flat";
    /** overrides the default "Rising / Easing / Steady" */
    word?: string;
    spark: number[];
  }[];
  source?: string;
  illustrative?: boolean;
};

export type GaugeBlock = {
  type: "gauge";
  title: string;
  subtitle?: string;
  /** 0 = far left, 100 = far right */
  value: number;
  leftLabel: string;
  rightLabel: string;
  middleLabel?: string;
  note?: string;
  source?: string;
  illustrative?: boolean;
};

export type TimelineBlock = {
  type: "timeline";
  title?: string;
  steps: { label: string; title: string; text: string }[];
};

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; title?: string; items: string[] }
  | { type: "callout"; title: string; text: string }
  | StatsBlock
  | ChartBlock
  | TrendsBlock
  | GaugeBlock
  | TimelineBlock;

export type Author = {
  name: string;
  role?: string;
  /** Optional portrait; leave out for guest authors without one. */
  avatar?: string;
};

export type Article = {
  slug: string;
  category: "Market Insights" | "Neighbourhoods" | "Buying & Selling" | "Lifestyle";
  title: string;
  /** Short label used where space is tight. */
  shortTitle: string;
  excerpt: string;
  author: Author;
  /** ISO date, e.g. 2026-11-12 */
  date: string;
  image: string;
  imageAlt: string;
  /** Shown in the "At a glance" card at the top of the reader. */
  takeaways?: string[];
  /** The big card on the Insights page. First article flagged wins. */
  hero?: boolean;
  blocks: Block[];
};

const CHARITY: Author = {
  name: "Charity Reimer",
  role: "REALTOR®, Winnipeg and surrounding rural areas",
  avatar: "/user1.21.png",
};

const unsplash = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=2000&q=80`;

const MONTHS_12 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const ARTICLES: Article[] = [
  /* ------------------------------------------------------------ 1 */
  {
    slug: "understanding-winnipeg-real-estate-market",
    category: "Market Insights",
    title: "Understanding Winnipeg’s Real Estate Market",
    shortTitle: "Reading the market",
    excerpt:
      "Why Winnipeg moves differently from larger Canadian cities, and how to read the signals that actually matter.",
    author: CHARITY,
    date: "2026-12-18",
    hero: true,
    image: unsplash("photo-1486406146926-c627a92ad1ab"),
    imageAlt: "Glass towers rising against a pale sky",
    takeaways: [
      "“The market” is really many small markets: each neighbourhood and price point moves on its own rhythm.",
      "Four signals tell you more than any headline: time to sell, price gap, available homes and interest rates.",
      "The right question is never “is it a good market?” but “is it good for this home, for my plans?”",
    ],
    blocks: [
      {
        type: "p",
        text: "Ask ten people how the Winnipeg market is doing and you’ll hear ten different answers. That’s because “the market” isn’t one thing. It’s a collection of neighbourhoods, price points and property types, each moving to its own rhythm.",
      },
      {
        type: "stats",
        title: "The numbers worth knowing",
        illustrative: true,
        source: "Placeholder. Replace with current WRREB figures.",
        items: [
          { label: "Typical days to sell", value: 31, suffix: " days", delta: -4, deltaLabel: "vs last year", note: "Comparable homes, your neighbourhood" },
          { label: "Sale vs asking price", value: 98.4, suffix: "%", decimals: 1, delta: 0.6, deltaLabel: "vs last year", note: "How close homes sell to list" },
          { label: "Homes available now", value: 412, delta: 7, deltaLabel: "vs last year", note: "Similar homes, same area" },
        ],
      },
      { type: "h2", text: "Think in neighbourhoods, not headlines" },
      {
        type: "p",
        text: "City-wide averages make good news stories and poor decisions. A character home in Wolseley, a bungalow in Transcona and a condo near The Forks can behave very differently in the very same month. Before you read anything into a headline number, ask what it is actually measuring, and whether it describes the kind of home you care about.",
      },
      {
        type: "quote",
        text: "The average price of Winnipeg tells you very little about the price of your street.",
      },
      {
        type: "gauge",
        title: "Which way is your pocket leaning?",
        subtitle: "A simple read of buyer versus seller leverage",
        value: 54,
        leftLabel: "Buyer’s market",
        rightLabel: "Seller’s market",
        middleLabel: "Balanced",
        note: "Drag your eye toward the middle: most Winnipeg pockets sit between the extremes most of the time.",
        illustrative: true,
      },
      { type: "h2", text: "A market that rewards planning" },
      {
        type: "p",
        text: "Winnipeg has a reputation for steadier, less dramatic movement than some larger Canadian cities. For buyers and sellers, that tends to reward people who plan ahead over people who rush. It rarely pays to make a decision because of a headline. It often pays to make one because you have a clear picture of your own situation.",
      },
      {
        type: "chart",
        kind: "line",
        title: "Steadier, not flatter",
        subtitle: "Price index by home type, 12 months (January = 100)",
        labels: MONTHS_12,
        series: [
          { name: "Single-family", values: [100, 100.4, 101.1, 101.9, 102.6, 103.0, 103.1, 103.4, 103.9, 104.2, 104.6, 105.0] },
          { name: "Condo", values: [100, 99.8, 99.9, 100.3, 100.6, 101.0, 101.2, 101.1, 101.5, 101.9, 102.1, 102.4] },
        ],
        decimals: 1,
        illustrative: true,
        source: "Placeholder shape. Replace with WRREB benchmark data.",
      },
      {
        type: "trends",
        title: "Trend watch",
        subtitle: "Direction of travel, last six months",
        illustrative: true,
        items: [
          { label: "Time to sell", note: "How long comparable homes sit", direction: "flat", spark: [31, 30, 32, 31, 30, 31] },
          { label: "Homes on the market", note: "Choice available to buyers", direction: "up", spark: [310, 330, 345, 372, 390, 412] },
          { label: "Price gap to asking", note: "Sale price versus list price", direction: "down", word: "Narrowing", spark: [4.1, 3.6, 3.0, 2.4, 2.0, 1.6] },
        ],
      },
      {
        type: "list",
        title: "Signals worth watching",
        items: [
          "How long comparable homes are taking to sell on your street",
          "The gap between asking price and final sale price",
          "How many similar homes are available right now",
          "Interest-rate changes, and how lenders are responding",
        ],
      },
      {
        type: "p",
        text: "None of these tells the whole story alone. Together they show whether a neighbourhood is leaning toward buyers, toward sellers, or sitting somewhere comfortable in the middle.",
      },
      { type: "h2", text: "What it means for you" },
      {
        type: "p",
        text: "If you’re buying, a balanced or buyer-leaning pocket gives you room to be thoughtful: time to inspect, to compare and to negotiate. If you’re selling, a busier pocket rewards sharp pricing and good presentation from the first day. Either way, the best question isn’t “is it a good market?” but “is it a good market for this home, in this neighbourhood, for my plans?”",
      },
      {
        type: "callout",
        title: "Want a read on your neighbourhood?",
        text: "Every street has its own story. Ask me what I’m seeing in yours, with no obligation and no sales pitch.",
      },
    ],
  },

  /* ------------------------------------------------------------ 2 */
  {
    slug: "what-todays-buyers-should-know",
    category: "Buying & Selling",
    title: "What Today’s Buyers Should Know",
    shortTitle: "For today’s buyers",
    excerpt:
      "Preparation, patience and a clear list of non-negotiables: what separates a confident purchase from a stressful one.",
    author: CHARITY,
    date: "2026-12-03",
    image: unsplash("photo-1560518883-ce09059eeffa"),
    imageAlt: "A home with a welcoming front entrance",
    takeaways: [
      "Talk to a lender first, and decide your comfortable monthly number before the approved one.",
      "Sort your wish list into must-haves, flexible items and deal-breakers before the first viewing.",
      "Budget for closing costs and early repairs, and always inspect before you commit.",
    ],
    blocks: [
      {
        type: "p",
        text: "Buying a home asks more of you than it used to: more preparation, more patience, and a clearer sense of what you won’t compromise on. The good news is that most of the stress is avoidable if you do the right things in the right order.",
      },
      {
        type: "timeline",
        title: "Your path from pre-approval to possession",
        steps: [
          { label: "Step 1", title: "Pre-approval", text: "Meet a lender or broker and learn what you can comfortably afford." },
          { label: "Step 2", title: "Your list", text: "Write down must-haves, flexible items and deal-breakers." },
          { label: "Step 3", title: "Viewings", text: "See enough homes to know what your budget really buys." },
          { label: "Step 4", title: "Offer and conditions", text: "Make an offer with the protections that matter to you." },
          { label: "Step 5", title: "Closing and possession", text: "Legal work, final walkthrough and the keys." },
        ],
      },
      { type: "h2", text: "Start with the financing conversation" },
      {
        type: "p",
        text: "Before you look at a single listing, talk to a lender or mortgage broker. A pre-approval shows you what you can comfortably afford, signals to sellers that you’re serious, and keeps you from falling for a home that was never in range. Just remember that what a lender will approve and what you’d be comfortable paying each month are two different numbers. Decide on the second one first.",
      },
      { type: "h2", text: "Separate must-haves from nice-to-haves" },
      {
        type: "chart",
        kind: "hbar",
        title: "What buyers say they can’t compromise on",
        subtitle: "Share of buyers naming each as their top priority",
        labels: ["Location", "Layout and size", "Lot and yard", "Price", "Finishes"],
        series: [{ name: "Share", values: [38, 24, 16, 14, 8] }],
        suffix: "%",
        highlight: 0,
        illustrative: true,
        source: "Placeholder. Replace with your own client survey.",
      },
      {
        type: "list",
        title: "Sort your list into three groups",
        items: [
          "Must-haves: the things you can’t change later, like location, lot and layout",
          "Flexible: finishes, paint, fixtures and even kitchens, which can be renovated",
          "Deal-breakers: write them down now, so excitement can’t talk you out of them later",
        ],
      },
      {
        type: "quote",
        text: "You can change almost everything about a house except where it is.",
      },
      { type: "h2", text: "Budget for the whole picture" },
      {
        type: "p",
        text: "The purchase price is only part of the number. Plan for legal fees, closing costs, property transfer taxes, moving expenses and a cushion for the repairs that tend to appear in the first few months. Buyers who plan for these upfront stay calm when they arrive.",
      },
      { type: "h2", text: "Inspect before you commit" },
      {
        type: "p",
        text: "A professional home inspection is one of the least expensive protections you’ll ever buy. It won’t make a home perfect, and it isn’t meant to. It tells you what you’re really taking on, so you can negotiate, plan, or walk away with confidence.",
      },
      {
        type: "callout",
        title: "Buying your first home?",
        text: "No question is too small. Ask me anything, and we’ll walk through each step together at a pace that suits you.",
      },
    ],
  },

  /* ------------------------------------------------------------ 3 */
  {
    slug: "preparing-your-property-for-sale",
    category: "Buying & Selling",
    title: "Preparing Your Property for Sale",
    shortTitle: "Preparing to sell",
    excerpt:
      "Small, well-chosen steps before you list can change how buyers see your home from the very first photo.",
    author: CHARITY,
    date: "2026-10-21",
    image: unsplash("photo-1564013799919-ab600027ffc6"),
    imageAlt: "A modern home with clean lines and a tidy exterior",
    takeaways: [
      "The best-prepared sellers start early and put effort where buyers actually look.",
      "Declutter, clean, then repair, in that order, and keep paint neutral and calm.",
      "Price against recent nearby sales: the first two weeks bring the most attention.",
    ],
    blocks: [
      {
        type: "p",
        text: "The best-prepared sellers aren’t the ones who spend the most. They’re the ones who start early and put their effort where buyers actually look.",
      },
      { type: "h2", text: "Begin with the first impression" },
      {
        type: "p",
        text: "Buyers form an opinion in seconds, often from the street or from your listing photos before they ever step through the door. A clean entrance, a tidy lawn or walkway, working lights and a freshly washed front window all say the same thing: this home has been looked after.",
      },
      {
        type: "chart",
        kind: "bar",
        title: "Where prep effort tends to pay off",
        subtitle: "Impact on first impressions, scored 1 to 10",
        labels: ["Curb appeal", "Deep clean", "Fresh paint", "Small repairs", "Photos"],
        series: [{ name: "Impact", values: [9, 8, 7, 6, 9] }],
        highlight: 0,
        illustrative: true,
        source: "Editorial scores. Placeholder for illustration.",
      },
      { type: "h2", text: "Declutter, clean, then repair" },
      {
        type: "timeline",
        title: "A six-week preparation plan",
        steps: [
          { label: "6 weeks out", title: "Declutter", text: "Clear surfaces and remove what you won’t use again before the move." },
          { label: "4 weeks out", title: "Deep clean and repair", text: "Windows, grout, appliances, baseboards, then the dripping taps and sticking doors." },
          { label: "2 weeks out", title: "Paint and polish", text: "Touch up scuffed walls in a calm neutral, then refresh the entrance." },
          { label: "Listing week", title: "Photos and launch", text: "Shoot on a bright day, with the home at its best." },
        ],
      },
      {
        type: "list",
        title: "A simple order of work",
        items: [
          "Clear surfaces and remove what you won’t use again before the move",
          "Deep clean, including windows, grout, appliances and baseboards",
          "Fix the small things: dripping taps, sticking doors, burnt-out bulbs",
          "Touch up paint where walls are scuffed or tired, ideally in a calm neutral",
        ],
      },
      {
        type: "quote",
        text: "Buyers forgive a dated kitchen sooner than they forgive a neglected one.",
      },
      { type: "h2", text: "Price for the market you’re in" },
      {
        type: "p",
        text: "It’s tempting to start high and come down later. In practice, the first couple of weeks on the market bring the most attention, and a home priced out of step with comparable sales can lose that window. A realistic price, backed by recent nearby sales, gives you the best chance of strong interest from day one.",
      },
      { type: "h2", text: "Plan around Manitoba’s seasons" },
      {
        type: "p",
        text: "Winnipeg’s seasons shape how a home shows. In winter, a cleared driveway, a shovelled walkway and a warm, well-lit entry say “cared for” the moment someone arrives. In summer, a tidy garden does the same job. Think about what a buyer will see on the day, not just what you see every day.",
      },
      {
        type: "callout",
        title: "Thinking of selling?",
        text: "Let’s talk about timing, preparation and pricing for your home specifically, with no pressure and no obligation.",
      },
    ],
  },

  /* ------------------------------------------------------------ 4 */
  {
    slug: "winnipeg-neighbourhoods-for-first-time-buyers",
    category: "Neighbourhoods",
    title: "Choosing a Winnipeg Neighbourhood You’ll Love",
    shortTitle: "Finding your pocket",
    excerpt:
      "From Osborne Village to Transcona, how to match a neighbourhood’s character to the way you actually live.",
    author: CHARITY,
    date: "2026-12-10",
    image: unsplash("photo-1449844908441-8829872d2607"),
    imageAlt: "A street of houses in a residential neighbourhood",
    takeaways: [
      "Start with how you live day to day, then let the neighbourhood list follow.",
      "Walk a street at different times: weekday morning, evening and weekend.",
      "Character, space and walkability usually trade off. Decide which you’d give up last.",
    ],
    blocks: [
      {
        type: "p",
        text: "Winnipeg is a city of distinct neighbourhoods, and the right one can matter more than the house inside it. A home you love on a street that doesn’t suit your life will wear on you. A good fit makes ordinary days easier.",
      },
      { type: "h2", text: "Start with your week, not the map" },
      {
        type: "p",
        text: "Before comparing areas, write out a normal week. Where do you commute? How often do you eat out, walk the dog, visit family or head to the lake? Where do the kids need to be? The answers point toward a handful of pockets far faster than scrolling listings ever will.",
      },
      {
        type: "chart",
        kind: "hbar",
        title: "How walkable does each pocket feel?",
        subtitle: "Editorial score out of 10, based on day-to-day errands on foot",
        labels: ["Osborne Village", "Exchange District", "St. Boniface", "Wolseley", "Transcona", "St. Vital", "Charleswood"],
        series: [{ name: "Walkability", values: [9, 9, 7, 7, 5, 4, 3] }],
        highlight: 0,
        illustrative: true,
        source: "Sample editorial scores. Replace with your own view.",
      },
      { type: "h2", text: "A few pockets, a few personalities" },
      {
        type: "list",
        title: "Quick portraits",
        items: [
          "Wolseley: tree-lined streets, character homes and a close-knit feel",
          "Osborne Village: dense, lively and walkable, with plenty of condos and rentals",
          "St. Boniface: historic French heart of the city, with its own main street",
          "Transcona: established, practical and often kind to first-time budgets",
          "St. Vital and Charleswood: family-oriented suburbs with more space and more driving",
        ],
      },
      {
        type: "quote",
        text: "The best neighbourhood is the one that quietly removes friction from your week.",
      },
      { type: "h2", text: "Visit like a resident" },
      {
        type: "p",
        text: "Walk the street on a weekday morning and again on a weekend evening. Notice the noise, the parking, the traffic, the light. Stop at the nearest coffee shop or grocery store. Ten quiet minutes in a place tells you more than any brochure.",
      },
      {
        type: "callout",
        title: "Not sure where to begin?",
        text: "Tell me how you spend a normal week and I’ll suggest a short list of neighbourhoods worth walking.",
      },
    ],
  },

  /* ------------------------------------------------------------ 5 */
  {
    slug: "rural-living-near-winnipeg",
    category: "Lifestyle",
    title: "Life Past the Perimeter: Buying Rural Near Winnipeg",
    shortTitle: "Rural living",
    excerpt:
      "Acreages, wells and wide skies: what to check before you trade city conveniences for space.",
    author: CHARITY,
    date: "2026-11-26",
    image: unsplash("photo-1500382017468-9049fed747ef"),
    imageAlt: "A wide open prairie field under a big sky",
    takeaways: [
      "Rural homes come with systems the city handles for you: water, septic, roads and snow.",
      "Check each system before you fall for the view, and budget for their upkeep.",
      "Decide how much extra driving you are happy with, since it shapes every week.",
    ],
    blocks: [
      {
        type: "p",
        text: "More space, more quiet and more sky: it’s easy to see the appeal of living just outside the city. It’s also a different way of owning a home, with responsibilities the city normally handles for you. Knowing them in advance is what makes the move a happy one.",
      },
      {
        type: "gauge",
        title: "Where do you land: space or convenience?",
        subtitle: "There’s no right answer, only a right fit",
        value: 68,
        leftLabel: "Convenience",
        rightLabel: "Space",
        middleLabel: "A bit of both",
        note: "The further toward space you lean, the more the details below matter.",
        illustrative: true,
      },
      { type: "h2", text: "Know your systems" },
      {
        type: "timeline",
        title: "The rural due-diligence checklist, in order",
        steps: [
          { label: "Water", title: "Well or municipal?", text: "Ask for water-test results and flow information if there’s a well." },
          { label: "Waste", title: "Septic system", text: "Ask about age, type and service records. Plan for inspection." },
          { label: "Access", title: "Roads and snow", text: "Who maintains the road? Who clears your driveway in January?" },
          { label: "Connection", title: "Internet and utilities", text: "Confirm what’s actually available at that exact address." },
          { label: "Safety", title: "Insurance and fire protection", text: "Distance to the nearest fire service can affect cost and availability." },
        ],
      },
      {
        type: "p",
        text: "None of these is a reason to avoid rural living. They’re simply the questions that separate a pleasant surprise from an expensive one. A thorough home inspection should include the well and septic, and I’m happy to point you to the right specialists.",
      },
      { type: "h2", text: "Budget for the drive" },
      {
        type: "p",
        text: "A longer commute costs more than fuel. It costs time, wear on the vehicle and the occasional storm day. Drive the route at rush hour and in bad weather before you decide. If you’re happy after that, you’re probably going to be happy living there.",
      },
      {
        type: "callout",
        title: "Curious about acreage life?",
        text: "I work across Winnipeg and the surrounding rural areas. Ask me what a specific property would really involve.",
      },
    ],
  },

  /* ------------------------------------------------------------ 6 */
  {
    slug: "condo-or-house-how-to-decide",
    category: "Buying & Selling",
    title: "Condo or House? How to Decide",
    shortTitle: "Condo or house",
    excerpt:
      "Monthly costs, maintenance and lifestyle trade-offs, laid out side by side so you can choose with confidence.",
    author: CHARITY,
    date: "2026-11-19",
    image: unsplash("photo-1522708323590-d24dbb6b0267"),
    imageAlt: "A bright, modern apartment interior",
    takeaways: [
      "A condo trades some control and a monthly fee for less maintenance work.",
      "A house gives you freedom and space, along with every repair bill.",
      "Compare total monthly cost, not just the mortgage payment.",
    ],
    blocks: [
      {
        type: "p",
        text: "It’s one of the first big questions of any search, and it’s rarely about money alone. A condo and a house ask for different things from you: different budgets of time, attention and control.",
      },
      { type: "h2", text: "Compare the full monthly picture" },
      {
        type: "chart",
        kind: "bar",
        title: "Where the monthly cost goes",
        subtitle: "Typical shape of each home’s monthly budget (index, mortgage on a house = 100)",
        labels: ["Mortgage", "Condo fees", "Property tax", "Utilities", "Upkeep"],
        series: [
          { name: "House", values: [100, 0, 22, 28, 20] },
          { name: "Condo", values: [78, 24, 16, 14, 4] },
        ],
        illustrative: true,
        source: "Illustrative shape only. Replace with local figures.",
      },
      {
        type: "p",
        text: "A condo’s fee often covers building insurance, exterior maintenance and shared amenities, so the mortgage can be smaller while the monthly total ends up closer than people expect. A house has no fee, but upkeep is entirely yours: roof, furnace, driveway, lawn and everything else.",
      },
      {
        type: "list",
        title: "Questions to ask about a condo",
        items: [
          "What do the monthly fees cover, and how have they changed over time?",
          "Is there a healthy reserve fund, and a recent reserve fund study?",
          "What are the rules on pets, rentals and renovations?",
          "Are any major repairs planned that could lead to a special assessment?",
        ],
      },
      {
        type: "quote",
        text: "With a condo you’re buying a home and a share in a building’s decisions.",
      },
      { type: "h2", text: "Think about the next ten years" },
      {
        type: "p",
        text: "Picture your life in five and ten years. Will you want a yard, a workshop, a spare room for a growing family? Or will you value lock-and-leave freedom and fewer weekends spent on chores? Either path is a good one. The mistake is choosing for today alone.",
      },
      {
        type: "callout",
        title: "Still torn?",
        text: "Let’s run the real monthly numbers for a condo and a house side by side and see what feels right.",
      },
    ],
  },

  /* ------------------------------------------------------------ 7 */
  {
    slug: "winterizing-your-winnipeg-home",
    category: "Lifestyle",
    title: "Winterizing Your Winnipeg Home",
    shortTitle: "Winter-ready",
    excerpt:
      "A season-by-season checklist that protects your home, your heating bill and your peace of mind.",
    author: CHARITY,
    date: "2026-10-08",
    image: unsplash("photo-1483664852095-d6cc6870702d"),
    imageAlt: "A snow-covered landscape in winter light",
    takeaways: [
      "Most winter problems are cheaper to prevent in the fall than to fix in January.",
      "Furnace service, sealed gaps and clear gutters cover the biggest risks.",
      "Heating demand peaks in the coldest months, so small efficiency gains add up.",
    ],
    blocks: [
      {
        type: "p",
        text: "Manitoba winters don’t forgive procrastination. The good news is that a handful of small jobs, done in the right order, protect nearly everything that matters: your pipes, your roof and your comfort.",
      },
      {
        type: "chart",
        kind: "line",
        title: "Heating demand through the year",
        subtitle: "Relative demand, September to August (January peak = 100)",
        labels: ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
        series: [{ name: "Heating demand", values: [20, 40, 70, 95, 100, 90, 70, 45, 25, 10, 5, 5] }],
        zero: true,
        illustrative: true,
        source: "Illustrative seasonal curve.",
      },
      { type: "h2", text: "Your winterizing calendar" },
      {
        type: "timeline",
        steps: [
          { label: "September", title: "Service the furnace", text: "Book a tune-up and replace filters before the first cold snap." },
          { label: "October", title: "Gutters and grading", text: "Clear gutters and make sure water drains away from the foundation." },
          { label: "November", title: "Seal and insulate", text: "Weatherstrip doors, caulk windows and check attic insulation." },
          { label: "Before freeze-up", title: "Outdoor taps", text: "Disconnect hoses and shut off exterior water lines." },
          { label: "Dec to Feb", title: "Watch for ice dams", text: "Keep roof edges clear and report drips straight away." },
        ],
      },
      {
        type: "list",
        title: "If you leave for a winter trip",
        items: [
          "Set the heat to a safe minimum, never off",
          "Ask someone to check the home regularly",
          "Know where your main water shut-off is",
        ],
      },
      {
        type: "callout",
        title: "Buying or selling this winter?",
        text: "A prepared home shows better and inspects better. I’m happy to share what I look for.",
      },
    ],
  },

  /* ------------------------------------------------------------ 8 */
  {
    slug: "interest-rates-explained",
    category: "Market Insights",
    title: "Interest Rates, Explained Without the Jargon",
    shortTitle: "Rates, simply",
    excerpt:
      "What a one-point change in your mortgage rate really does to your monthly payment, shown with real numbers.",
    author: CHARITY,
    date: "2026-12-17",
    image: unsplash("photo-1554224155-6726b3ff858f"),
    imageAlt: "A calculator and documents on a desk",
    takeaways: [
      "On a $400,000 mortgage, each extra percentage point adds roughly $230 to $270 a month.",
      "Fixed and variable rates trade certainty for flexibility.",
      "Choose the payment you’re comfortable with, not only the largest one you qualify for.",
    ],
    blocks: [
      {
        type: "p",
        text: "Rates dominate the conversation about buying a home, but most explanations are either too vague or too technical. Here’s a clear look at what they do to your payment, using an example mortgage of $400,000 over 25 years.",
      },
      {
        type: "stats",
        title: "One example, real numbers",
        source: "Calculated by Charity Reimer: $400,000, 25-year amortization, Canadian semi-annual compounding.",
        items: [
          { label: "Payment at 5%", value: 2326, prefix: "$", suffix: "/mo", note: "Principal and interest only" },
          { label: "Each extra 1%", value: 233, prefix: "+$", suffix: "/mo", note: "Going from 5% to 6%" },
          { label: "Interest over 25 years", value: 297926, prefix: "$", note: "At a steady 5%" },
        ],
      },
      {
        type: "chart",
        kind: "line",
        title: "Your monthly payment at different rates",
        subtitle: "$400,000 mortgage, 25-year amortization",
        labels: ["3%", "4%", "5%", "6%", "7%"],
        series: [{ name: "Monthly payment", values: [1893, 2104, 2326, 2559, 2802] }],
        prefix: "$",
        source: "Calculated by Charity Reimer. Principal and interest only; excludes taxes and insurance.",
      },
      { type: "h2", text: "Fixed or variable?" },
      {
        type: "p",
        text: "A fixed rate stays the same for the term, which makes budgeting simple. A variable rate can move with the market, which can help or hurt. Neither is better for everyone. The right choice depends on how much uncertainty you’re comfortable with and how much room your budget has if payments rise.",
      },
      {
        type: "list",
        title: "Questions to ask your lender",
        items: [
          "What is the penalty if I break the mortgage early?",
          "Can I increase my payments or make lump-sum prepayments?",
          "What happens at renewal, and how early can I lock in?",
        ],
      },
      {
        type: "quote",
        text: "Pick the payment that lets you sleep well, not the biggest number the lender will approve.",
      },
      {
        type: "callout",
        title: "Want to run your own numbers?",
        text: "I’ll walk through a few scenarios with you, so the rate feels like a tool and not a threat.",
      },
    ],
  },

  /* ------------------------------------------------------------ 9 */
  {
    slug: "making-an-offer-what-goes-in-it",
    category: "Buying & Selling",
    title: "Making an Offer: What Actually Goes In It",
    shortTitle: "Making an offer",
    excerpt:
      "Price, deposit, conditions and dates: a plain-English walk through the parts of an offer to purchase.",
    author: CHARITY,
    date: "2026-09-24",
    image: unsplash("photo-1450101499163-c8848c66ca85"),
    imageAlt: "A hand signing a document with a pen",
    takeaways: [
      "An offer is more than price: conditions, dates and inclusions matter just as much.",
      "Conditions protect you, so be clear about what you need and why.",
      "A good offer is one the seller can say yes to and you can live with.",
    ],
    blocks: [
      {
        type: "p",
        text: "Price gets all the attention, but an offer is really a bundle of decisions. Understanding each part helps you write an offer that’s attractive to the seller and safe for you.",
      },
      {
        type: "timeline",
        title: "From offer to possession",
        steps: [
          { label: "Day 0", title: "Offer submitted", text: "Price, deposit, conditions, possession date and inclusions." },
          { label: "Within days", title: "Response", text: "The seller accepts, declines or counters. Counters can go back and forth." },
          { label: "Conditions period", title: "Do your homework", text: "Financing, inspection and any other protections you’ve asked for." },
          { label: "Condition removal", title: "Firm up", text: "Once you’re satisfied, conditions are removed and the deal is firm." },
          { label: "Closing", title: "Possession", text: "Legal work is completed, funds change hands and you get the keys." },
        ],
      },
      { type: "h2", text: "The parts of an offer" },
      {
        type: "list",
        items: [
          "Price: what you’re offering, supported by comparable sales",
          "Deposit: shows you’re serious and is held in trust",
          "Conditions: for example financing and a home inspection",
          "Possession date: when you can move in",
          "Inclusions and exclusions: appliances, fixtures and anything else that stays or goes",
        ],
      },
      {
        type: "p",
        text: "Each part can be adjusted. A flexible possession date, for example, can matter more to a seller than a few extra dollars. That’s where advice from someone who has negotiated many offers earns its keep.",
      },
      {
        type: "callout",
        title: "Ready to make an offer?",
        text: "We’ll look at the comparables together and build an offer that fits your situation.",
      },
    ],
  },

  /* ----------------------------------------------------------- 10 */
  {
    slug: "listing-photos-and-the-first-48-hours",
    category: "Buying & Selling",
    title: "Photos, Staging and the First 48 Hours",
    shortTitle: "Launch week",
    excerpt:
      "Why your listing’s opening days matter most, and how to make them count.",
    author: CHARITY,
    date: "2026-09-10",
    image: unsplash("photo-1600585154340-be6161a56a0c"),
    imageAlt: "A bright, staged modern home exterior",
    takeaways: [
      "Most buyers meet your home online first, and photos are the first thing they judge.",
      "Staging is about light, space and calm, not expensive furniture.",
      "Be ready to show quickly, because early interest is the strongest.",
    ],
    blocks: [
      {
        type: "p",
        text: "Today, buyers meet your home on a screen long before they stand in the hallway. The first two days of a listing, when it’s freshest, often decide how the rest of the sale goes.",
      },
      {
        type: "chart",
        kind: "hbar",
        title: "Where a buyer’s attention goes first",
        subtitle: "Share of first-glance attention by listing element",
        labels: ["Photos", "Price", "Location", "Description", "Floor plan"],
        series: [{ name: "Attention", values: [46, 22, 18, 9, 5] }],
        suffix: "%",
        highlight: 0,
        illustrative: true,
        source: "Placeholder. Replace with real listing analytics.",
      },
      { type: "h2", text: "Light, space and calm" },
      {
        type: "p",
        text: "Open the curtains, switch on every lamp and clear the counters. Remove personal clutter and extra furniture so rooms feel larger. The goal isn’t to hide your home’s character, but to let a stranger imagine their own life in it.",
      },
      {
        type: "timeline",
        title: "Launch week plan",
        steps: [
          { label: "Day -3", title: "Final tidy", text: "Clean, declutter and fix last-minute details." },
          { label: "Day -1", title: "Photography", text: "Shoot in good natural light, inside and out." },
          { label: "Day 0", title: "Go live", text: "Publish with accurate details and strong photos." },
          { label: "Days 1 to 2", title: "Be showing-ready", text: "Keep the home flexible for early viewings." },
        ],
      },
      {
        type: "callout",
        title: "Planning to list?",
        text: "I’ll help you prepare, photograph and launch with a plan, so the first 48 hours work for you.",
      },
    ],
  },

  /* ----------------------------------------------------------- 11 */
  {
    slug: "downsizing-well",
    category: "Lifestyle",
    title: "Downsizing Well: A Calm Plan for Your Next Chapter",
    shortTitle: "Downsizing",
    excerpt:
      "A gentle, step-by-step approach to moving to a smaller home without losing what matters.",
    author: CHARITY,
    date: "2026-08-28",
    image: unsplash("photo-1556909114-f6e7ad7d3136"),
    imageAlt: "A bright, welcoming kitchen in a compact home",
    takeaways: [
      "Start months ahead and go room by room, beginning with the least emotional spaces.",
      "Decide what you’ll keep first, rather than what you’ll throw away.",
      "Think about the home you want next, not just the one you’re leaving.",
    ],
    blocks: [
      {
        type: "p",
        text: "Downsizing is as much about memory as it is about square footage. Done calmly, it can feel like a relief: fewer chores, lower costs and more freedom. The key is giving yourself enough time.",
      },
      {
        type: "chart",
        kind: "bar",
        title: "Where the sorting time goes",
        subtitle: "Typical hours by space for a family home",
        labels: ["Garage", "Basement", "Kitchen", "Closets", "Living room"],
        series: [{ name: "Hours", values: [14, 12, 6, 5, 3] }],
        suffix: " h",
        highlight: 0,
        illustrative: true,
        source: "Placeholder estimate.",
      },
      {
        type: "timeline",
        title: "A twelve-month downsizing plan",
        steps: [
          { label: "12 months out", title: "Imagine the next home", text: "Decide on size, location and the lifestyle you want." },
          { label: "9 months out", title: "Start with storage", text: "Garage, basement and attic hold the most and carry the least emotion." },
          { label: "6 months out", title: "Rooms you rarely use", text: "Guest rooms, formal dining, hobby spaces." },
          { label: "3 months out", title: "Prepare to list", text: "Repairs, staging and a plan for what stays." },
          { label: "Moving month", title: "Move calmly", text: "Pack the essentials last so daily life stays comfortable." },
        ],
      },
      {
        type: "quote",
        text: "Decide what you’re keeping first, and everything else becomes easier to let go.",
      },
      {
        type: "callout",
        title: "Thinking about a smaller home?",
        text: "Let’s talk about timing, options and what a good next chapter looks like for you.",
      },
    ],
  },

  /* ----------------------------------------------------------- 12 */
  {
    slug: "living-downtown-exchange-district-and-the-forks",
    category: "Neighbourhoods",
    title: "Living Downtown: The Exchange District and The Forks",
    shortTitle: "Downtown living",
    excerpt:
      "Historic warehouses, riverside paths and a car-light lifestyle at the heart of the city.",
    author: CHARITY,
    date: "2026-08-13",
    image: unsplash("photo-1477959858617-67f85cf4f1df"),
    imageAlt: "Downtown city buildings at dusk",
    takeaways: [
      "The Exchange District is known for restored historic buildings and loft-style living.",
      "The Forks sits where the Red and Assiniboine rivers meet, with paths, markets and events.",
      "Downtown suits people who value walkability over yard space and parking.",
    ],
    blocks: [
      {
        type: "p",
        text: "Downtown Winnipeg has quietly become one of the most distinctive places to live in the city. Brick warehouses turned into lofts, restaurants a few steps away and the rivers at your doorstep: it’s a lifestyle that appeals to a surprisingly wide range of people.",
      },
      {
        type: "chart",
        kind: "hbar",
        title: "What draws people downtown",
        subtitle: "Top reasons buyers give for choosing downtown living",
        labels: ["Walkability", "Character buildings", "Restaurants and culture", "Short commute", "Low maintenance"],
        series: [{ name: "Reasons", values: [34, 24, 20, 14, 8] }],
        suffix: "%",
        highlight: 0,
        illustrative: true,
        source: "Placeholder. Replace with your own client feedback.",
      },
      { type: "h2", text: "Two neighbourhoods, one downtown" },
      {
        type: "p",
        text: "The Exchange District is a National Historic Site of Canada, full of early twentieth-century warehouses with tall windows and exposed brick. The Forks, a short walk away, sits at the meeting point of the Red and Assiniboine rivers, with paths, markets and year-round events.",
      },
      {
        type: "list",
        title: "Who tends to love it",
        items: [
          "Professionals who want a short commute and a lively evening",
          "Downsizers who want to trade a yard for walkability",
          "Anyone drawn to character buildings over new construction",
        ],
      },
      {
        type: "p",
        text: "Before you commit, spend a weekend there. Try the cafés, walk to the river and notice how it feels in the evening. Check parking, building rules and fees early, since they vary a lot from building to building.",
      },
      {
        type: "callout",
        title: "Curious about downtown?",
        text: "I’ll show you a few buildings with different personalities, and help you find the one that feels like home.",
      },
    ],
  },
];

/* ---------------------------- helpers ----------------------------- */

/** Newest first. */
export const ARTICLES_BY_DATE: Article[] = [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date));

export const CATEGORIES: ("All" | Article["category"])[] = [
  "All",
  "Market Insights",
  "Neighbourhoods",
  "Buying & Selling",
  "Lifestyle",
];

/** Kept for any other section that still imports these. */
export const FEATURED_SLUGS = ARTICLES_BY_DATE.slice(0, 3).map((a) => a.slug);
export const FEATURED_ARTICLES: Article[] = ARTICLES_BY_DATE.slice(0, 3);

export function dataViewCount(article: Article): number {
  return article.blocks.filter((b) => ["stats", "chart", "trends", "gauge"].includes(b.type)).length;
}

export function readingMinutes(article: Article): number {
  const text = article.blocks
    .map((b) => {
      switch (b.type) {
        case "p":
        case "h2":
        case "quote":
          return b.text;
        case "list":
          return [b.title ?? "", ...b.items].join(" ");
        case "callout":
          return `${b.title} ${b.text}`;
        case "stats":
          return [b.title ?? "", ...b.items.map((i) => `${i.label} ${i.note ?? ""}`)].join(" ");
        case "chart":
          return `${b.title} ${b.subtitle ?? ""}`;
        case "trends":
          return [b.title, ...b.items.map((i) => `${i.label} ${i.note ?? ""}`)].join(" ");
        case "gauge":
          return `${b.title} ${b.subtitle ?? ""} ${b.note ?? ""}`;
        case "timeline":
          return [b.title ?? "", ...b.steps.map((s) => `${s.title} ${s.text}`)].join(" ");
      }
    })
    .join(" ");
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function formatShortDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-CA", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}