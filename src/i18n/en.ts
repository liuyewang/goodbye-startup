export const en = {
  common: {
    backToTop: "Back to top",
    startFree: "Start Free",
    getStarted: "Get Started",
    learnMore: "Learn More",
    tryNow: "Try Now",
    back: "Back",
    next: "Next",
    submit: "Submit",
    cancel: "Cancel",
    loading: "Loading...",
    error: "Something went wrong",
    retry: "Try Again",
    menu: "Toggle navigation menu",
    skip: "Skip to content",
    backArticles: "← Back to articles",
    updated: "Updated: ",
    sources: "Sources and scope",
    sourceNote:
      "Sources explain definitions and measurement. Numerical examples are teaching arithmetic, not industry benchmarks.",
    timeNote: "All days are simulated; real use takes about 15 minutes.",
    blogTitle: "Startup Learning Blog",
    guideTitle: "Startup Guides",
    indexIntro:
      "Distinguish assumptions, arithmetic and real evidence. Understand what a simulation can and cannot do.",
    moreReading: "More reading",
    ctaTitle: "Explore your idea in about 15 minutes",
    ctaBody:
      "One free simulation every device-local day. All days are simulated; real use takes about 15 minutes. No payment is collected.",
    myth: "Myth:",
    notFound: "Page not found",
    returnHome: "Return home",
  },
  nav: {
    logo: "Goodbye Startup",
    home: "Home",
    howItWorks: "How It Works",
    pricing: "Pricing",
    about: "About",
    startSimulator: "Start Simulator",
  },
  hero: {
    badge: "SaaS price increase calculator",
    title: "Raise prices.",
    titleHighlight: "How many customers can you lose?",
    subtitle:
      "Check how many subscribers must renew to keep your monthly revenue.",
    cashIntro:
      "See six months of cash side by side. Find out how many paying customers each plan needs before you spend.",
    operating: "Compare six months",
    sampleHeading: "Cash left after six months",
    sampleText:
      "Start with $5,000. Keep 50 customers at $10, retain 40 at $15, or spend $500 once to add 12 customers at $10. Fixed costs are $800 a month, with no variable costs or churn.",
    sampleGate:
      "At $15 you need 34 renewals to match your current monthly cash flow. The ad campaign needs 9 new customers who stay for six months to pay for itself.",
    launchLink: "Planning a launch?",
    reportNote:
      "The six-month report is free to download. Test your price and ad assumptions, then revisit the numbers after 30 days.",
    start: "Compare launch options",
    resume: "Review saved plan",
    nav: "Compare plans",
    local: "Free to compare. No sign-up. No daily limit.",
    returning:
      "Your plan is on this browser. Add what happened or try a new assumption.",
    examples: ["Online tool", "Newsletter"],
    newsletter: {
      example: "Example · A paid newsletter",
      now: "Offer a paid issue now",
      later: "Write free samples first",
      build: "Write",
      explain: "Give readers a week to commit to buying one issue.",
      verdict:
        "Both fit the budget. Writing samples first costs $40 more and puts the check one week past your cash deadline.",
      cta: "Plan a paid issue",
    },
    example: "Example · A weekend SaaS",
    budget: "$100 budget",
    runway: "2 weeks of cash",
    now: "Offer a paid plan now",
    later: "Build features first",
    test: "Test",
    build: "Build",
    weeks: ["Week 1", "Week 2", "Week 3"],
    verdict:
      "Building first puts the check a week past the cash deadline and $5 over budget.",
    explain: "Both paths allow a week to check for payments.",
    steps: [
      {
        title: "Start with last month",
        body: "Enter your cash balance, price, costs and paying customers.",
      },
      {
        title: "Test the trade-offs",
        body: "Compare a new price with an ad budget. Check when cash runs short.",
      },
      {
        title: "Revisit your decision",
        body: "Save a baseline in this browser. Replace estimates with results and compare again.",
      },
    ],
    other: "Running a content site?",
    cash: "See how a traffic drop or a new expense changes next month’s cash flow for a content site.",
    practice: "Want to practice first?",
    simulation:
      "Try six decisions over 180 simulated days in about 15 minutes. The AI suggests assumptions. Your actual sales and trial results stay separate.",
    exampleButton: "Use example numbers",
    exampleHint: "Example only. Edit these numbers to match your project.",
    setup: "Set up your test",
    save: "Choose a path and set a target",
    edit: "Compare another round",
    details: "Time, budget and audience",
  },
  howItWorks: {
    title: "How It Works",
    subtitle:
      "Six stages, one simulation. All days are simulated; real use takes about 15 minutes.",
    steps: [
      {
        number: "01",
        title: "Establish the baseline",
        description: "Simulated Day 0",
        detail:
          "Enter idea, cash, monthly costs, team and commitment. The first AI reply introduces the scenario without charging future costs.",
      },
      {
        number: "02",
        title: "Test demand",
        description: "Simulated Day 5",
        detail:
          "Choose a demand experiment; code settles cash and customer changes for the interval.",
      },
      {
        number: "03",
        title: "Explore launch",
        description: "Simulated Day 90",
        detail:
          "AI proposes visits, conversion, price and costs. These are assumptions, not research findings.",
      },
      {
        number: "04",
        title: "Observe retention",
        description: "Simulated Day 120",
        detail:
          "Retention compounds monthly churn; visits and conversion assumptions determine new paying customers.",
      },
      {
        number: "05",
        title: "Adjust spending",
        description: "Simulated Day 150",
        detail:
          "Compare monthly revenue and cost, then choose an action. Bankruptcy ends the scenario early.",
      },
      {
        number: "06",
        title: "Review the outcome",
        description: "Simulated Day 180",
        detail:
          "Review a rule-based outcome, inspect the timeline and export it. It cannot predict real success.",
      },
    ],
    detail: {
      heading: "What the model calculates",
      intro:
        "AI proposes assumptions; code controls settlement and termination.",
      items: [
        {
          title: "Time and initialization",
          body: "Stages are simulated Days 0, 5, 90, 120, 150 and 180; real use takes about 15 minutes. The first successful AI reply initializes Day 0 without charging costs or acquiring customers. Later interval months = (new day − previous day) / 30.",
        },
        {
          title: "Paying customers and retention",
          body: "Retained customers = floor(previous customers × (1 − monthly churn)^interval months). New paying customers = floor(interval visits × signup rate × paid conversion rate). Add these two integers; visits are an interval total, not a monthly rate. New simulations multiply the acquisition inputs as exact decimals before rounding down. For example, 100 visits × 29% signup × 100% paid conversion gives 29 customers. Existing saves keep the rule they started with.",
        },
        {
          title: "Revenue and cash, in integer cents",
          body: "Monthly revenue = paying customers × price per month. Cash = clamp(previous cash + Math.round((monthly revenue − monthly cost) × interval months) − one-time cost, 0, 1,000,000,000 cents). Retention is applied first; the new monthly revenue is treated as constant across the whole interval. This is a simplification, not accounting.",
        },
        {
          title: "Runway and scenario outcome",
          body: "Runway months = cash / (monthly cost − monthly revenue) when net burn is positive; otherwise the UI shows no net burn. Cash reaching zero ends the simulation early. At Day 180, positive cash with revenue covering cost is viable within the model; positive cash below break-even means revise. Zero cash means abandon the simulated scenario, not a recommendation about a real business.",
        },
        {
          title: "A reproducible Day 5 example",
          body: "Hypothetical inputs: $10,000 starting cash, $1,500 monthly cost, zero customers; after Day 0 use 1,000 interval visits, 10% signup, 10% paid conversion, 10% monthly churn, $10 monthly price and no one-time cost. The five-day interval is 1/6 month. Paying customers = 10; monthly revenue = $100; cash = $9,766.67; runway is about 6.98 months. The calculation uses JavaScript Math.round for integer cents (exact half-cent ties round toward positive infinity). These are invented inputs, not observed conversion benchmarks.",
        },
        {
          title: "Scope and limitations",
          body: "AI proposes assumptions; validated code settles them. The model omits taxes, receivables, financing, uncertainty distributions and live market research. It approximates interval revenue and retention, and does not simulate customer-by-customer billing. Team size and commitment provide AI context rather than directly changing arithmetic. Test demand outside the simulator.",
        },
      ],
      sourceLabel: "Calculation source and revision",
      sourceUrl:
        "https://github.com/liuyewang/goodbye-startup/blob/465f40d6d2f9838e4b3b38e862f6a34a1291376c/src/domain/simulation/engine.ts",
      reviewed:
        "Method reviewed: 2026-11-20. Worked examples are hypothetical, not customer results.",
      closing:
        "Turn the scenario’s critical assumptions into real-world tests before committing resources.",
    },
  },
  pricing: {
    title: "What’s free?",
    subtitle:
      "All tools are free. Only AI simulations have a daily limit. No account or card required.",
    planning: {
      name: "SaaS decision report",
      period: "Unlimited comparisons",
      description: "Compare monthly cash, pricing and acquisition costs.",
      features: [
        "Six monthly balances for each plan",
        "Retention and ad payback thresholds",
        "Save locally and download the report",
      ],
      cta: "Compare six months",
    },
    cashLink: "Check next month’s cash flow for free",
    free: {
      name: "Free simulation",
      price: "$0",
      period: "One AI simulation per browser per local day",
      description:
        "Practice pricing and cash decisions in a fictional AI scenario.",
      features: [
        "Up to 180 simulated days in about 15 real minutes",
        "Six stages, with possible early bankruptcy",
        "At most 10 model attempts",
        "Local record and JSON export",
      ],
      cta: "Start free simulation",
    },
    guarantee:
      "No paid plans or subscriptions. Prices you enter belong to your own project.",
    faq: {
      heading: "Before you begin",
      items: [
        {
          q: "What counts as one simulation?",
          a: "The first successful AI response uses that local day’s free eligibility. A normal run has six stages and at most 10 attempts, including failures. An unfinished simulation can continue across days without using the next day’s new-run eligibility. Unstarted drafts renew their attempt allowance at midnight in your device’s time zone.",
        },
        {
          q: "Do I need an account?",
          a: "No. An anonymous cookie identifies a browser allocation, not a natural person. Clearing cookies or changing devices can create a new identity.",
        },
        {
          q: "Where does my data live?",
          a: "Planning and cash records stay in this browser. Only the AI simulation sends its text to DeepSeek for inference. The server retains anonymous numerical state for 30 days and quota metadata for 180 days.",
        },
        {
          q: "Can I buy more simulations?",
          a: "Each anonymous browser can start one free simulation each device-local day. Eligibility refreshes at midnight in your device’s time zone and does not accumulate. Time-zone changes take effect after the current allowance period ends. There are no extra simulations to buy; service-wide limits still apply.",
        },
        {
          q: "Does deletion reset eligibility?",
          a: "No. Deletion, abandonment or expiry does not refund today’s used eligibility. A new daily eligibility becomes available at midnight in your device’s time zone.",
        },
        {
          q: "Are results reliable predictions?",
          a: "They are assumption-based educational scenarios, not market research or success predictions.",
        },
      ],
    },
  },
  faq: {
    title: "Common questions",
    items: [
      {
        q: "What does the report assume?",
        a: "Customers pay monthly for six months, with no further churn or growth. Ads cost cash upfront. Change the estimates to test a downside case. Real demand is unknown.",
      },
      {
        q: "Can I use it for a content project?",
        a: "Yes. Choose a content project to compare offering a paid pilot with publishing free samples first.",
      },
      {
        q: "How do I come back to my plan?",
        a: "Choose Save comparison, then open it in the same browser. The launch worksheet saves its own projects separately. Clearing site data removes local records.",
      },
      {
        q: "Does the worksheet use my daily simulation?",
        a: "No. You can compare and revise locally as often as you like. The daily limit applies only to the separate AI simulation.",
      },
    ],
  },
  footer: {
    tagline: "Plan a demand test before you spend another week building.",
    product: "Product",
    company: "Company",
    legal: "Legal",
    links: {
      home: "Home",
      howItWorks: "How It Works",
      pricing: "Pricing",
      about: "About",
      privacy: "Privacy Policy",
      terms: "Terms of Service",
    },
    copyright: "© 2026 Goodbye Startup. All rights reserved.",
    madeWith: "Made with ☕ and realistic pessimism",
  },
  about: {
    title: "About Goodbye Startup",
    subtitle:
      "For independent developers and small teams running a SaaS business.",
    mission: {
      title: "What we help you decide",
      description:
        "Compare your current business with a new price or a one-time ad spend. See cash gaps before committing, then return with real sales and costs. If you are still building, compare testing demand now with two more weeks of work.",
    },
    why: {
      title: "Why We Built This",
      description:
        "A seemingly complete idea often hides untested conditions. A limited model makes those conditions visible so feedback can be discussed and tested.",
    },
    editorial: {
      heading: "Who this is for and how to check it",
      body: "The worksheet compares your own assumptions. Only real customers can confirm demand. One anonymous free simulation is available each device-local day without an account; paid plans are unavailable. The public repository records implementation changes. Report unclear calculations or misleading copy through its issue tracker; no independent certification or customer outcome is implied.",
      label: "Project history and corrections",
      url: "https://github.com/liuyewang/goodbye-startup/issues",
    },
    values: {
      title: "Our Values",
      items: [
        {
          title: "Radical Honesty",
          description: "Distinguish facts, assumptions and model limits.",
        },
        {
          title: "Data Over Hype",
          description:
            "Reproducible rules calculate metrics; AI suggestions must pass validation.",
        },
        {
          title: "Learning Over Failure",
          description:
            "Failure in simulation is just learning. The goal is to make you better.",
        },
      ],
    },
  },
  privacy: {
    title: "Privacy Policy",
    lastUpdated: "Updated: December 11, 2026",
    sections: [
      {
        title: "Text in your browser",
        content:
          "Your idea, decisions and AI replies are saved in browser local storage. Clearing site data, changing devices or disabling storage can lose text. Export JSON at any time; legacy records are export-only.",
      },
      {
        title: "Project decision worksheet",
        content:
          "The price check and cash comparison send anonymous action names for first input, calculation and download requests. Opening the price sample after a calculation and clicking its interest button also send action names. These requests omit cookies, figures, report text and contact details. They do not place orders. The SaaS comparison stores one set of numbers on this browser only when you save. A downloaded report contains your inputs. Saved worksheet plans, optional project names, inputs, completion criteria, targets, progress notes, trial dates and observed counts remain in this browser. The worksheet does not send them to our server or to an AI model. Saved site cash stress tests also stay in this browser, including site names, monthly cash figures, saved forecasts and scenario inputs. Clear this site's browser data to remove all saved worksheet data.",
      },
      {
        title: "What is sent to AI",
        content:
          "Each inference sends the idea, decision, limited history and numerical state to DeepSeek. Our server does not save that text. DeepSeek processing and retention follow its own policy; we do not promise provider-side deletion or training exclusions. Avoid sensitive personal information.",
      },
      {
        title: "Anonymous state and quota",
        content:
          "Cloudflare D1 stores anonymous session hashes, numerical state, device time zone, daily eligibility, operation versions, model versions and token counts. Saves expire and are cleaned 30 days after successful progression, or creation for drafts. Daily eligibility resets at midnight in your device’s time zone. Quota metadata is retained for up to 180 days from the latest allocation renewal or first success.",
      },
      {
        title: "Cookies and logs",
        content:
          "An HttpOnly, SameSite=Lax cookie identifies an anonymous allocation, with Secure transport in production. It is not an advertising cookie. Short-window limits use HMAC-derived IP identifiers; the application database stores neither raw IPs nor simulation text. Cloudflare and DeepSeek may process necessary connection and operational logs. Export button actions also send an empty same-origin request; we log only the event name, without simulation content or identifiers. Counts do not prove the file was saved.",
      },
      {
        title: "Deletion and recovery",
        content:
          "The delete control removes the server numerical save and operation records; quota remains until expiry. Clear browser storage separately to remove local text. Expiry, deletion or abandonment does not refund that local day’s used eligibility; a new daily eligibility is available at midnight in your device’s time zone. Local text cannot restore authoritative server state.",
      },
      {
        title: "Optional external game",
        content:
          "Silicon Valley Life Reboot loads deanchen.me only when you request it. That third-party site controls its code, connection logs and storage. Browser privacy settings may affect saves. We do not pass it your startup idea, decisions or save. Our deletion control does not manage external-site data. Use the original site and its own controls for that experience.",
      },
      {
        title: "Public content and contact",
        content:
          "Public pages may be indexed by search and AI crawlers. Private APIs are excluded from public content exports. This version has no accounts, checkout or email marketing. Report issues in the project GitHub repository without including secrets or simulation text.",
      },
    ],
  },
};
export type Translations = typeof en;
