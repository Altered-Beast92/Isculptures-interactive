import type { EnquiryRoute } from '../lib/enquiry';

export type Service = { slug: string; published?: string; updated?: string; title: string; description: string; eyebrow: string; intro: string; sections: { title: string; text: string; points?: string[] }[]; cta: string; route?: EnquiryRoute;
  /** Visible H1 when the search title is kept short enough to show in full. */
  heading?: string;
  /** Short, confirmed facts for the page's quick-facts panel. */
  facts?: { label: string; value: string; href?: string }[];
  /** Project slugs and testimonial ids, in display order. */
  work?: string[]; reviews?: string[];
  /** Pages with a short quote form use the landing layout. Their artwork can also be supplied by the page. */
  /** Main photo, from content/work-media.json (`work`) or content/product-media.json (`product`). */
  hero?: { source: 'work' | 'product'; key: string; href: string; caption: string; alt?: string; position?: string };
  /** Price, minimum and lead time, as the owner confirmed them. Shown first in the quick facts. */
  highlights?: Highlight[];
  /** Replaces a related guide's card photo on this page only, keyed by guide slug, when the guide's own
   *  cover would break the page's photo rules. The guide page keeps its cover. */
  guideCovers?: Record<string, { source: 'work' | 'product'; key: string }>;
  /** Optional link below the quote and phone actions. */
  crossLink?: { text: string; href: string };
  /** Examples in display order. `todo` marks a photo still to come: it shows only in development. */
  examples?: ({ work: string; summary?: string; label?: string } | { product: string; summary?: string; label?: string } | { todo: string })[];
  /** Page-specific copy for the short enquiry form. */
  quote?: { heading: string; text: string; prompt: string; dateLabel: string; dateField?: 'eventDate'; quantityLabel: string };
  /** Short questions and answers, shown in place of "Before you get in touch". */
  faq?: { question: string; answer: string; link?: { text: string; href: string } }[] };

/** Send the same prompts to the short and detailed forms without bundling the catalogue. */
export function quickQuoteFor({ slug, route, quote }: Service) {
  if (!route || !quote) return;
  const { prompt, quantityLabel, dateLabel, dateField } = quote;
  return { service: slug, route, prompt, quantityLabel, dateLabel, dateField };
}

/** Custom pieces, as the owner confirmed them in December 2026. */
export type Highlight = {
  icon: 'price' | 'layers' | 'time' | 'compare' | 'delivery' | 'sample' | 'colour' | 'approval' | 'gift';
  label: string;
  value: string;
};
const LEAD_TIME: Highlight = { icon: 'time', label: 'After design approval', value: 'At least 2 weeks' };
const CUSTOM_PRICING: Highlight[] = [
  { icon: 'price', label: 'Custom designs', value: 'From AU$20 each' },
  { icon: 'layers', label: 'Minimum order', value: '10 custom pieces' },
  LEAD_TIME,
];
const FAVOUR_PACKAGING = {
  label: 'Gift packaging',
  value: 'Individual clear gift boxes and ribbon are available. We’ll confirm the packaging and any costs in your quote.',
};
export const services: Service[] = [
  {
    slug: 'wholesale', updated: '2026-12-22', route: 'supply',
    title: 'Bulk 3D printing in Sydney from 10 pieces',
    heading: 'Bulk & wholesale 3D printing',
    description: 'Plan a wholesale order from 10 pieces. Compare two batch sizes and get a free mockup for gifts, collectibles or retail stock. Australia-wide delivery from Sydney.',
    eyebrow: 'BULK & WHOLESALE',
    intro: 'Order custom collectibles or branded merchandise from 10 pieces. Send a sketch, photo or 3D file and compare two quantities in one quote.',
    cta: 'Get a bulk quote',
    crossLink: { text: 'View range, prices and budget calculator', href: '#range' },
    highlights: [
      { icon: 'layers', label: 'Custom batches', value: 'From 10 pieces' },
      { icon: 'compare', label: 'Unit cost', value: 'Compare two quantities' },
      LEAD_TIME,
    ],
    facts: [
      { label: 'Starting point', value: 'An idea, sketch, product photo or 3D file' },
      { label: 'Options', value: 'Logos, colour printing and individual packaging' },
      { label: 'Your quote', value: 'Unit cost, design work, freight and timing' },
    ],
    sections: [
      { title: 'Choose the product', text: 'A retailer might start with a local landmark in miniature. A brand might want its mascot on a desk or a product replica for a launch. Send a reference image, a rough size and where the piece will be displayed.' },
      { title: 'Compare small and large production runs', text: 'Considering 50 pieces or 100? Ask us to price both. Keeping the same design and finish makes it easier to compare the cost per piece. We’ll flag any extra cost for colour variations, boxes and delivery.' },
      { title: 'Approve your first run', text: 'Check the mockup for size, branding and wording. If you want to handle a sample before ordering the batch, we’ll quote it separately and agree on a delivery date with you.' },
    ],
    quote: {
      heading: 'Get a wholesale 3D printing quote',
      text: 'Describe what you need for your shop, brand or event. Add two quantities to compare the cost per piece.',
      prompt: 'For example, a 9 cm mascot with our logo on the base. Please compare 50 and 100 pieces.',
      dateLabel: 'Needed by', quantityLabel: 'Order quantity',
    },
    faq: [
      { question: 'Can we order something outside your catalogue?', answer: 'Yes. Send an original sketch, a photo or a description of your idea with the size, quantity and delivery date. We can also work from your STL, OBJ or 3MF file. We’ll check the design and quote any modelling costs before you commit.' },
      { question: 'Can we get photos for our online shop?', answer: 'Yes. Tell us which pieces you plan to stock and we can provide photos for your store listings.' },
      { question: 'Can we mix products, sizes or colours?', answer: 'Yes. List the quantity for each design, size and colour. Custom batches start at 10 pieces. We’ll confirm how the minimum applies to each design and quote any individual packaging separately.' },
      { question: 'How do I compare the cost of two batch sizes?', answer: 'Use the same design, size and finish for both quantities. Ask for printing, design and freight as separate amounts. Divide the printing cost by the number of pieces, then check the full delivered total against your budget.', link: { text: 'Calculate your budget per piece', href: '#budget' } },
      { question: 'What affects the wholesale price?', answer: 'Size, detail, material and printing time all affect the unit cost. Tell us if you need individual boxes or a particular retail price point so we can suggest a practical size and finish.', link: { text: 'See how bulk pricing works', href: '/guides/what-affects-bulk-3d-printing-cost' } },
      { question: 'Can we reorder when stock runs low?', answer: 'Yes. Give us your previous order reference and any changes. For regular replenishment, share an estimate of how many pieces you’ll need per delivery.', link: { text: 'Plan repeat production', href: '/pages/ongoing-supply' } },
    ],
    reviews: ['google-richard-bailey', 'google-anthony-ngo'],
  },
  {
    slug: 'ongoing-supply', updated: '2026-12-21', route: 'supply',
    title: 'Contract 3D printing for repeat orders',
    heading: 'Contract 3D printing & repeat orders',
    description: 'Need a 3D printing contract manufacturer in Sydney? Review a pilot batch, agree on specifications and schedule repeat deliveries across Australia.',
    eyebrow: 'B2B · ONGOING SUPPLY',
    intro: 'Our outsourced 3D printing service keeps your shop stocked. Check a pilot batch, then schedule repeat deliveries around your sales.',
    cta: 'Get a pilot batch quote',
    highlights: [
      { icon: 'sample', label: 'First run', value: 'Pilot batch' },
      { icon: 'time', label: 'After pilot approval', value: 'Lead time quoted' },
      { icon: 'delivery', label: 'Ongoing supply', value: 'Scheduled deliveries' },
    ],
    facts: [
      { label: 'Planning', value: 'Batch size, annual demand and first delivery' },
      { label: 'Reorders', value: 'Approved file version, material and finish' },
      { label: 'Dispatch', value: 'Delivery dates and freight agreed in writing' },
    ],
    sections: [
      { title: 'Share your forecast', text: 'Tell us how many pieces you need for the first delivery and how often you expect to reorder. If demand changes around a launch or holiday season, include your busiest month so we can check capacity.' },
      { title: 'Sign off the pilot', text: 'We’ll agree on a pilot quantity and the checks that matter for your product. Review the sample for dimensions, colour, surface detail and packaging. The approved version becomes the reference for later runs.' },
      { title: 'Schedule repeat batches', text: 'We’ll put pricing, lead times and delivery arrangements in writing. When a logo, date or file version changes, we’ll confirm the revision with you before the next batch goes to print.' },
    ],
    quote: {
      heading: 'Plan your first delivery',
      text: 'Rough quantities are fine. We’ll check capacity and quote the pilot and repeat batches separately.',
      prompt: 'What product do you need? For example, branded desk figures every month, with a larger run before Christmas.',
      dateLabel: 'First delivery', quantityLabel: 'Pieces per order',
    },
    faq: [
      { question: 'How do I get a quote for outsourced 3D printing?', answer: 'Start with a description of the product. Rough dimensions, a preferred finish and an estimate of annual demand help us check capacity. If you already have a model or sketch, you can attach it.' },
      { question: 'Can we start with one batch?', answer: 'Yes. You can review the pilot before discussing a regular schedule. If you only need a single production run, ask for bulk pricing.', link: { text: 'Compare bulk quantities', href: '/pages/wholesale' } },
      { question: 'How do we keep repeat orders consistent?', answer: 'Agree on the approved sample, file version, material, colour, packaging and acceptance checks. Include your previous order reference with any changes so we can confirm the right version.' },
      { question: 'Do you work with purchase orders or confidentiality agreements?', answer: 'Tell us about purchase orders, supplier onboarding or a proposed NDA before sharing confidential files. We’ll review the requirements with you before accepting the job.' },
    ],
    reviews: ['google-hydrion-admin', 'google-richard-bailey'],
  },
  {
    slug: 'custom-toy-making', published: '2026-12-14', updated: '2026-12-16', route: 'design',
    title: 'Custom toy making & collectibles Sydney',
    heading: 'Custom designer toys & collectibles',
    description: 'Turn original artwork into 3D printed designer toys, mascot figures or tabletop pieces. Order a prototype and a small batch from our Sydney studio.',
    eyebrow: 'TOYS & COLLECTIBLES',
    intro: 'Bring us your character sketch, mascot or game piece. We’ll help you choose a scale, test a prototype and plan a limited run of collectible figures.',
    cta: 'Discuss my design',
    work: ['custom-sculptures-keepsakes'],
    highlights: [
      { icon: 'sample', label: 'First figure', value: 'Prototype by quote' },
      { icon: 'layers', label: 'Production runs', value: 'From 10 pieces' },
      { icon: 'colour', label: 'Finish', value: 'Optional colour printing' },
    ],
    facts: [
      { label: 'Designed for', value: 'Artists, studios, brands and game creators' },
      { label: 'What we make', value: 'Display figures, tabletop pieces & prototypes (ages 14+)' },
      { label: 'Delivery', value: 'Made in Sydney and shipped Australia-wide' },
    ],
    sections: [
      { title: 'Share the character', text: 'Start with a sketch, turnaround sheet or 3D file. Show us which details define the character, from the angle of its ears to the lettering on its base. A front and side view help us understand the shape.' },
      { title: 'Check it at scale', text: 'A tabletop figure needs a clear silhouette at arm’s length. A larger display piece can show finer details. We’ll discuss the pose, base, material and colours, then quote a prototype for you to review.' },
      { title: 'Plan the edition', text: 'Once you approve the design, choose a quantity and decide whether you want colour variants or individual boxes. We’ll confirm production time and freight before the batch starts.' },
    ],
    quote: {
      heading: 'Tell us about your character',
      text: 'Tell us where the piece will be displayed, how tall it should be and how many you have in mind. A rough idea is fine.',
      prompt: 'For example, a 12 cm mascot on a printed base for a limited release. I have sketches and would like a prototype first.',
      dateLabel: 'Target date', quantityLabel: 'Planned batch size',
    },
    faq: [
      { question: 'Are these certified children’s toys?', answer: 'No. We make display collectibles, designer art figures, tabletop pieces and visual prototypes intended for ages 14+ and adult collectors. They are not tested or certified as children’s toys under AS/NZS ISO 8124, so they aren’t suitable for young children.' },
      { question: 'Can I start with a drawing?', answer: 'Yes. A drawing with notes on the pose, colours and finished size helps us estimate the modelling work. If you already have a model, you can send an STL, OBJ or 3MF file for review.' },
      { question: 'Can I order a prototype before a full run?', answer: 'Ask us to quote a prototype separately. You can review the proportions, base and detail at the intended size. Let us know what needs to change before you approve the production run.' },
      { question: 'Can you print my character in colour?', answer: 'Yes. We can print in a single colour or discuss optional multicolour printing. A colour reference helps us check which details will read clearly at your chosen scale.' },
      { question: 'Can you make a figure for my brand or a client?', answer: 'Send original artwork or a design you have permission to reproduce. For an unreleased mascot or collection, discuss any confidentiality requirements with us before sharing the design.' },
      { question: 'Can a retailer reorder an edition?', answer: 'Yes. Supply the approved design reference, colour variations and quantities for each version. We can discuss packaging and repeat batches for your store.', link: { text: 'Explore wholesale supply', href: '/pages/wholesale' } },
    ],
    reviews: ['google-anthony-ngo', 'google-hydrion-admin'],
  },
  {
    slug: 'events-custom-gifts', updated: '2026-12-21', route: 'supply',
    title: 'Corporate event gifts & branded merchandise',
    heading: 'Corporate gifts & event merchandise',
    description: 'Order bulk corporate gifts for a conference, product launch or staff celebration. We make branded event merchandise in Sydney and deliver Australia-wide.',
    eyebrow: 'CORPORATE EVENTS',
    intro: 'Order custom corporate gifts and conference giveaways in your brand colours. We 3D print your logo or a different name on each piece.',
    cta: 'Get a corporate gift quote',
    highlights: CUSTOM_PRICING,
    facts: [
      { label: 'Personalisation', value: 'Logos, guest names and brand colours' },
      { label: 'Packing', value: 'Boxed individually or packed by table' },
      { label: 'Orders of 50 or more', value: 'Allow at least 3 weeks' },
    ],
    sections: [
      { title: 'Choose your conference giveaways', text: 'Turn a campaign mascot into a desk figure, give conference delegates a miniature product or mark a team milestone with a personalised keepsake. A description, photo or sketch is enough to start.' },
      { title: 'Check the branding', text: 'Share your logo, colour references and wording. We’ll show you how they fit on the piece in a design mockup. If every guest gets their own name, we’ll ask for the final spelling before printing.' },
      { title: 'Plan the handover', text: 'Tell us when your venue needs the order and how you’ll hand out the gifts. We can quote individual boxes for a registration desk or sort a batch by table for a seated event.' },
    ],
    quote: {
      heading: 'Plan your corporate event gifts',
      text: 'Describe what you’d like guests to take home. We’ll check pricing and timing for your event.',
      prompt: 'For example, miniature products in our brand colours with a logo on each base.',
      dateLabel: 'Event date', dateField: 'eventDate', quantityLabel: 'Number of gifts',
    },
    reviews: ['google-richard-bailey', 'google-anthony-ngo'],
  },
  {
    slug: 'wedding-bonbonniere', published: '2026-12-08', updated: '2026-12-21', route: 'bulk',
    title: 'Wedding bonbonnieres & custom wedding favours',
    heading: 'Personalised wedding bonbonniere',
    description: 'Personalised wedding bonbonniere made in Sydney with your names and wedding date. Choose boxed roses, heart-shaped boxes or custom wedding favours.',
    eyebrow: 'WEDDING BONBONNIERE',
    intro: 'Give each guest a 3D printed rose, heart-shaped box or custom favour with your names and wedding date.',
    sections: [],
    cta: 'Get a wedding favour quote',
    crossLink: { text: 'Compare rose pack prices', href: '#pack-prices' },
    highlights: [
      { icon: 'gift', label: 'Boxed roses with names', value: 'From AU$11 each' },
      ...CUSTOM_PRICING,
    ],
    facts: [
      { label: 'Names and wording', value: 'Embossed or printed in colour' },
      FAVOUR_PACKAGING,
      { label: 'Delivery', value: 'To you, your venue or your planner' },
    ],
    // The wedding guide's own cover is the baptism favours, and this page shows wedding photos only.
    guideCovers: { 'personalised-wedding-bonbonniere': { source: 'work', key: 'pink-gift-box' } },
    // Keep the memorial rose photo off the wedding page. Link to the pack prices in text.
    hero: { source: 'work', key: 'gift-boxes', href: '/work/personalised-gift-boxes', caption: 'Heart-shaped boxes with your wording' },
    // Wedding photos only. The boxed favours with ribbon photo (event-favours) is left off: every base in it
    // reads "Baptism of", so it sits on the christening page instead. The heart boxes are the main photo.
    examples: [
      { product: 'st-gabriel-icon-bonbonniere', label: 'For a church wedding', summary: 'Saint Gabriel icons boxed with pale blue ribbon, with personalised lettering on each base.' },
      { work: 'personalised-boxed-keepsakes', label: 'For a church wedding', summary: 'Keepsakes in clear boxes, finished with a bow and a gold name tag.' },
    ],
    quote: {
      heading: 'Plan your custom wedding favours',
      text: 'Tell us what you’d like on each favour and if you’d like a box and ribbon. A rough guest count is fine.',
      prompt: 'For example, ivory roses with our names and wedding date, in clear boxes with gold ribbon.',
      dateLabel: 'Wedding date', dateField: 'eventDate', quantityLabel: 'Number of favours',
    },
    faq: [
      { question: 'How many wedding favours should we order?', answer: 'For wedding bonbonniere (also spelt bomboniere), allow one per guest if each favour has a guest’s name. If you choose your own names and wedding date, you could give one per couple or household. Add a few spares and count the bridal party separately. Custom designs start at 10 pieces.', link: { text: 'Work it out with the guest-count maths in our wedding guide', href: '/guides/personalised-wedding-bonbonniere#guest-count-maths' } },
      { question: 'What can you put on them?', answer: 'Your names and wedding date, a short line, or each guest’s name. Names and wording are embossed, raised from the surface as part of the print, or printed in a contrasting colour. Short wording reads best on a small base. Send the exact text, with spelling and capitals as they should appear, and you approve a mockup before anything is printed.' },
      { question: 'How long does it take?', answer: 'Allow at least 2 weeks from design approval to delivery. For 50 or more, allow at least 3 weeks and up to a month. Leave a few days before the wedding to check the favours and hand them to your venue or stylist.' },
      { question: 'Is boxing included?', answer: 'The advertised price for boxed roses includes the clear box and ribbon. For custom favours, ask for individual boxes or packing by table. We’ll confirm your choice and any packaging costs in the quote.', link: { text: 'Delivery and packaging information', href: '/policies/shipping-policy' } },
      { question: 'Do you deliver?', answer: 'We deliver Australia-wide from our Sydney studio, to you, your venue or your planner. If some favours are going to guests who can’t attend, we can pack and send them to individual addresses, with the cost quoted for your order.' },
    ],
    reviews: ['google-fadia-awad', 'google-richard-bailey'],
  },
  {
    slug: 'bonbonniere-custom', updated: '2026-12-21', route: 'bulk',
    title: 'Christening bonbonnieres, baptism & First Holy Communion favours',
    heading: 'Christening, baptism & First Holy Communion bonbonniere',
    description: 'Order personalised christening favours, baptism favours and First Holy Communion keepsakes for your family or parish. Made in Sydney and delivered Australia-wide.',
    eyebrow: 'RELIGIOUS KEEPSAKES',
    intro: 'Choose a 3D printed icon for your family or parish. Personalise your christening or baptism favours with a name or ceremony date.',
    cta: 'Get a bonbonniere quote',
    crossLink: { text: 'Compare coaster pack prices', href: '#pack-prices' },
    sections: [],
    facts: [
      { label: 'Occasions', value: 'Christenings, baptisms, First Holy Communion and parish events' },
      { label: 'Personalisation', value: 'A name, ceremony date or short message, depending on the design' },
      FAVOUR_PACKAGING,
    ],
    highlights: CUSTOM_PRICING,
    hero: { source: 'product', key: 'st-gabriel-icon-bonbonniere', href: '/products/st-gabriel-icon-bonbonniere', caption: 'Saint Gabriel icon with optional gift box' },
    examples: [{ product: 'christening-coaster-bonbonniere', label: 'For a baptism', summary: 'A cross and dove on a 10 cm coaster, with space for a name and date.' }, { work: 'ribbon-finished-event-favours' }, { work: 'personalised-boxed-keepsakes' }, { work: 'commemorative-religious-icons' }],
    quote: {
      heading: 'Plan your personalised favours',
      text: 'Tell us about the occasion and the style you like. We’ll suggest sizes and finishes and confirm timing for your event.',
      prompt: 'For example, First Holy Communion favours with a small cross, a name and the ceremony date.',
      dateLabel: 'Event date', dateField: 'eventDate', quantityLabel: 'Number of favours',
    },
    faq: [
      { question: 'Can you personalise First Holy Communion bonbonnieres?', answer: 'Yes. Choose a saint, icon, cross or another design that matters to your family. We’ll show you how the name and date fit on the piece. You check the wording and approve the design before we print.' },
      { question: 'Can we order favours for a parish or church event?', answer: 'Yes. Tell us roughly how many people are taking part and if each piece needs a different name. For christening or baptism bomboniere, we can also discuss separate keepsakes for parents or godparents.' },
      { question: 'What comes with a boxed set?', answer: 'Boxed icon sets include individual clear boxes and ribbon at the listed boxed price. For a custom order, tell us how you’d like the favours presented. We’ll confirm any packaging and freight costs in your quote.', link: { text: 'Delivery and packaging information', href: '/policies/shipping-policy' } },
      { question: 'When should we order?', answer: 'Allow at least 2 weeks after design approval. For 50 or more pieces, allow at least 3 weeks and up to a month. Tell us when and where you need the favours delivered so we can check the timing.' },
    ],
    reviews: ['google-fadia-awad', 'google-john', 'judgeme-anthony-j'],
  },
  {
    slug: 'trophies-awards', published: '2026-11-29', updated: '2026-12-21', route: 'supply',
    title: 'Custom trophies & corporate awards in Sydney',
    heading: 'Custom corporate awards & trophies',
    description: 'Order custom trophies in bulk for your company or club. We 3D print corporate awards in Sydney with your logo and each winner’s name. Australia-wide delivery.',
    eyebrow: 'AWARDS & TROPHIES',
    intro: 'We 3D print matching sets of custom trophies for companies and clubs. Add your logo, each winner’s name and their award category.',
    cta: 'Get an awards quote',
    highlights: CUSTOM_PRICING,
    facts: [
      { label: 'Personalisation', value: 'Embossed lettering or colour printing' },
      { label: 'Orders of 50 or more', value: 'Allow at least 3 weeks' },
    ],
    hero: { source: 'work', key: 'presentation-trophies', href: '/work/presentation-trophies', caption: 'Gold presentation trophies, printed and finished as one set', position: '50% 12%' },
    sections: [
      { title: 'Share your presentation date', text: 'Tell us when and where you need the awards delivered. We’ll work back from that date to check how long you have to confirm winners, sign off the design and allow for printing.' },
      { title: 'Personalise each award', text: 'Send your logo, colours and category list. We’ll show you how the lettering fits and confirm the spelling of the names before printing. If the winners are still undecided, we can start with the categories and quantities.' },
      { title: 'Plan for next year', text: 'For annual awards we can keep the approved design on file. Update the winners, categories or year while keeping the shape and finish consistent with the previous set.' },
    ],
    quote: {
      heading: 'Get a quote for custom trophies',
      text: 'Tell us about your presentation. We can quote from categories and quantities while you decide on winners.',
      prompt: 'For example, gold trophies with our logo for three categories. We’ll send names later.',
      dateLabel: 'Presentation date', dateField: 'eventDate', quantityLabel: 'Number of awards',
    },
    reviews: ['google-caleb-avery'],
  },
  { slug: 'about', updated: '2026-12-14', title: 'About Impeccable Sculptures, a Sydney 3D printing studio', description: 'Meet our Sydney 3D printing studio. We make custom sculptures, gifts, toys, awards and event favours, with wholesale and repeat orders across Australia.', eyebrow: 'ABOUT US', intro: 'We’re a Sydney studio making custom 3D printed keepsakes, event favours, gifts and orders for businesses.', sections: [
    { title: 'What we make', text: 'We print custom sculptures, collectibles, awards, corporate gifts, religious keepsakes and bonbonniere. For shops and brands, we can plan a first batch or an ongoing supply of stock.' },
    { title: 'Talk to us directly', text: 'Email info@isculptures.com.au or call 0437 383 684. For a useful quote, tell us what you’re making, how many you need and when you need them.' },
    { title: 'After a single piece?', text: 'Our catalogue statues and icons are sold one at a time through our Etsy shop. For anything custom, send us your idea.' }
  ], cta: 'Get in touch', heading: 'About Impeccable Sculptures',
  facts: [{ label: 'Studio', value: 'Sydney, Australia' }, { label: 'Email', value: 'info@isculptures.com.au', href: 'mailto:info@isculptures.com.au' }, { label: 'Phone', value: '0437 383 684', href: 'tel:+61437383684' }, { label: 'Delivery', value: 'Australia-wide' }],
  work: ['custom-sculptures-keepsakes', 'commemorative-religious-icons', 'personalised-boxed-keepsakes'], reviews: ['judgeme-elias-el-tarraf', 'google-fadia-awad', 'google-hydrion-admin'] }
];
