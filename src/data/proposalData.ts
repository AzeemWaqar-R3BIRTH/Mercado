export interface AgencyContact {
  name: string;
  tagline: string;
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappHref: string;
  whatsappDigits: string;
  websiteUrl: string;
  websiteLabel: string;
}

export interface ClientInfo {
  name: string;
  handle: string;
  industry: string;
  city: string;
  address: string;
  hours: string;
  foundedLabel: string;
  followersLabel: string;
  instagramUrl: string;
  mapsUrl: string;
  subdomain: string;
  canonicalUrl: string;
  catchment: string;
  keyAssets: string[];
}

export interface PainOrGainCard {
  index: string;
  title: string;
  detail: string;
  impact: string;
}

export interface AuditComparisonRow {
  area: string;
  assetOrObservation: string;
  leakFixed: string;
}

export interface CompetitorItem {
  id: string;
  name: string;
  positioning: string;
  whyTheySteal: string;
  counterStrategy: string;
}

export type ServicePresetId = 'all' | 'demand' | 'trust' | 'conversion';

export interface GrowthServiceNode {
  id: string;
  number: string;
  title: string;
  shortLabel: string;
  category: Exclude<ServicePresetId, 'all'>;
  classification: string;
  problemSolved: string;
  execution: string;
  commercialOutcome: string;
  monthlyPricePkr: number;
  deliverableSummary: string;
  orbitAngleDeg: number;
  orbitRadius: number;
  heightOffset: number;
  accentHex: number;
  connections: string[];
  chordFreqs: number[];
}

export interface PillarCard {
  number: string;
  title: string;
  summary: string;
  points: string[];
}

export interface FunnelStage {
  step: string;
  stage: string;
  headline: string;
  description: string;
  example: string;
}

export interface RoadmapPhase {
  phase: string;
  window: string;
  title: string;
  objective: string;
  actions: string[];
}

export interface ContentDistributionItem {
  category: string;
  quantity: number;
  purpose: string;
}

export interface AdCampaignTier {
  type: string;
  objective: string;
  focus: string;
}

export interface KpiRow {
  category: string;
  indicators: string;
}

export interface OptionalAddOn {
  title: string;
  note: string;
  scope: string;
}

export interface ChapterNavItem {
  id: string;
  number: string;
  label: string;
  title: string;
}

export const AGENCY: AgencyContact = {
  name: 'Rex Media',
  tagline: 'Strategy. Creativity. Digital Growth.',
  email: 'contact@rexmedia.ae',
  phoneDisplay: '+923102908090',
  phoneHref: 'tel:+923102908090',
  whatsappHref: 'https://wa.me/923102908090',
  whatsappDigits: '923102908090',
  websiteUrl: 'https://www.rexmedia.ae',
  websiteLabel: 'www.rexmedia.ae',
};

export const CLIENT: ClientInfo = {
  name: 'Mercado Coffee Bar',
  handle: '@mercadocoffeebar',
  industry: 'Specialty Coffee Bar & Cafe Experience',
  city: 'Karachi',
  address: 'Plot 141, Block 14, Gulistan e Johar, Karachi',
  hours: 'Daily · 7:00 AM to 4:00 AM',
  foundedLabel: 'Instagram active since May 2025',
  followersLabel: '9,392 followers',
  instagramUrl: 'https://www.instagram.com/mercadocoffeebar/',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Mercado+Coffee+Bar+Plot+141+Block+14+Gulistan+e+Johar+Karachi',
  subdomain: 'mercadocoffeebar.rexmedia.ae',
  canonicalUrl: 'https://mercadocoffeebar.rexmedia.ae/',
  catchment: 'Gulistan e Johar and surrounding Karachi neighbourhoods',
  keyAssets: [
    '9,392 engaged local followers since May 2025',
    'Prime Block 14 Gulistan e Johar sit down cafe destination',
    'Late night operating window from 7:00 AM until 4:00 AM',
    'Signature espresso, iced lattes, food pairings, and social ambience',
  ],
};

export const CHAPTER_NAV: ChapterNavItem[] = [
  { id: 'chapter-01', number: '01', label: 'Wake Up', title: 'The Urgent Wake Up' },
  { id: 'chapter-02', number: '02', label: 'Audit', title: 'Brand Audit & The Revenue Leak' },
  { id: 'chapter-03', number: '03', label: 'Rivals', title: 'The Competitive Landscape' },
  { id: 'chapter-04', number: '04', label: 'Architecture', title: 'Core Growth Architecture' },
  { id: 'chapter-05', number: '05', label: 'Search', title: 'Search, Reviews & Direct Conversion' },
  { id: 'chapter-06', number: '06', label: 'Buzz', title: 'Local Buzz, Campaigns & Repeat Loyalty' },
  { id: 'chapter-07', number: '07', label: 'Roadmap', title: '6 Month Roadmap & Accountability' },
  { id: 'chapter-08', number: '08', label: 'Investment', title: 'Investment & Order Your Growth' },
];

export const HEADER_NAV_IDS = [
  'chapter-01',
  'chapter-03',
  'chapter-04',
  'chapter-06',
  'chapter-08',
];

export const HERO_HOOK = {
  eyebrow: 'Chapter 01 · The Urgent Wake Up',
  headline:
    'Mercado has 9,392 followers and open tables until 4 AM. Why are borrowed influencers still carrying the brand?',
  subhead:
    'Your physical cafe, late night hours, and product appeal are already built. The gap lies between fleeting creator shoutouts and an owned, repeatable growth engine that turns local attention into walk ins, WhatsApp orders, and loyal regulars.',
  strategicObjective:
    'Transform Mercado Coffee Bar from an influencer led social media presence into a recognizable, performance driven brand that consistently attracts customers, generates demand, and contributes to measurable business growth.',
};

export const WAITING_COSTS: PainOrGainCard[] = [
  {
    index: '01',
    title: 'Reels Lag Behind Photo Craft',
    detail:
      'While Mercado maintains a consistent visual identity in stills, reels lack matching video production craft, opening hooks, and direct CTAs.',
    impact: 'Strong photos, low reel conversion',
  },
  {
    index: '02',
    title: 'Poor Reels Posting Consistency',
    detail:
      'Irregular reel publishing breaks weekly organic momentum and leaves Mercado relying heavily on short lived influencer shoutouts.',
    impact: 'Inconsistent reach and rented attention',
  },
  {
    index: '03',
    title: 'Unmeasured Advertising Spend',
    detail:
      'Boosting posts without structured funnels, audience segmentation, or retargeting lets local budget leak toward views instead of table orders.',
    impact: 'Unclear return from monthly Meta spend',
  },
  {
    index: '04',
    title: 'Leaked Late Night Demand',
    detail:
      'Nearby competitors win search, map clicks, and coffee run habits from students, remote workers, and evening groups who never see Mercado first.',
    impact: 'Underutilized morning and late night seats',
  },
];

export const IMMEDIATE_GAINS: PainOrGainCard[] = [
  {
    index: '01',
    title: 'Owned Monthly Reel Engine',
    detail:
      '12 professionally directed original reels with sharp opening hooks and clear CTAs give Mercado roughly three reliable brand releases every week.',
    impact: 'Self sustaining reel cadence',
  },
  {
    index: '02',
    title: 'Video Matched to Photo Quality',
    detail:
      'Cinema lighting, pacing, and colour grading bring every reel up to Mercado’s already consistent visual identity and strong photo standards.',
    impact: 'Unified motion and static authority',
  },
  {
    index: '03',
    title: 'Structured Local Ad Funnel',
    detail:
      'Rebuilding Meta campaigns around Gulistan e Johar catchment layers moves audiences smoothly from discovery to directions, WhatsApp enquiries, and orders.',
    impact: 'Budget focused on real sales actions',
  },
  {
    index: '04',
    title: 'Accountable Creator Strategy',
    detail:
      'Micro influencers shift from unmeasured perks to targeted collaborations equipped with trackable promo codes, campaign links, and paid ad usage rights.',
    impact: 'Every creator post tied to measurable reach',
  },
];

export const AUDIT_STRENGTHS: string[] = [
  'Established Instagram footprint with approximately 9,392 followers created in May 2025.',
  'Strong Gulistan e Johar Block 14 neighbourhood presence with extended 7:00 AM to 4:00 AM hours.',
  'Consistent, recognizable visual identity and high photography quality already built across static posts.',
  'Early market awareness already seeded through Karachi food and lifestyle creator visits.',
  'Broad cafe and social experience ready to showcase beyond single cup takeaway.',
];

export const AUDIT_LEAKS: AuditComparisonRow[] = [
  {
    area: 'Reels visual quality & hooks',
    assetOrObservation:
      'Video quality does not match photo quality, and reels lack opening hooks as well as clear CTAs.',
    leakFixed:
      'Studio videography matched to Mercado’s photo aesthetic, led by three second hooks and clear conversion CTAs.',
  },
  {
    area: 'Reels posting consistency',
    assetOrObservation: 'Poor posting consistency on reels slows organic feed reach and discovery.',
    leakFixed:
      '12 original reels plus 8 artistic static posts published on a disciplined monthly calendar.',
  },
  {
    area: 'Influencer marketing',
    assetOrObservation: 'Significant reliance on unmeasured creator collaborations.',
    leakFixed: 'Structured micro influencer briefs, trackable promo codes, and repurposing rights.',
  },
  {
    area: 'Advertising',
    assetOrObservation: 'Potentially inefficient ad expenditure without audited structure.',
    leakFixed: 'Full Meta Ads Manager audit, campaign consolidation, and performance based scaling.',
  },
  {
    area: 'Audience conversion',
    assetOrObservation: 'Followers and likes need to translate into actual visits and orders.',
    leakFixed: 'Four stage sales funnel connecting reels, profile visits, WhatsApp enquiries, and POS sales.',
  },
  {
    area: 'Brand positioning',
    assetOrObservation: 'Clear opportunity for stronger differentiation inside Karachi cafe culture.',
    leakFixed: 'Consistent storytelling spotlighting signature pairings, craft, and complete cafe experience.',
  },
];

export const COMPETITORS: CompetitorItem[] = [
  {
    id: 'drop',
    name: 'Drop Coffee Bar',
    positioning: 'Beverage focused specialty coffee bar with local pull',
    whyTheySteal:
      'Clean specialty coffee presentation draws purists who judge credibility strictly on drink framing and cafe aesthetics.',
    counterStrategy:
      'Showcase Mercado’s broader menu, plated food offerings, signature beverages, and complete late night cafe experience through hook led storytelling.',
  },
  {
    id: 'loop',
    name: 'Loop Coffee Co.',
    positioning: 'Modern grab and go specialty identity',
    whyTheySteal:
      'Fast, contemporary takeaway appeal wins quick daily coffee runs from commuters and younger local audiences.',
    counterStrategy:
      'Position Mercado as more than a quick takeaway stop by highlighting social evenings, comfortable seating, work sessions, and destination ambience.',
  },
  {
    id: 'lalounge',
    name: 'LA Lounge',
    positioning: 'Contemporary neighbourhood lounge and evening hangout near University Road',
    whyTheySteal:
      'Draws local Gulshan and Johar evening groups looking for casual seating, late night hangouts, and social atmosphere.',
    counterStrategy:
      'Spotlight Mercado’s cleaner specialty coffee craft, glasshouse storefront, and curated late night experience until 4:00 AM.',
  },
  {
    id: 'casabistro',
    name: 'Casa Bistro',
    positioning: 'Open air rooftop bistro in Karachi blending coffee, desserts, and dining',
    whyTheySteal:
      'Captures destination seekers chasing rooftop vibe, plated food, desserts, and shareable social reels across Karachi.',
    counterStrategy:
      'Deliver reels matching photography standards with bold opening hooks and clear CTAs to pull east Karachi crowds directly to Mercado.',
  },
  {
    id: 'terraza',
    name: 'Terraza',
    positioning: 'Upscale coastal terrace restaurant and specialty coffee venue',
    whyTheySteal:
      'Polished lifestyle framing wins cafe hoppers willing to travel for scenic evening ambience and cohesive hospitality storytelling.',
    counterStrategy:
      'Maintain a consistent weekly reel calendar showcasing warm evening tables, crafted pours, and signature pairings right inside Johar.',
  },
  {
    id: 'klay',
    name: 'Klay',
    positioning: 'Design led cafe and dining destination in Clifton, Pakistan',
    whyTheySteal:
      'High gloss architectural reels, influencer credibility, and strong video hooks capture aspirational food and coffee feeds.',
    counterStrategy:
      'Match motion quality to Mercado’s strong static brand identity using story led hooks, directional lighting, and structured conversion funnels.',
  },
];

export const SERVICE_PRESETS: { id: ServicePresetId; label: string }[] = [
  { id: 'all', label: 'All 8 Services' },
  { id: 'demand', label: 'Demand & Content' },
  { id: 'trust', label: 'Trust & Search' },
  { id: 'conversion', label: 'Conversion & Tracking' },
];

export const GROWTH_SERVICES: GrowthServiceNode[] = [
  {
    id: 'reels',
    number: '01',
    title: 'Original Reels Production',
    shortLabel: '12 Reels',
    category: 'demand',
    classification: 'Demand & Content Engine',
    problemSolved:
      'Poor reel posting consistency, video craft trailing photo quality, and missing hooks or CTAs limit feed reach and visits.',
    execution:
      '12 professionally shot, edited, and colour graded original reels every month built with opening three second hooks and clear conversion CTAs.',
    commercialOutcome:
      'Builds an owned video library matching photo quality and publishing three consistent reels every week.',
    monthlyPricePkr: 95000,
    deliverableSummary: '12 professionally produced original reels with hooks, CTAs, captions, and covers',
    orbitAngleDeg: 0,
    orbitRadius: 4.5,
    heightOffset: 0.45,
    accentHex: 0xffca28,
    connections: ['shoot', 'direction', 'ads'],
    chordFreqs: [261.63, 329.63, 392.0, 493.88],
  },
  {
    id: 'statics',
    number: '02',
    title: 'Artistic Static Creatives',
    shortLabel: '8 Statics',
    category: 'demand',
    classification: 'Visual Identity & Menu Showcase',
    problemSolved:
      'Strong visual identity still needs fresh monthly menu features and conversion messaging to pair alongside video.',
    execution:
      '8 artistic static posts monthly blending editorial product photography, menu highlights, pairing features, and disciplined typography.',
    commercialOutcome:
      'Reinforces grid cohesion so first time profile visitors convert smoothly from curiosity to orders.',
    monthlyPricePkr: 42000,
    deliverableSummary: '8 artistic static creative posts, menu features, and promotional designs',
    orbitAngleDeg: 45,
    orbitRadius: 4.5,
    heightOffset: -0.25,
    accentHex: 0xe5c6a0,
    connections: ['direction', 'reels', 'management'],
    chordFreqs: [293.66, 349.23, 440.0, 523.25],
  },
  {
    id: 'shoot',
    number: '03',
    title: 'Monthly Planned Content Shoot',
    shortLabel: 'Studio Shoot',
    category: 'demand',
    classification: 'On Site Production',
    problemSolved:
      'Reels shot casually fail to match Mercado’s polished photography lighting, textures, and evening atmosphere.',
    execution:
      'Dedicated monthly on site photography and cinema video shoot guided by a pre approved shot list, hook script, and lighting plan.',
    commercialOutcome:
      'Brings video production quality up to photo parity across organic reels and Meta ad tests.',
    monthlyPricePkr: 52000,
    deliverableSummary: 'Monthly planned on site photo and video production shoot with lighting direction',
    orbitAngleDeg: 90,
    orbitRadius: 4.5,
    heightOffset: 0.55,
    accentHex: 0xd4a373,
    connections: ['reels', 'statics', 'ads'],
    chordFreqs: [329.63, 392.0, 493.88, 587.33],
  },
  {
    id: 'direction',
    number: '04',
    title: 'Brand Positioning & Creative Direction',
    shortLabel: 'Direction',
    category: 'trust',
    classification: 'Identity & Differentiation',
    problemSolved:
      'While Mercado’s visual identity is already consistent, motion reels need hook structures, CTA pacing, and colour matched execution.',
    execution:
      'Align motion colour grading with Mercado’s established visual style, standardize opening hooks, CTA overlays, and monthly content calendars.',
    commercialOutcome:
      'Protects Mercado’s existing aesthetic equity while lifting video retention, profile visits, and direct bookings.',
    monthlyPricePkr: 32000,
    deliverableSummary: 'Hook and CTA frameworks, motion colour matching, covers, and monthly content calendar',
    orbitAngleDeg: 135,
    orbitRadius: 4.5,
    heightOffset: -0.1,
    accentHex: 0x3b8a78,
    connections: ['reels', 'statics', 'influencers'],
    chordFreqs: [349.23, 440.0, 523.25, 659.25],
  },
  {
    id: 'influencers',
    number: '05',
    title: 'Structured Influencer Strategy',
    shortLabel: 'Creators',
    category: 'trust',
    classification: 'Local Proof & Search Presence',
    problemSolved:
      'Untracked micro influencer visits inflate vanity views without connecting shoutouts to repeat visits.',
    execution:
      'Curate relevant Karachi food and lifestyle creators, define clear campaign briefs, assign trackable promo codes, and secure paid ad usage rights.',
    commercialOutcome:
      'Turns creator collaborations into an accountable amplification layer supporting Mercado’s own identity.',
    monthlyPricePkr: 34000,
    deliverableSummary: 'Karachi creator shortlisting, objective led briefs, promo codes, and repurposing strategy',
    orbitAngleDeg: 180,
    orbitRadius: 4.5,
    heightOffset: 0.4,
    accentHex: 0x52b788,
    connections: ['direction', 'funnel', 'management'],
    chordFreqs: [392.0, 493.88, 587.33, 739.99],
  },
  {
    id: 'ads',
    number: '06',
    title: 'Meta Performance Marketing',
    shortLabel: 'Meta Ads',
    category: 'conversion',
    classification: 'Paid Acquisition & Optimization',
    problemSolved:
      'Unstructured boosting overlaps audiences, increases frequency fatigue, and wastes local ad budget.',
    execution:
      'Initial Ads Manager audit followed by three tier campaign restructuring (Local Awareness, Consideration, Conversion) focused on Gulistan e Johar.',
    commercialOutcome:
      'Reallocates ad spend toward the highest returning creatives, audiences, directions, and WhatsApp enquiries.',
    monthlyPricePkr: 55000,
    deliverableSummary: 'Full Meta Ads audit, campaign restructuring, creative testing, and ongoing optimization',
    orbitAngleDeg: 225,
    orbitRadius: 4.5,
    heightOffset: -0.2,
    accentHex: 0xffca28,
    connections: ['reels', 'funnel', 'management'],
    chordFreqs: [440.0, 523.25, 659.25, 783.99],
  },
  {
    id: 'funnel',
    number: '07',
    title: 'Sales Funnel & Retargeting Architecture',
    shortLabel: 'Funnel',
    category: 'conversion',
    classification: 'Demand Capture & Retention',
    problemSolved:
      'Interested viewers watch a reel, visit the profile, and leave without a clear next step to visit or order.',
    execution:
      'Connects awareness reels, profile consideration assets, WhatsApp order prompts, promo codes, and warm audience retargeting sequences.',
    commercialOutcome:
      'Guides local discovery smoothly into measurable enquiries, repeat purchases, and tracked footfall.',
    monthlyPricePkr: 30000,
    deliverableSummary: 'Four stage sales funnel build, WhatsApp conversion flows, and retargeting audiences',
    orbitAngleDeg: 270,
    orbitRadius: 4.5,
    heightOffset: 0.5,
    accentHex: 0xc26d3a,
    connections: ['ads', 'influencers', 'management'],
    chordFreqs: [246.94, 293.66, 392.0, 493.88],
  },
  {
    id: 'management',
    number: '08',
    title: 'Social Management & Monthly Reporting',
    shortLabel: 'Reporting',
    category: 'trust',
    classification: 'Accountability & Community',
    problemSolved:
      'Reporting only likes and follower gains hides whether digital effort actually grows café revenue.',
    execution:
      'Consistent reel and feed publishing, daily Instagram Stories for polls and reposts, comment engagement, and executive monthly KPI reports aligned with POS data.',
    commercialOutcome:
      'Gives ownership clear visibility into reach, cost per result, enquiries, and next month’s action plan.',
    monthlyPricePkr: 25000,
    deliverableSummary: 'Consistent publishing cadence, daily stories, community care, and KPI reporting',
    orbitAngleDeg: 315,
    orbitRadius: 4.5,
    heightOffset: -0.15,
    accentHex: 0xe5c6a0,
    connections: ['statics', 'ads', 'funnel'],
    chordFreqs: [261.63, 329.63, 440.0, 523.25],
  },
];

export const TOTAL_MONTHLY_RETAINER_PKR = GROWTH_SERVICES.reduce(
  (sum, item) => sum + item.monthlyPricePkr,
  0,
);

export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString('en-US')}`;
}

export const SEARCH_CONVERSION_PILLARS: PillarCard[] = [
  {
    number: '01',
    title: 'Local Map Profiles & Review Velocity',
    summary:
      'Capture nearby Gulistan e Johar searches for specialty coffee, late night cafes, and study spots before rivals claim the first tap.',
    points: [
      'Complete Google Business Profile polish matching Plot 141, Block 14 hours (7:00 AM to 4:00 AM).',
      'Fresh photography uploads syncing directly with each monthly content shoot.',
      'Guided guest review prompts that lift star volume, trust, and local map pack visibility.',
    ],
  },
  {
    number: '02',
    title: 'Technical Search & AI Discovery (GEO)',
    summary:
      'Ensure modern search engines and AI recommendation tools accurately describe Mercado’s menu, signature drinks, atmosphere, and catchment.',
    points: [
      'Structured local citations keeping address, Instagram handle, and hours consistent across directories.',
      'Clear menu keyword pairing around iced Spanish latte, espresso bar, desserts, and late night Karachi dining.',
      'Editorial Q&A signals that help AI assistants recommend Mercado for local coffee dates and work sessions.',
    ],
  },
  {
    number: '03',
    title: 'Direct Profile & WhatsApp Conversion Care',
    summary:
      'Remove friction between discovering an appetizing reel and sending a message, checking directions, or placing a direct order.',
    points: [
      'Profile bio, Story highlights, and pinned reels redesigned for menu clarity and rapid action.',
      'Direct WhatsApp enquiry routing with tracked campaign codes connecting online clicks to table orders.',
      'Clear call to action framing inside every promotional static and conversion reel.',
    ],
  },
];

export const CONTENT_DISTRIBUTION: ContentDistributionItem[] = [
  { category: 'Product commercials', quantity: 3, purpose: 'Appetite appeal, signature drinks, purchase intent' },
  { category: 'Lifestyle and ambience', quantity: 2, purpose: 'Destination feel for dates, friends, and work sessions' },
  { category: 'Behind the scenes', quantity: 2, purpose: 'Barista craft, kitchen prep, authenticity, and trust' },
  { category: 'Trend based and relatable', quantity: 2, purpose: 'Organic shareability and local Karachi culture resonance' },
  { category: 'Promotional campaigns', quantity: 2, purpose: 'Signature pairings, limited drops, measurable conversion' },
  { category: 'Customer and community', quantity: 1, purpose: 'Social proof, reactions, and neighbourhood belonging' },
];

export const BUZZ_PILLARS: PillarCard[] = [
  {
    number: '01',
    title: 'Story First Product Desire',
    summary:
      'Replace margin eroding deep discounts with signature drink and food pairing stories that make full price feel earned.',
    points: [
      'Espresso pours, chilled glassware textures, and artisan pastry pairings filmed in directional light.',
      'Limited edition seasonal drops engineered for organic saves and shares.',
    ],
  },
  {
    number: '02',
    title: 'Experience Beyond the Cup',
    summary:
      'Position Mercado as Gulistan e Johar’s preferred social rhythm from early morning brew through late night 4:00 AM hangs.',
    points: [
      'Dedicated daytime workspace, golden hour coffee date, and late night group storytelling.',
      'Daily Instagram Stories using polls, reposts, and behind the bar moments to sustain warmth.',
    ],
  },
  {
    number: '03',
    title: 'Accountable Community & Loyalty',
    summary:
      'Turn one time influencer visitors and ad clicks into recognizable regulars who return every week without heavy markdowns.',
    points: [
      'Trackable promo codes and repeat visit incentives coordinated with POS records.',
      'Warm retargeting campaigns reminding past engagers of fresh menu launches and pairings.',
    ],
  },
];

export const SALES_FUNNEL: FunnelStage[] = [
  {
    step: '01',
    stage: 'Awareness',
    headline: 'Generate Relevant Reach',
    description:
      'Original reels, structured micro influencer collaborations, local awareness campaigns, and unmistakable brand storytelling.',
    example: 'A Gulistan e Johar resident watches a crisp Mercado signature pour reel.',
  },
  {
    step: '02',
    stage: 'Consideration',
    headline: 'Build Genuine Interest',
    description:
      'Menu highlights, signature products, ambience frames, customer reactions, and curated profile grid proof.',
    example: 'They tap into @mercadocoffeebar to explore drinks, food pairings, and hours.',
  },
  {
    step: '03',
    stage: 'Conversion',
    headline: 'Drive Direct Action',
    description:
      'Targeted promotional campaigns, map directions, WhatsApp enquiries, takeaway coffee runs, and order focused ads.',
    example: 'They request directions or message via WhatsApp using a tracked campaign code.',
  },
  {
    step: '04',
    stage: 'Retention',
    headline: 'Encourage Repeat Visits',
    description:
      'Loyalty reminders, warm audience remarketing, repeat purchase incentives, and interactive Story touchpoints.',
    example: 'A past guest returns for a seasonal pairing after seeing a retargeted evening reel.',
  },
];

export const AD_CAMPAIGN_TIERS: AdCampaignTier[] = [
  {
    type: 'Local Awareness',
    objective: 'Reach potential customers inside Gulistan e Johar and surrounding catchment areas.',
    focus: 'Geo fenced high craft reels establishing unmistakable local recall.',
  },
  {
    type: 'Engagement & Consideration',
    objective: 'Generate product desire, profile visits, saves, and meaningful video watch time.',
    focus: 'Signature drink stories, creator collaborations with usage rights, and food pairings.',
  },
  {
    type: 'Conversion & Action',
    objective: 'Encourage map directions, WhatsApp enquiries, orders, and tracked café visits.',
    focus: 'Warm retargeting sequences paired with disciplined offers and campaign codes.',
  },
];

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    phase: 'Phase 01',
    window: 'Months 1 to 2',
    title: 'Audit, Reel Craft & Posting Foundation',
    objective:
      'Benchmark current performance, bring reel video quality up to photo standards with clear hooks and CTAs, and rebuild the ad account.',
    actions: [
      'Complete Instagram insights, competitor benchmarking, and Meta Ads Manager audit.',
      'Align reel grading with Mercado’s existing photo identity and lock hook, CTA, and publishing schedules.',
      'Execute professional content shoots delivering 12 original reels and 8 static posts monthly.',
      'Restructure ad campaigns and launch initial creative, hook, and Gulistan e Johar audience tests.',
    ],
  },
  {
    phase: 'Phase 02',
    window: 'Months 3 to 4',
    title: 'Audience Quality & Structured Optimization',
    objective:
      'Lift local brand authority, shift creator partnerships onto trackable terms, and engage warm high intent audiences.',
    actions: [
      'Publish disciplined weekly original content across all six strategic reel categories.',
      'Roll out structured micro influencer briefs with promo codes and paid usage permissions.',
      'Deploy retargeting layers targeting video viewers, profile visitors, and message engagers.',
      'Prune weak ad placements and double down on creatives lowering cost per meaningful result.',
    ],
  },
  {
    phase: 'Phase 03',
    window: 'Months 5 to 6',
    title: 'Conversion Scaling & Repeat Loyalty',
    objective:
      'Connect digital demand directly to offline café revenue and lock in a compounding growth engine.',
    actions: [
      'Redistribute paid budgets aggressively behind proven winning hooks and catchment segments.',
      'Launch repeat customer loyalty campaigns and signature pairing seasonal drops.',
      'Tie campaign promo codes and monthly POS reports back to return on ad spend where measurable.',
      'Deliver executive half year growth review with scaling blueprint for future expansion.',
    ],
  },
];

export const ACCOUNTABILITY_PILLARS: PillarCard[] = [
  {
    number: '01',
    title: 'Attention',
    summary: 'Quality local eyeballs inside Mercado’s real serving radius, not inflated vanity impressions.',
    points: [
      'Local reach, impressions, and Gulistan e Johar frequency discipline.',
      'Reel views, average watch time, shares, and saves across original productions.',
    ],
  },
  {
    number: '02',
    title: 'Discovery',
    summary: 'Active intent signals proving prospects are evaluating Mercado over nearby rivals.',
    points: [
      'Engagement rate, profile visits, Story interactions, and net qualified followers.',
      'Map direction taps, menu clicks, CPM, CPC, and CTR efficiency benchmarks.',
    ],
  },
  {
    number: '03',
    title: 'Commercial Outcomes Tied to Real Sales',
    summary: 'Marketing accountability measured against business conversations, redemptions, and café revenue.',
    points: [
      'WhatsApp enquiries, direct order prompts, promo code redemptions, and cost per result.',
      'Tracked visits, repeat purchases, and ROAS calculated whenever POS sales data is shared.',
    ],
  },
];

export const KPI_MATRIX: KpiRow[] = [
  { category: 'Brand Awareness', indicators: 'Reach, impressions, and local catchment audience reach' },
  { category: 'Content Performance', indicators: 'Reel views, watch time, shares, and saves' },
  { category: 'Community Growth', indicators: 'Engagement rate, profile visits, and qualified followers' },
  { category: 'Advertising Efficiency', indicators: 'CPM, CPC, CTR, and cost per result' },
  { category: 'Conversions', indicators: 'WhatsApp enquiries, map directions, and direct orders' },
  { category: 'Business Growth', indicators: 'Tracked visits, repeat purchases, and ROAS where measurable' },
];

export const OPTIONAL_ADDONS: OptionalAddOn[] = [
  {
    title: 'Extended Menu & Food Styling Day',
    note: 'Full day studio photography covering new seasonal desserts, sandwiches, and specialty beverages.',
    scope: 'Custom quotation required',
  },
  {
    title: 'Direct Ordering & Menu Microsite',
    note: 'Fast mobile web menu linked from Instagram bio with direct WhatsApp order routing and pixel tracking.',
    scope: 'Custom quotation required',
  },
  {
    title: 'Event Launch & Barista Activation Film',
    note: 'On site multi camera event coverage and highlight film for new branch previews or community nights.',
    scope: 'Custom quotation required',
  },
];

export const CLIENT_RESPONSIBILITIES: string[] = [
  'Instagram professional account insights access for baseline auditing.',
  'Meta Business Suite and Ads Manager partner access prior to campaign restructuring.',
  'Previous three months of advertising expenditure and campaign reports, where available.',
  'Monthly sales figures or POS summaries to connect digital campaigns to offline sales.',
  'List of best selling products and highest margin signature items to spotlight first.',
  'Existing influencer collaboration records, agreed terms, and any paid usage permissions.',
  'Website, delivery app, or direct ordering analytics if currently active.',
];

export const FOOTER_REPLAY_LABEL = 'Replay 3D Entrance';
