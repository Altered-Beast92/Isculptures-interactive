export type Service = { slug: string; published?: string; updated?: string; title: string; description: string; eyebrow: string; intro: string; sections: { title: string; text: string; points?: string[] }[]; cta: string; route?: string;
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
  /** A small link under the heading, for visitors who landed on the wrong page. */
  crossLink?: { text: string; href: string };
  /** Examples in display order. `todo` marks a photo still to come: it shows only in development. */
  examples?: ({ work: string; summary?: string; label?: string } | { product: string; summary?: string; label?: string } | { todo: string })[];
  /** Page-specific copy for the short enquiry form. */
  quote?: { heading: string; text: string; prompt: string; dateLabel: string; quantityLabel: string };
  /** Short questions and answers, shown in place of "Before you get in touch". */
  faq?: { question: string; answer: string; link?: { text: string; href: string } }[] };
/** Custom pieces, as the owner confirmed them in December 2026. */
export type Highlight = {
  icon: 'price' | 'layers' | 'time' | 'compare' | 'delivery' | 'sample' | 'colour' | 'approval' | 'gift';
  label: string;
  value: string;
};
const CUSTOM_PRICING: Highlight[] = [
  { icon: 'price', label: 'Custom designs', value: 'From AU$20 each' },
  { icon: 'layers', label: 'Minimum order', value: '10 custom pieces' },
  { icon: 'time', label: 'After design approval', value: 'Allow 2 weeks' },
];
export const services: Service[] = [
  {
    slug: 'wholesale', updated: '2026-12-14', route: 'supply',
    title: 'Bulk & wholesale 3D printing Sydney',
    heading: 'Bulk & wholesale 3D printing',
    description: 'Sydney bulk 3D printing for brands, retailers and wholesalers. Compare two quantities for custom gifts, collectibles, souvenirs and more, delivered Australia-wide.',
    eyebrow: 'BULK & WHOLESALE',
    intro: 'Turn your design into retail stock, branded merchandise or event keepsakes. Our Sydney studio prints custom batches for businesses, retailers and wholesalers across Australia.',
    cta: 'Get a bulk quote',
    crossLink: { text: 'Explore what we print', href: '#range' },
    highlights: [
      { icon: 'layers', label: 'Custom batches', value: 'From 10 pieces' },
      { icon: 'compare', label: 'Price per piece', value: 'Compare two quantities' },
      { icon: 'delivery', label: 'Printed in Sydney', value: 'Australia-wide delivery' },
    ],
    facts: [
      { label: 'Starting point', value: 'Sketch, product photo or 3D file' },
      { label: 'Options', value: 'Logos, colour printing and individual packaging' },
      { label: 'Your quote', value: 'Unit cost, design work, freight and timing' },
    ],
    sections: [
      { title: 'Choose the product', text: 'A retailer might start with a local landmark in miniature. A brand might want its mascot on a desk or a product replica for a launch. Send a reference image, a rough size and where the piece will be displayed.' },
      { title: 'Compare order sizes', text: 'Considering 50 pieces or 100? Ask us to price both. Keeping the same design and finish makes it easier to compare the cost per piece. We’ll flag any extra cost for colour variations, boxes and delivery.' },
      { title: 'Approve your first run', text: 'Check the mockup for size, branding and wording. If you want to handle a sample before ordering the batch, we’ll quote it separately and agree on a delivery date with you.' },
    ],
    quote: {
      heading: 'Get a wholesale quote',
      text: 'Tell us what you need for your shop, brand or event. Enter two quantities to compare unit prices. We’ll include a free design mockup with your quote.',
      prompt: 'What’s the product, rough size and finish? For example, a 9 cm mascot with our logo, priced at 50 and 100 pieces.',
      dateLabel: 'Needed by', quantityLabel: 'Order quantity',
    },
    faq: [
      { question: 'Can we order something outside your catalogue?', answer: 'Yes. Send an original sketch, a photo or a description of your idea with the size, quantity and delivery date. We can also work from your STL, OBJ or 3MF file. We’ll check the design and quote any modelling costs before you commit.' },
      { question: 'Can we get photos for our online shop?', answer: 'Yes. Tell us which pieces you plan to stock and we can provide photos for your store listings.' },
      { question: 'Can we mix products, sizes or colours?', answer: 'Yes. List the quantity for each design, size and colour. Custom batches start at 10 pieces. We’ll confirm how the minimum applies to each design and quote any individual packaging separately.' },
      { question: 'What affects the wholesale price?', answer: 'Size, detail, material and printing time all affect the unit cost. Tell us if you need individual boxes or a particular retail price point so we can suggest a practical size and finish.', link: { text: 'See how bulk pricing works', href: '/guides/what-affects-bulk-3d-printing-cost' } },
      { question: 'Can we reorder when stock runs low?', answer: 'Yes. Give us your previous order reference and any changes. For regular replenishment, share an estimate of how many pieces you’ll need per delivery.', link: { text: 'Plan repeat production', href: '/pages/ongoing-supply' } },
    ],
    reviews: ['google-richard-bailey', 'google-anthony-ngo'],
  },
  {
    slug: 'ongoing-supply', updated: '2026-12-14', route: 'supply',
    title: 'Contract 3D printing & ongoing supply',
    heading: 'Contract 3D printing & repeat orders',
    description: 'Outsource repeat 3D printing to our Sydney studio. Start with a pilot batch, agree on specifications and plan deliveries across Australia.',
    eyebrow: 'B2B · ONGOING SUPPLY',
    intro: 'Need the same product month after month? Approve a pilot batch, agree on the details and plan regular deliveries from our Sydney studio.',
    cta: 'Get a pilot quote',
    crossLink: { text: 'Just one run? Compare bulk quantities', href: '/pages/wholesale' },
    highlights: [
      { icon: 'sample', label: 'First run', value: 'Pilot batch' },
      { icon: 'approval', label: 'Repeat orders', value: 'Agreed specifications' },
      { icon: 'delivery', label: 'Ongoing supply', value: 'Scheduled deliveries' },
    ],
    facts: [
      { label: 'Planning', value: 'Batch size, annual demand and first delivery' },
      { label: 'Reorders', value: 'Approved file version, material and finish' },
      { label: 'Dispatch', value: 'From Sydney to destinations across Australia' },
    ],
    sections: [
      { title: 'Share your forecast', text: 'Tell us how many pieces you need for the first delivery and how often you expect to reorder. If demand changes around a launch or holiday season, include your busiest month so we can check capacity.' },
      { title: 'Sign off the pilot', text: 'We’ll agree on a pilot quantity and the checks that matter for your product. Review the sample for dimensions, colour, surface detail and packaging. The approved version becomes the reference for later runs.' },
      { title: 'Schedule repeat batches', text: 'We’ll put pricing, lead times and delivery arrangements in writing. When a logo, date or file version changes, we’ll confirm the revision with you before the next batch goes to print.' },
    ],
    quote: {
      heading: 'Plan your first delivery',
      text: 'Rough figures are enough to start. We’ll check capacity and quote the pilot and repeat batches separately.',
      prompt: 'What are you making and how often will you need it? Include any seasonal peaks or checks needed before approval.',
      dateLabel: 'First delivery', quantityLabel: 'Pieces per order',
    },
    faq: [
      { question: 'What do you need to quote outsourced 3D printing?', answer: 'Send the current model or a dimensioned sketch, your preferred finish and the quantity per order. A rough annual forecast helps us check whether the work fits our production schedule.' },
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
    slug: 'events-custom-gifts', updated: '2026-12-14', route: 'bulk',
    title: 'Corporate event gifts & merchandise',
    heading: 'Branded corporate gifts & event merchandise',
    description: 'Custom corporate event gifts made in Sydney with your logo, brand colours and guest names. Get a quote for a conference, product launch or staff celebration.',
    eyebrow: 'CORPORATE EVENTS',
    intro: 'Put your logo on every gift. We print matching sets for conferences, product launches and staff events, with the option to add a different name to each piece.',
    cta: 'Get an event quote',
    highlights: CUSTOM_PRICING,
    facts: [
      { label: 'Personalisation', value: 'Logos, guest names and brand colours' },
      { label: 'Packing', value: 'Boxed individually or packed by table' },
      { label: 'Delivery', value: 'Australia-wide from Sydney' },
    ],
    sections: [
      { title: 'Choose a gift for your guests', text: 'Turn a campaign mascot into a desk figure, give conference delegates a miniature product or mark a team milestone with a personalised keepsake. Send a photo or a sketch to start.' },
      { title: 'Check the branding', text: 'Share your logo, colour references and wording. We’ll show you how they fit on the piece in a design mockup. If every guest gets their own name, we’ll ask for the final spelling before printing.' },
      { title: 'Plan the handover', text: 'Tell us when your venue needs the order and how you’ll hand out the gifts. We can quote individual boxes for a registration desk or sort a batch by table for a seated event.' },
    ],
    quote: {
      heading: 'Quote my event gifts',
      text: 'Share your guest count and date. We’ll reply with a price, timing and a design mockup.',
      prompt: 'What will guests take home? Include your logo placement, brand colours and any packaging ideas.',
      dateLabel: 'Event date', quantityLabel: 'Number of gifts',
    },
    reviews: ['google-richard-bailey', 'google-anthony-ngo'],
  },
  { slug: 'wedding-bonbonniere', published: '2026-12-08', updated: '2026-12-14', title: 'Personalised wedding bonbonniere & favours', heading: 'Personalised wedding bonbonniere', description: 'Personalised wedding favours with your names and wedding date, boxed with ribbon and made in our Sydney studio. Delivered Australia-wide.', eyebrow: 'WEDDING BONBONNIERE', intro: 'Custom wedding favours and personalised wedding bonbonnieres made in our Sydney studio, boxed with ribbon and bearing your names and wedding date. Send your guest count and wedding date, and we’ll reply with a price and timing.', sections: [],
  cta: 'Get a wedding quote', route: 'bulk',
  highlights: [
    { icon: 'gift', label: 'Boxed roses with names', value: 'From AU$11 each' },
    ...CUSTOM_PRICING,
  ],
  facts: [{ label: 'Names and wording', value: 'Embossed or printed in colour' }, { label: 'Delivery', value: 'Australia-wide from Sydney' }],
  // The wedding guide's own cover is the baptism favours, and this page shows wedding photos only.
  guideCovers: { 'personalised-wedding-bonbonniere': { source: 'work', key: 'pink-gift-box' } },
  // The yellow roses photo (personalised-rose-sculpture, yellow-rose-sculptures) is a memorial order, not a
  // wedding: every base reads "Our Co Pilot Dr Jana Matthews". Keep it off this page.
  hero: { source: 'work', key: 'gift-boxes', href: '/work/personalised-gift-boxes', caption: 'Heart-shaped boxes with your wording' },
  // Wedding photos only. The boxed favours with ribbon photo (event-favours) is left off: every base in it
  // reads "Baptism of", so it sits on the christening page instead. The heart boxes are the main photo.
  examples: [
    { product: 'st-gabriel-icon-bonbonniere', label: 'For a church wedding', summary: 'Saint Gabriel icons boxed with pale blue ribbon, with personalised lettering on each base.' },
    { work: 'personalised-boxed-keepsakes', label: 'For a church wedding', summary: 'Keepsakes in clear boxes, finished with a bow and a gold name tag.' },
  ],
  quote: { heading: 'Send your guest count and wedding date', text: 'Tell us your names as they should appear and roughly how many guests. We’ll reply with a price, timing and a design mockup.', prompt: 'Your names as they should appear, and what you have in mind: rose favours, a custom design, colours or boxing.', dateLabel: 'Wedding date', quantityLabel: 'Guest count or number of favours' },
  faq: [
    { question: 'How many should we order?', answer: 'Count by who takes one home. One per guest suits favours with each guest’s name; one per couple or household suits your names and date. Add a few spares and count the bridal party separately. Custom designs start at 10 pieces.', link: { text: 'Work it out with the guest-count maths in our wedding guide', href: '/guides/personalised-wedding-bonbonniere#guest-count-maths' } },
    { question: 'What can you put on them?', answer: 'Your names and wedding date, a short line, or each guest’s name. Names and wording are embossed, raised from the surface as part of the print, or printed in a contrasting colour. Short wording reads best on a small base. Send the exact text, with spelling and capitals as they should appear, and you approve a mockup before anything is printed.' },
    { question: 'How long does it take?', answer: 'Allow 2 weeks from design approval to delivery, and longer for a large batch. Count back from the day you need them, and leave a few days before the wedding to check them and hand them to your venue or stylist.' },
    { question: 'Do they come boxed with ribbon?', answer: 'Yes. Each favour can be boxed one by one with ribbon, or the whole batch packed by table so your venue can set out each table’s favours without sorting them. Tell us your colours and we’ll confirm the box and ribbon in your quote.' },
    { question: 'Do you deliver?', answer: 'We deliver Australia-wide from our Sydney studio, to you, your venue or your planner. If some favours are going to guests who can’t attend, we can pack and send them to individual addresses, with the cost quoted for your order.' },
  ],
  reviews: ['google-fadia-awad', 'google-richard-bailey'] },
  { slug: 'bonbonniere-custom', updated: '2026-12-14', title: 'Christening & baptism bonbonniere and keepsakes', heading: 'Christening & baptism bonbonniere', description: 'Personalised christening and baptism bonbonniere and religious keepsakes, boxed with ribbon, made in Sydney and delivered Australia-wide.', eyebrow: 'CHRISTENINGS, BAPTISMS & KEEPSAKES', intro: 'Personalised christening and baptism bonbonniere (bomboniere) and religious keepsakes for family celebrations and parish events. Send us the name, the date and the style you have in mind, and we’ll work out how to make it.', sections: [
    { title: 'Made for the day', text: 'We make saint figures, icons, religious keepsakes and custom favours. A name, the date or a short message can be added where the design has room for it.' },
    { title: 'For families, godparents and parishes', text: 'Tell us your guest numbers, roughly how big you’d like each piece and the finish you have in mind. We’ll suggest materials and design options once we’ve seen your brief.' },
    { title: 'Leave time to check the details', text: 'You check and approve every name, date and the final design before we print. Tell us about packaging and your delivery date when you enquire.' }
  ], cta: 'Get a keepsake quote', route: 'bulk',
  facts: [{ label: 'Boxing', value: 'Clear gift boxes with ribbon' }, { label: 'Personalisation', value: 'Names, dates or a short message' }, { label: 'Occasions', value: 'Christenings, baptisms and parish events' }],
  highlights: CUSTOM_PRICING,
  crossLink: { text: 'Planning a wedding? See wedding bonbonniere', href: '/pages/wedding-bonbonniere' },
  hero: { source: 'product', key: 'st-gabriel-icon-bonbonniere', href: '/products/st-gabriel-icon-bonbonniere', caption: 'Saint Gabriel icon bonbonniere, boxed with ribbon' },
  examples: [{ work: 'ribbon-finished-event-favours' }, { work: 'personalised-boxed-keepsakes' }, { work: 'commemorative-religious-icons' }],
  quote: { heading: 'Send the date and how many you need', text: 'Tell us the name as it should appear and the style you like. We’ll reply with a price, timing and a design mockup.', prompt: 'The name and wording as they should appear, and the style you like: a saint, an icon, a cross or something else.', dateLabel: 'Christening or baptism date', quantityLabel: 'Guest count or number of favours' },
  reviews: ['google-fadia-awad', 'google-john', 'judgeme-anthony-j'] },
  {
    slug: 'trophies-awards', published: '2026-11-29', updated: '2026-12-14', route: 'bulk',
    title: 'Custom corporate awards & 3D printed trophies',
    heading: 'Custom corporate awards & trophies',
    description: 'Order custom corporate awards and 3D printed trophies in matching sets. Add names, categories and logos. Made in Sydney and shipped Australia-wide.',
    eyebrow: 'AWARDS & TROPHIES',
    intro: 'We 3D print matching trophies in Sydney for staff awards, industry presentations and club nights. Add your logo, the winner’s name and their award category to each piece.',
    cta: 'Get an awards quote',
    highlights: CUSTOM_PRICING,
    facts: [
      { label: 'Personalisation', value: 'Embossed lettering or colour printing' },
      { label: 'Delivery', value: 'Australia-wide from Sydney' },
    ],
    hero: { source: 'work', key: 'presentation-trophies', href: '/work/presentation-trophies', caption: 'Gold presentation trophies, printed and finished as one set', position: '50% 12%' },
    sections: [
      { title: 'Share your presentation date', text: 'Tell us when and where you need the awards delivered. We’ll work back from that date to check how long you have to confirm winners, sign off the design and allow for printing.' },
      { title: 'Personalise each award', text: 'Send your logo, colours and category list. We’ll show you how the lettering fits and confirm the spelling of the names before printing. If the winners are still undecided, we can start with the categories and quantities.' },
      { title: 'Plan for next year', text: 'For annual awards we can keep the approved design on file. Update the winners, categories or year while keeping the shape and finish consistent with the previous set.' },
    ],
    quote: {
      heading: 'Quote my award set',
      text: 'Send the number of trophies and the date of your presentation. We’ll reply with a price, timing and a design mockup.',
      prompt: 'Which categories do you need? Tell us about the wording, logo, colours and the number of awards per category.',
      dateLabel: 'Presentation date', quantityLabel: 'Number of awards',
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
