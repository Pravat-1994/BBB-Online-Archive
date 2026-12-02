// Realistic SAMPLE data for the Online Archive while Decisions flows are being built.
// Every company, product and case below is fictional. Generation is seeded so the
// same cases (ids, dates, text) appear on every load, which keeps deep links stable.
//
// TODO(Decisions): delete this file once caseService / reportService call real flows.
import type {
  CaseDocumentKind,
  CaseSection,
  Footnote,
  MonthlyReport,
  OACase,
  Program,
  ProgramCode,
} from './types'

export const PROGRAMS: Program[] = [
  { code: 'NAD', name: 'National Advertising Division (NAD)' },
  { code: 'CARU', name: "Children's Advertising Review Unit (CARU)" },
  { code: 'DSSRC', name: 'Direct Selling Self-Regulatory Council (DSSRC)' },
  { code: 'DAAP', name: 'Digital Advertising Accountability Program (DAAP)' },
  { code: 'NARB', name: 'National Advertising Review Board (NARB)' },
]

export const CASE_TYPES = ['Competitor Challenge', 'Monitoring', 'Compliance', 'Appeal', 'Inquiry']

export const ISSUES = [
  'Health & Safety Claims',
  'Performance Claims',
  'Comparative Claims',
  'Pricing Claims',
  'Environmental Claims',
  'Endorsements & Testimonials',
  'Influencer Disclosures',
  'Promotional/Sales Claims',
  'Superiority Claims',
  'Made in USA Claims',
  'Online Privacy',
  "Children's Advertising",
]

export const INDUSTRIES = [
  'Appliances',
  'Health/Health Aids',
  'Food & Beverage',
  'Telecommunications',
  'Personal Care',
  'Household Products',
  'Toys & Games',
  'Financial Services',
  'Automotive',
  'Apparel',
  'Software & Apps',
  'Pet Products',
]

export const DISPOSITIONS = [
  'Administratively Closed on Consent of Parties',
  'Modified/Discontinued',
  'Substantiated',
  'Substantiated in Part; Modified/Discontinued in Part',
  'Referred to Government Agency',
  'Compliance Achieved',
  'Appeal Affirmed',
]

interface ProductSeed {
  industry: string
  productType: string
  /** Fictional companies that compete in this industry (advertisers and challengers). */
  companies: string[]
  names: string[]
  /** Issue types that typically come up for this industry. */
  issues: string[]
  /** Express claims typical of the industry; {p} is the product name. */
  claims: string[]
}

const PRODUCTS: ProductSeed[] = [
  { industry: 'Health/Health Aids', productType: 'Dietary Supplements', companies: ['Rivendell Technologies', 'Clearbrook Pharma', 'Summit Nutrition LLC', 'Pinecrest Labs', 'Glenhaven Health'],
    names: ['Liquid Nighttime Multimineral', 'Magnesium Calm Adult', 'Immune Defense Gummies', 'Joint Flex Plus', 'Daily Probiotic 50B', 'Allergy Relief 24HR'],
    issues: ['Health & Safety Claims', 'Performance Claims', 'Endorsements & Testimonials', 'Superiority Claims'],
    claims: ['Clinically proven to support restful sleep', 'Doctor recommended formula', '#1 pharmacist-recommended brand', 'Absorbs 3x faster than tablets', 'Supports immune health in just 7 days', 'No artificial ingredients'] },
  { industry: 'Appliances', productType: 'Appliances', companies: ['Gandalf Appliances, Inc.', 'Aurora Kitchenware', 'Lumenfield Home', 'Marblehead Home Co.'],
    names: ['QuietWash Dishwasher', 'AirPure HEPA Purifier', 'FrostFree Refrigerator', 'SteamPro Iron', 'TurboBlend Blender'],
    issues: ['Performance Claims', 'Comparative Claims', 'Environmental Claims', 'Superiority Claims'],
    claims: ['Removes 99.97% of airborne allergens', 'Quietest dishwasher in America', 'Uses 40% less energy than the leading brand', 'Lasts twice as long as the competition', 'Energy saving certified'] },
  { industry: 'Food & Beverage', productType: 'Food & Beverage', companies: ['Harborline Foods Co.', 'Oakridge Dairy', 'Brightwater Beverages', 'Redfern Snacks'],
    names: ['Aged Cheddar Cheese', 'Greek Yogurt', 'Zero Sugar Sparkling Water', 'Protein Crunch Bars', 'Cold Brew Concentrate', 'Plant-Based Burger', 'Fresh Mozzarella'],
    issues: ['Health & Safety Claims', 'Comparative Claims', 'Promotional/Sales Claims', 'Made in USA Claims'],
    claims: ['Real cheese made with milk from local farms', '20g of protein per serving', 'America’s favorite yogurt', 'Tastes better than the leading brand', 'All natural with no preservatives', 'Twice the protein of regular yogurt'] },
  { industry: 'Telecommunications', productType: 'Wireless Service', companies: ['Bluepeak Wireless', 'Northgate Mobile, Inc.', 'Crestline Communications'],
    names: ['5G Unlimited Plan', 'Home Internet Max', 'Family Share Plan', 'Fiber Gigabit Service'],
    issues: ['Pricing Claims', 'Performance Claims', 'Comparative Claims', 'Superiority Claims'],
    claims: ['America’s most reliable 5G network', 'Unlimited data with no hidden fees', 'Fastest home internet in the nation', 'Save $500 when you switch', 'Best coverage in 9 out of 10 cities'] },
  { industry: 'Personal Care', productType: 'Personal Care', companies: ['Copperleaf Cosmetics', 'Willowmere Personal Care', 'Fernhill Naturals'],
    names: ['Hydra Repair Shampoo', 'Clinical Strength Deodorant', 'Whitening Toothpaste', 'Anti-Aging Night Serum'],
    issues: ['Performance Claims', 'Endorsements & Testimonials', 'Influencer Disclosures', 'Environmental Claims'],
    claims: ['Visibly reduces wrinkles in 4 weeks', 'Dermatologist recommended', '72-hour sweat protection', 'Whiter teeth in 3 days', 'Clean, cruelty-free formula'] },
  { industry: 'Household Products', productType: 'Household Products', companies: ['Lumenfield Home', 'Fernhill Naturals', 'Brightline Brands'],
    names: ['Ultra Odor Eliminator', 'EcoClean Laundry Pods', 'Triple Action Disinfectant', 'Max Strength Paper Towels'],
    issues: ['Environmental Claims', 'Performance Claims', 'Health & Safety Claims', 'Comparative Claims'],
    claims: ['Kills 99.9% of viruses and bacteria', 'Plant-based and biodegradable', 'Twice as absorbent as the leading brand', 'Eliminates odors for 30 days'] },
  { industry: 'Toys & Games', productType: 'Toys', companies: ['Kestrel Toys, Inc.', 'Galaxy Playthings', 'Bright Minds Learning'],
    names: ['Build-A-Bot Kit', 'Galaxy Racers Playset', 'Learning Tablet Jr.', 'Mega Brick Castle'],
    issues: ["Children's Advertising", 'Influencer Disclosures', 'Online Privacy', 'Performance Claims'],
    claims: ['Builds STEM skills while kids play', 'Race cars really fly off the ramp', 'Teacher approved learning app', 'Collect all 12 racers'] },
  { industry: 'Financial Services', productType: 'Financial Services', companies: ['Silverline Financial', 'Harbor Trust Bank', 'Keystone Credit Union'],
    names: ['Cash Back Rewards Card', 'No-Fee Checking', 'Instant Credit Score App'],
    issues: ['Pricing Claims', 'Promotional/Sales Claims', 'Online Privacy', 'Superiority Claims'],
    claims: ['Earn unlimited 2% cash back', 'No fees, ever', 'Check your score without hurting your credit', 'Rated #1 for customer satisfaction'] },
  { industry: 'Automotive', productType: 'Automotive', companies: ['Ironvale Motors', 'Ridgeway Tire Co.', 'Summit Auto Group'],
    names: ['All-Season Radial Tires', 'Synthetic Motor Oil', 'Hybrid SUV Lease Offer'],
    issues: ['Performance Claims', 'Pricing Claims', 'Comparative Claims', 'Environmental Claims'],
    claims: ['Stops 20 feet shorter on wet roads', 'Best-in-class fuel economy', 'Lease for $299 a month', 'Protects engines for 15,000 miles'] },
  { industry: 'Apparel', productType: 'Apparel', companies: ['Tidewater Apparel', 'Northfield Outfitters', 'Copper Creek Denim'],
    names: ['Performance Running Shoes', 'Recycled Fleece Jacket', 'Made in USA Denim'],
    issues: ['Made in USA Claims', 'Environmental Claims', 'Performance Claims', 'Influencer Disclosures'],
    claims: ['Made in the USA', 'Made from 100% recycled bottles', 'Run faster with less effort', 'Worn by pro athletes'] },
  { industry: 'Software & Apps', productType: 'Software', companies: ['Stonebridge Software', 'Rivendell Technologies', 'Clearpath Apps'],
    names: ['Privacy Shield VPN', 'Kids Learning App', 'Cloud Backup Pro'],
    issues: ['Online Privacy', "Children's Advertising", 'Performance Claims', 'Pricing Claims'],
    claims: ['Military-grade encryption', 'We never sell your data', 'Free for the first year', 'Proven to raise reading scores'] },
  { industry: 'Pet Products', productType: 'Pet Products', companies: ['Meadowlark Pet Supply', 'Happy Tails Co.', 'Oakridge Pet Nutrition'],
    names: ['Grain-Free Dog Food', 'Clumping Cat Litter', 'Dental Chews for Dogs'],
    issues: ['Health & Safety Claims', 'Performance Claims', 'Superiority Claims', 'Endorsements & Testimonials'],
    claims: ['Veterinarian recommended', 'Reduces tartar buildup by 70%', '99% dust free', 'Made with real chicken as the first ingredient'] },
]

// Small seeded PRNG (mulberry32) so the archive is identical on every load.
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(r: () => number, arr: T[]): T {
  return arr[Math.floor(r() * arr.length)]
}

function pickSome<T>(r: () => number, arr: T[], min: number, max: number): T[] {
  const n = min + Math.floor(r() * (max - min + 1))
  const copy = [...arr]
  const out: T[] = []
  while (out.length < n && copy.length) out.push(copy.splice(Math.floor(r() * copy.length), 1)[0])
  return out
}

function iso(d: Date) {
  return d.toISOString().slice(0, 10)
}

function buildSections(c: Pick<OACase, 'advertiser' | 'challenger' | 'product' | 'issues' | 'disposition' | 'program' | 'caseType'>, claims: string[], r: () => number): { sections: CaseSection[]; footnotes: Footnote[] } {
  const prog = c.program
  const claim = c.issues[0].replace(' Claims', '').toLowerCase().replace('usa', 'USA')
  const isMonitoring = c.caseType === 'Monitoring' || c.caseType === 'Inquiry'
  const opener = isMonitoring
    ? `${prog} opened this inquiry as part of its routine monitoring of national advertising`
    : `${c.challenger} challenged advertising claims made by ${c.advertiser}`
  const footnotes: Footnote[] = [
    { n: 1, text: `${prog} Case #${Math.floor(5000 + r() * 2500)} (${2018 + Math.floor(r() * 7)}). Cited for the standard applied to ${claim} claims.` },
    { n: 2, text: `The advertiser stated that it would comply with ${prog}'s recommendations. Advertiser's Statement, on file with ${prog}.` },
    { n: 3, text: `See BBB National Programs Procedures, Section 2.2(B)(i), on the reasonable-basis standard.` },
  ]
  const sections: CaseSection[] = [
    {
      id: 'final-decision',
      title: 'Final Decision',
      blocks: [
        { type: 'ul', items: [
          c.disposition.startsWith('Substantiated') && !c.disposition.includes('Part')
            ? `${prog} determined that ${c.advertiser} provided a reasonable basis for its ${claim} claims for the ${c.product}.`
            : `${prog} recommended that ${c.advertiser} discontinue or modify certain ${claim} claims for its ${c.product}.`,
          c.disposition.includes('Part')
            ? `${prog} found that the advertiser provided a reasonable basis for some, but not all, of the challenged claims.`
            : `Disposition: ${c.disposition}.`,
          `The advertiser stated that it will comply with ${prog}'s recommendations.[^2]`,
        ] },
      ],
    },
    {
      id: 'basis-of-inquiry',
      title: 'Basis of Inquiry',
      blocks: [
        { type: 'p', text: `${opener}. The claims at issue appeared in national television spots, on product packaging, on the advertiser's website, and across the advertiser's social media channels.` },
        { type: 'p', text: `Consistent with prior cases, ${prog} noted that an advertiser must possess a reasonable basis for its claims at the time they are made, and that the burden shifts to the challenger only once that reasonable basis has been established.[^1] The disposition of this matter was: ${c.disposition}.` },
      ],
      subsections: [
        { id: 'express-claims', title: 'A. Express Claims', blocks: [
          { type: 'p', text: `The following express claims were reviewed:` },
          { type: 'ul', items: claims.map((x) => `“${x}”`) },
        ] },
        { id: 'implied-claims', title: 'B. Implied Claims', blocks: [
          { type: 'p', text: `${c.challenger === c.advertiser ? prog : c.challenger} argued that, taken together, the advertising conveyed the implied message that the ${c.product} is superior to all competing products for every consumer. ${prog} agreed that a reasonable consumer could take away that message.` },
        ] },
        { id: 'packaging-claims', title: 'C. Packaging Claims', blocks: [
          { type: 'p', text: `On-pack statements were reviewed in the context of the full label, including disclosures and qualifying language, consistent with how consumers encounter them at the point of sale.` },
        ] },
        { id: 'social-media-claims', title: 'D. Social Media Claims', blocks: [
          { type: 'p', text: `${prog} also reviewed influencer posts and paid social content. Material connections between the advertiser and endorsers must be clearly and conspicuously disclosed.[^3]` },
        ] },
      ],
    },
    {
      id: 'decision',
      title: 'Decision',
      blocks: [
        { type: 'p', text: `After reviewing the evidence in the record, including consumer perception testing and the parties' clinical submissions, ${prog} determined that the evidence was a good fit for some of the claims but did not support the broader messages conveyed.` },
      ],
      subsections: [
        { id: 'reliability-of-testing', title: 'Reliability of Testing', blocks: [
          { type: 'p', text: `${prog} examined whether the testing was conducted on the product as sold, whether the sample size was adequate, and whether results were statistically significant and meaningful to consumers.` },
        ] },
        { id: 'fit-of-evidence', title: 'Fit of the Evidence to the Claims', blocks: [
          { type: 'p', text: `Although the studies demonstrated a measurable benefit, they did not support the unqualified "${claim}" message, which ${prog} recommended be discontinued or modified to reflect the actual results achieved.` },
        ] },
      ],
    },
    {
      id: 'conclusion',
      title: 'Conclusion',
      blocks: [
        { type: 'p', text: `${prog} recommended that ${c.advertiser} discontinue or modify the challenged claims as described above. Nothing in this decision precludes the advertiser from making accurately qualified claims that are supported by competent and reliable evidence.` },
      ],
      subsections: [
        { id: 'advertisers-statement', title: "Advertiser's Statement", blocks: [
          { type: 'p', text: `"${c.advertiser} is a strong supporter of industry self-regulation and, although it respectfully disagrees with certain of ${prog}'s findings, will take ${prog}'s recommendations into account in future advertising."` },
        ] },
      ],
    },
  ]
  return { sections, footnotes }
}

function makeCase(i: number): OACase {
  const r = rng(1000 + i)
  let seed = pick(r, PRODUCTS)
  let product = pick(r, seed.names)
  let advertiser = pick(r, seed.companies)
  let challenger = pick(r, seed.companies.filter((c) => c !== advertiser))
  const kidsIndustry = ['Toys & Games', 'Food & Beverage', 'Software & Apps'].includes(seed.industry)
  let program: ProgramCode = r() < 0.55 ? 'NAD' : (pick(r, ['CARU', 'CARU', 'DSSRC', 'DAAP', 'NARB']) as ProgramCode)
  // CARU only reviews advertising aimed at children.
  if (program === 'CARU' && !kidsIndustry) program = pick(r, ['NAD', 'DAAP', 'DSSRC']) as ProgramCode
  if (seed.industry === 'Toys & Games' && r() < 0.7) program = 'CARU'
  let caseType = program === 'NARB' ? 'Appeal' : pick(r, CASE_TYPES.filter((t) => t !== 'Appeal'))
  if (caseType === 'Monitoring' || caseType === 'Inquiry') challenger = `${program} Monitoring`
  // Spread dates from 2019 to Nov 2026, newest first by index.
  const start = Date.UTC(2026, 10, 20)
  const daysBack = Math.floor(i * 11.6 + r() * 9)
  let date = iso(new Date(start - daysBack * 86400000))
  let issues = pickSome(r, seed.issues, 1, 3)
  if (program === 'CARU' && !issues.includes("Children's Advertising")) issues = ["Children's Advertising", ...issues.slice(0, 2)]
  let disposition =
    caseType === 'Appeal' ? pick(r, ['Appeal Affirmed', 'Modified/Discontinued'])
    : caseType === 'Compliance' ? pick(r, ['Compliance Achieved', 'Referred to Government Agency'])
    : pick(r, DISPOSITIONS.filter((d) => d !== 'Appeal Affirmed' && d !== 'Compliance Achieved'))
  let title = `${advertiser.replace(/,? (Inc\.|LLC|Co\.)$/, '')} ${product}`
  let forceAllDocs = false
  let caseNumber = String(7400 - i * 3 - Math.floor(r() * 3))

  // Case #7239 reproduces the case shown throughout the P3 mockups.
  if (i === 7) {
    seed = PRODUCTS[0]
    product = 'Liquid Nighttime Multimineral'
    title = 'Liquid Nighttime Multimineral, Extra Strength Nighttime Multimineral, and Kids Liquid Nighttime Multimineral, Magnesium Calm Adult'
    advertiser = 'Rivendell Technologies'
    challenger = 'Gandalf Appliances, Inc.'
    program = 'NAD'
    caseType = 'Competitor Challenge'
    date = '2026-07-20'
    issues = ['Health & Safety Claims', 'Performance Claims']
    disposition = 'Administratively Closed on Consent of Parties'
    caseNumber = '7239'
    forceAllDocs = true
  }

  const documents: CaseDocumentKind[] = ['Case Report']
  if (forceAllDocs || r() < 0.8) documents.unshift('Press Release')
  if (forceAllDocs || r() < 0.75) documents.push('Abstract')

  const base = { advertiser, challenger, product, issues, disposition, program, caseType }
  const claims = pickSome(r, seed.claims, 2, 4)
  const { sections, footnotes } = buildSections(base, claims, r)
  const claim = issues[0].replace(' Claims', '').toLowerCase().replace('usa', 'USA')

  return {
    id: caseNumber,
    caseNumber,
    program,
    date,
    title,
    advertiser,
    challenger,
    product,
    productType: seed.productType,
    industry: seed.industry,
    caseType,
    issues,
    disposition,
    documents,
    keyTakeaways: [
      `In a ${program} proceeding, the advertiser must establish a reasonable basis for its claims before the burden shifts to the challenger to overcome the advertiser's evidence.`,
      `Where products and markets change quickly, advertisers must regularly re-examine ${claim} claims to make certain the underlying data is current and the claims remain truthful and accurate.`,
      ...(r() < 0.5 ? [`Qualifying language must be clear and conspicuous and must not contradict the main claim.`] : []),
    ],
    sections,
    footnotes,
    pressRelease: [
      `New York, NY - ${new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })} - The ${PROGRAMS.find((p) => p.code === program)!.name} of BBB National Programs has ${disposition.startsWith('Substantiated') ? 'found that' : 'recommended that'} ${advertiser} ${disposition.startsWith('Substantiated') ? 'can support' : 'discontinue or modify'} certain ${claim} claims for its ${product}.`,
      `The claims were ${caseType === 'Competitor Challenge' ? `challenged by ${challenger}` : `reviewed as part of ${program}'s routine monitoring program`}. Following its review, ${program} determined the matter should be resolved as: ${disposition}.`,
      `In its advertiser's statement, ${advertiser} said it "supports the self-regulatory process" and will take ${program}'s recommendations into account in future advertising.`,
    ],
    abstract: [
      `${caseType}. ${program} reviewed ${issues.join(', ').toLowerCase()} for ${advertiser}'s ${product}. Disposition: ${disposition}.`,
      `Key issues: reasonable basis; fit of the evidence to the claims; net impression of the advertising; disclosure of material connections.`,
    ],
    relatedIds: [],
    pdfUrl: `#/cases/${caseNumber}/pdf`,
  }
}

function buildCases(): OACase[] {
  const cases = Array.from({ length: 240 }, (_, i) => makeCase(i))
  // Related cases: same advertiser, product type or primary issue.
  for (const c of cases) {
    c.relatedIds = cases
      .filter((o) => o.id !== c.id && (o.advertiser === c.advertiser || o.industry === c.industry && o.issues[0] === c.issues[0]))
      .slice(0, 6)
      .map((o) => o.id)
  }
  return cases
}

export const SAMPLE_CASES: OACase[] = buildCases()

export const ADVERTISERS = [...new Set(SAMPLE_CASES.map((c) => c.advertiser))].sort()
export const CHALLENGERS = [...new Set(SAMPLE_CASES.map((c) => c.challenger))].sort()

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

function buildReports(): MonthlyReport[] {
  const out: MonthlyReport[] = []
  // Published through October 2026 (the November report publishes in early December).
  for (let y = 2026; y >= 2022; y--) {
    const last = y === 2026 ? 9 : 11
    for (let m = last; m >= 0; m--) {
      out.push({
        id: `${y}-${String(m + 1).padStart(2, '0')}`,
        year: y,
        month: m + 1,
        title: `${MONTHS[m]} ${y} Monthly Case Report`,
        pdfUrl: `#/monthly-reports/${y}-${String(m + 1).padStart(2, '0')}`,
        publishedOn: iso(new Date(Date.UTC(m === 11 ? y + 1 : y, (m + 1) % 12, 5))),
      })
    }
  }
  return out
}

export const SAMPLE_REPORTS: MonthlyReport[] = buildReports()

/** Platform-wide bookmark counts, used for the "Most popular" sort (BRD §2.1). */
export const SAMPLE_POPULARITY: Record<string, number> = Object.fromEntries(
  SAMPLE_CASES.map((c, i) => [c.id, Math.floor(rng(9000 + i)() * 140)]),
)
