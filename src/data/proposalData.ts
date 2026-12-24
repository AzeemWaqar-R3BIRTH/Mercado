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

export type ServicePresetId = 'all' | 'pre' | 'production' | 'post';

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
    'Consistent visual identity and strong still photography baseline',
  ],
};

export const CHAPTER_NAV: ChapterNavItem[] = [
  { id: 'chapter-01', number: '01', label: 'Overview', title: 'The Production Gap' },
  { id: 'chapter-02', number: '02', label: 'Audit', title: 'Visual & Production Audit' },
  { id: 'chapter-03', number: '03', label: 'Pipeline', title: 'Production Architecture' },
  { id: 'chapter-04', number: '04', label: 'Capture', title: 'Video Production & Photography' },
  { id: 'chapter-05', number: '05', label: 'Timeline', title: 'Six Month Cycle & Checklist' },
  { id: 'chapter-06', number: '06', label: 'Investment', title: 'Investment & Production Booking' },
];

export const HEADER_NAV_IDS = [
  'chapter-01',
  'chapter-02',
  'chapter-03',
  'chapter-04',
  'chapter-05',
  'chapter-06',
];

export const HERO_HOOK = {
  eyebrow: 'Chapter 01 · The Production Gap',
  headline:
    'Mercado already looks strong in photos. Why is video production still holding the cafe back?',
  subhead:
    'Your physical cafe, consistent visual identity, and still photography are already built. The gap lies in dedicated pre production, cinema grade video production, fresh product photography, and polished post production that bring every frame to the same level.',
  strategicObjective:
    'Deliver an end to end monthly production partnership for Mercado Coffee Bar covering pre production, video production, product photography, and post production so every reel and photograph meets one studio standard.',
};

export const WAITING_COSTS: PainOrGainCard[] = [
  {
    index: '01',
    title: 'Reels Lag Behind Photo Craft',
    detail:
      'While Mercado maintains a consistent visual identity in stills, video clips lack matching camera craft, lighting, opening hooks, and direct visual CTAs.',
    impact: 'Strong photos, weaker video finish',
  },
  {
    index: '02',
    title: 'Poor Reels Output Consistency',
    detail:
      'Without a planned monthly production day, fresh video clips dry up quickly and leave noticeable gaps in visual consistency.',
    impact: 'Uneven visual presence over time',
  },
  {
    index: '03',
    title: 'Unplanned Shoot Days',
    detail:
      'Filming without pre production shot lists, hook scripts, styling coordination, or lighting plots wastes on site hours and misses signature textures.',
    impact: 'Missed hero frames and wasted takes',
  },
  {
    index: '04',
    title: 'Incomplete Post Production',
    detail:
      'Unfinished edits without colour matching, sound design, refined pacing, or clean retouching flatten the atmosphere of Mercado’s drinks and interior.',
    impact: 'Flat final cuts and stills',
  },
];

export const IMMEDIATE_GAINS: PainOrGainCard[] = [
  {
    index: '01',
    title: 'Disciplined Pre Production',
    detail:
      'Every shoot starts with creative concepts, three second opening hooks, CTA framing, prop lists, lighting plots, and time blocked call sheets.',
    impact: 'Zero guesswork on shoot day',
  },
  {
    index: '02',
    title: 'High Quality Video Production',
    detail:
      '12 professionally filmed original reels every month.',
    impact: 'Video matched to photo standards',
  },
  {
    index: '03',
    title: 'Editorial Product Photography',
    detail:
      '10 polished high resolution product stills every month showcasing signature drinks, plated food, desserts, and café atmosphere.',
    impact: 'Crisp menu and showcase library',
  },
  {
    index: '04',
    title: 'Refined Post Production',
    detail:
      'Clean editing, colour matching to Mercado’s existing aesthetic, smooth sound balancing, crisp captions, custom covers, and final photo retouching.',
    impact: 'Ready to publish final files',
  },
];

export const AUDIT_STRENGTHS: string[] = [
  'Consistent, recognizable visual identity and strong photography quality already established across still frames.',
  'Signature dark glasshouse storefront and warm interior at Plot 141, Block 14, Gulistan e Johar.',
  'Extended operating atmosphere from 7:00 AM morning pours through 4:00 AM late night ambience.',
  'Visually rich menu spanning espresso craft, iced lattes, plated dishes, and artisan desserts.',
  'Active digital presence since May 2025 with 9,392 followers ready for cinema grade visual storytelling.',
];

export const AUDIT_LEAKS: AuditComparisonRow[] = [
  {
    area: 'Reels visual quality & hooks',
    assetOrObservation:
      'Video quality does not match photo quality, and reels lack opening hooks as well as clear visual CTAs.',
    leakFixed:
      'Cinema video production matched to Mercado’s photo aesthetic, led by three second hooks and crisp on screen CTAs.',
  },
  {
    area: 'Pre production planning',
    assetOrObservation:
      'Lack of structured scripts, shot lists, hook concepts, and lighting prep ahead of filming slows on site execution.',
    leakFixed:
      'Complete pre production packets locking storyboards, prop styling, lighting plots, and exact shot timing before shoot day.',
  },
  {
    area: 'Product photography volume',
    assetOrObservation:
      'New seasonal drinks, food pairings, and late night tables need steady, studio lit high resolution photo updates.',
    leakFixed:
      'Dedicated monthly product photography delivering 10 polished high resolution product stills every month showcasing signature drinks, plated food, desserts, and café atmosphere.',
  },
  {
    area: 'Post production finishing',
    assetOrObservation:
      'Rough edits lack colour matched grading, layered café sound design, clean motion typography, and refined mastering.',
    leakFixed:
      'Full post production pipeline covering editing, grading, sound design, hook/CTA titles, reel covers, and photo retouching.',
  },
];

export const SERVICE_PRESETS: { id: ServicePresetId; label: string }[] = [
  { id: 'all', label: 'All 4 Stages' },
  { id: 'pre', label: 'Pre Production' },
  { id: 'production', label: 'Production' },
  { id: 'post', label: 'Post Production' },
];

export const GROWTH_SERVICES: GrowthServiceNode[] = [
  {
    id: 'preproduction',
    number: '01',
    title: 'Pre Production',
    shortLabel: 'Pre Prod',
    category: 'pre',
    classification: 'Planning, Hooks & Direction',
    problemSolved:
      'Filming without written hooks, lighting plans, or shot lists leads to slow openings, inconsistent takes, and wasted shoot hours.',
    execution:
      'Creative concepts, opening hook ideas, clear visual CTA notes, shot lists, styling and prop checklists, and shoot schedules.',
    commercialOutcome:
      'Locks every creative detail before shoot day so every visit captures strong, usable visuals smoothly.',
    monthlyPricePkr: 25000,
    deliverableSummary: 'Creative concepts, hook and CTA scripts, shot lists, styling checklists, and shoot schedules',
    orbitAngleDeg: 0,
    orbitRadius: 4.5,
    heightOffset: 0.4,
    accentHex: 0xffca28,
    connections: ['video', 'photo', 'postproduction'],
    chordFreqs: [261.63, 329.63, 392.0, 493.88],
  },
  {
    id: 'video',
    number: '02',
    title: 'Video Production',
    shortLabel: 'Video',
    category: 'production',
    classification: 'On Site Video Capture',
    problemSolved:
      'Reels shot casually cannot match Mercado’s strong still photography lighting, depth, smoothness, or detail.',
    execution:
      'Dedicated monthly on site video shoot with professional lighting and clean audio capture for 12 original vertical reels.',
    commercialOutcome:
      'Produces sharp, rich video covering espresso craft, signature pours, food textures, and warm evening ambience.',
    monthlyPricePkr: 55000,
    deliverableSummary: 'Monthly on site video shoot capturing footage for 12 original vertical reels',
    orbitAngleDeg: 90,
    orbitRadius: 4.5,
    heightOffset: 0.5,
    accentHex: 0xe5c6a0,
    connections: ['preproduction', 'photo', 'postproduction'],
    chordFreqs: [293.66, 349.23, 440.0, 523.25],
  },
  {
    id: 'photo',
    number: '03',
    title: 'Product Photography',
    shortLabel: 'Photography',
    category: 'production',
    classification: 'On Site Editorial Stills',
    problemSolved:
      'New menu additions, seasonal drinks, desserts, and table scenes need continuous high quality commercial stills.',
    execution:
      'Dedicated lighting and tabletop styling delivering 10 polished high resolution product stills every month.',
    commercialOutcome:
      'Supplies crisp, true to colour photography ready for digital showcases, printed menus, and visual displays.',
    monthlyPricePkr: 35000,
    deliverableSummary: 'Monthly on site shoot delivering 10 polished high resolution product stills every month',
    orbitAngleDeg: 180,
    orbitRadius: 4.5,
    heightOffset: -0.15,
    accentHex: 0xd4a373,
    connections: ['preproduction', 'video', 'postproduction'],
    chordFreqs: [329.63, 392.0, 493.88, 587.33],
  },
  {
    id: 'postproduction',
    number: '04',
    title: 'Post Production',
    shortLabel: 'Post Prod',
    category: 'post',
    classification: 'Editing, Colour & Retouching',
    problemSolved:
      'Unfinished cuts and lightly processed photos fail to hold viewer attention or align with Mercado’s existing polished aesthetic.',
    execution:
      'Clean editing, colour matching to Mercado’s visual identity, balanced sound, readable captions, hook and CTA titles, reel covers, and photo retouching.',
    commercialOutcome:
      'Turns unedited captures into cohesive, ready to publish reels and retouched photographs with consistent polish.',
    monthlyPricePkr: 35000,
    deliverableSummary: 'Editing, colour matching, sound balancing, captions, hook and CTA titles, reel covers, and photo retouching',
    orbitAngleDeg: 270,
    orbitRadius: 4.5,
    heightOffset: 0.25,
    accentHex: 0x7ad3be,
    connections: ['video', 'photo', 'preproduction'],
    chordFreqs: [392.0, 493.88, 587.33, 739.99],
  },
];

export const TOTAL_MONTHLY_RETAINER_PKR = GROWTH_SERVICES.reduce(
  (sum, item) => sum + item.monthlyPricePkr,
  0,
);

export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString('en-US')}`;
}

export const BUZZ_PILLARS: PillarCard[] = [
  {
    number: '01',
    title: 'Video Production',
    summary:
      'Polished vertical video bringing movement, warmth, and drink craft up to Mercado’s photo quality.',
    points: [
      'Smooth pour sequences paired with clean close up detail shots.',
      'Welcoming café walkthroughs highlighting the glasshouse space and evening mood.',
    ],
  },
  {
    number: '02',
    title: 'Editorial Product Photography',
    summary:
      '10 polished high resolution product stills every month showcasing signature drinks, plated food, desserts, and café atmosphere.',
    points: [
      'Careful framing checks so every beverage and plate stays true to Mercado’s style.',
      'Balanced, true to colour lighting ready for both digital use and printed menus.',
    ],
  },
  {
    number: '03',
    title: 'Atmosphere & Authentic Sound',
    summary:
      'Natural café sound and warm ambient lighting give every video an unmistakable, inviting feel.',
    points: [
      'Real pour and preparation sounds blended smoothly into each finished reel.',
      'Soft, natural lighting that keeps Mercado’s signature deep tones rich and clean.',
    ],
  },
];

export const SALES_FUNNEL: FunnelStage[] = [
  {
    step: '01',
    stage: 'Pre Production',
    headline: 'Concept, Script & Prep',
    description:
      'Hook ideas, CTA lines, shot list, styling checklist, and shoot schedule finalized with Mercado.',
    example: 'Team approves the monthly video and photo priority list before shoot day.',
  },
  {
    step: '02',
    stage: 'Video Capture',
    headline: 'On Site Video Shoot',
    description:
      'Dedicated filming block capturing 12 original vertical reels across the cafe.',
    example: 'Smooth signature latte pour and warm dusk table scenes captured in one calm session.',
  },
  {
    step: '03',
    stage: 'Photo Capture',
    headline: 'On Site Stills Shoot',
    description:
      'Styled setup capturing hero beverages, desserts, food pairings, and clean tabletop frames.',
    example: '10 polished product stills reviewed on site for framing and finish.',
  },
  {
    step: '04',
    stage: 'Post Production',
    headline: 'Edit, Colour & Deliver',
    description:
      'Clean editing, colour matching, balanced sound, captions, hook and CTA titles, reel covers, and retouching.',
    example: 'Final vertical reels and polished photo folders delivered ready for immediate use.',
  },
];

export const ROADMAP_PHASES: RoadmapPhase[] = [
  {
    phase: 'Phase 01',
    window: 'Months 1 to 2',
    title: 'Consistent Look & Fresh Foundation',
    objective:
      'Establish a smooth monthly shoot rhythm so Mercado’s video reels immediately match its strong still photography.',
    actions: [
      'Align video colours and mood directly with Mercado’s existing visual style.',
      'Introduce clean opening hooks and clear closing CTAs across every reel.',
      'Complete the first two monthly video and product photography shoots.',
    ],
  },
  {
    phase: 'Phase 02',
    window: 'Months 3 to 4',
    title: 'Creative Variety & Steady Output',
    objective:
      'Expand story variety across signature drinks, kitchen prep, desserts, and evening atmosphere with reliable delivery.',
    actions: [
      'Add fresh drink pairings, behind the scenes moments, and plated highlights.',
      'Keep evening and daylight scenes warm, clear, and inviting across every post.',
      'Maintain on schedule monthly turnaround for finished reels and photographs.',
    ],
  },
  {
    phase: 'Phase 03',
    window: 'Months 5 to 6',
    title: 'Seasonal Editions & Visual Library',
    objective:
      'Build a cohesive six month library of ready to use videos and photographs supporting ongoing café launches.',
    actions: [
      'Capture seasonal beverage and dessert features tailored to upcoming menus.',
      'Refresh storefront and evening atmosphere visuals to keep the look current.',
      'Organize all finished reels and retouched photos neatly inside one shared folder.',
    ],
  },
];

export const KPI_MATRIX: KpiRow[] = [
  { category: 'Monthly Video Reels', indicators: '12 edited vertical reels with hooks, CTAs, and covers' },
  { category: 'Product Photography', indicators: '10 polished high resolution product stills every month' },
  { category: 'Pre Production Pack', indicators: 'Scripts, hook lines, shot lists, and shoot schedule' },
  { category: 'Colour Consistency', indicators: 'Cohesive editing matched to Mercado’s existing photo look' },
  { category: 'Sound & Captions', indicators: 'Clean café audio balance, smooth pacing, and clear captions' },
  { category: 'Delivery & Turnaround', indicators: 'First rough cuts in 5 business days; finals neatly organized' },
];

export const CLIENT_RESPONSIBILITIES: string[] = [
  'Priority list of signature drinks, plated dishes, and desserts to capture each month.',
  'Confirmed on site access window at Plot 141, Block 14 during agreed daylight and dusk hours.',
  'Freshly prepared hero drinks and dishes staged for camera timing during shoot windows.',
  'Clean dining tables, spotless glassware, and barista availability for pour sequences.',
  'Existing brand logos, fonts, or reference still photos for exact colour grading calibration.',
  'Single point of contact for timely shot list sign off and post production review feedback.',
];

export const FOOTER_REPLAY_LABEL = 'Replay 3D Entrance';
