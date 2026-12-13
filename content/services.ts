export type Service = { slug: string; published?: string; updated?: string; title: string; description: string; eyebrow: string; intro: string; sections: { title: string; text: string; points?: string[] }[]; cta: string; route?: string;
  /** Visible H1 when the search title is kept short enough to show in full. */
  heading?: string;
  /** Short, confirmed facts for the page's quick-facts panel. */
  facts?: { label: string; value: string; href?: string }[];
  /** Project slugs and testimonial ids, in display order. */
  work?: string[]; reviews?: string[];
  /** The rest is for the pages Google Ads sends visitors to. A page with `quote` gets the landing layout:
   *  the main photo straight under the heading, short quick facts, examples, then a short quote form. */
  /** Main photo, from content/work-media.json (`work`) or content/product-media.json (`product`). */
  hero?: { source: 'work' | 'product'; key: string; href: string; caption: string; alt?: string; position?: string };
  /** Price, minimum and lead time, as the owner confirmed them. Shown first in the quick facts. */
  highlights?: string[];
  /** Replaces a related guide's card photo on this page only, keyed by guide slug, when the guide's own
   *  cover would break the page's photo rules. The guide page keeps its cover. */
  guideCovers?: Record<string, { source: 'work' | 'product'; key: string }>;
  /** A small link under the heading, for visitors who landed on the wrong page. */
  crossLink?: { text: string; href: string };
  /** Examples in display order. `todo` marks a photo still to come: it shows only in development. */
  examples?: ({ work: string; summary?: string; label?: string } | { product: string; summary?: string; label?: string } | { todo: string })[];
  /** The short quote form, placed after the hero and examples. */
  quote?: { heading: string; text: string; prompt: string; dateLabel: string; quantityLabel: string };
  /** Short questions and answers, shown in place of "Before you get in touch". */
  faq?: { question: string; answer: string; link?: { text: string; href: string } }[] };
/** Custom pieces, as the owner confirmed them in December 2026. */
const CUSTOM_PRICING = ['From AU$20 each', 'Minimum 10 pieces', 'Allow 2 weeks after design approval'];
export const services: Service[] = [
  { slug: 'wholesale', title: 'Wholesale & bulk 3D printing', heading: 'Wholesale & bulk 3D printing in Australia', description: 'Bulk 3D printing for shops, parishes, event planners and businesses, printed in Sydney and delivered Australia-wide.', eyebrow: 'BULK & TRADE', intro: 'We print custom products in batches for shops, churches, event organisers and businesses. Send us your idea and we’ll help turn it into something we can quote and make.', sections: [
    { title: 'Quantity and price', text: 'Let us know how many you need now and whether you’re likely to reorder. Quantity isn’t the only thing that sets the price: size, material, design work and finish all play a part.' },
    { title: 'Who we print for', text: 'We make religious keepsakes, bonbonniere, branded gifts and other custom products. Tell us how the pieces will be used or sold, because that changes how we approach the design and packaging.', points: ['Retailers and resellers', 'Parishes, churches and community groups', 'Event planners, venues and agencies', 'Businesses ordering branded products'] },
    { title: 'What to include in your enquiry', text: 'Send a rough size, a reference photo or file, the quantity, where it’s going and when you need it. Mention any personalisation, packaging or different versions. We’ll confirm minimums, design costs, freight and lead time in your quote.' }
  ], cta: 'Request a bulk quote', route: 'supply',
  facts: [{ label: 'Larger runs', value: 'Lower price per piece' }, { label: 'Price depends on', value: 'Size, material, design work and finish' }, { label: 'Delivery', value: 'Australia-wide from Sydney' }, { label: 'In your quote', value: 'Design costs, freight and lead time' }],
  work: ['personalised-rose-sculptures', 'commemorative-religious-icons', 'personalised-gift-boxes'], reviews: ['google-richard-bailey', 'judgeme-elias-el-tarraf', 'google-anthony-ngo'] },
  { slug: 'events-custom-gifts', title: 'Corporate gifts & event favours', heading: 'Custom corporate gifts & event favours', description: 'Branded corporate gifts, personalised event favours and keepsakes, made in batches. Tell us your event date and we’ll plan the order around it.', eyebrow: 'CORPORATE GIFTS & EVENTS', intro: 'Branded gifts for clients and staff, and personalised favours for your guests, made as one matching batch.', sections: [
    { title: 'Start with your delivery date', text: 'Tell us the date of your event and when you need the items in hand. Design approval, printing, finishing and shipping all have to fit before then, so we check the timeline works before we accept the order.' },
    { title: 'Logos, names and wording', text: 'Send your logo, wording, brand colours and a rough size. If each piece carries a different name, or there are several versions, tell us how many so we can price it properly.' },
    { title: 'Event planners and annual events', text: 'If you plan events for clients or run the same event every year, give us an idea of how many you’ll need each time. We can talk about a sample, approval steps, batch timing and packaging.' }
  ], cta: 'Enquire about an event order', route: 'bulk', updated: '2026-12-08',
  facts: [{ label: 'Personalisation', value: 'Logos, names, wording and colours' }, { label: 'Packing', value: 'Boxed one by one or packed by table' }, { label: 'Delivery', value: 'Australia-wide' }],
  highlights: CUSTOM_PRICING,
  hero: { source: 'work', key: 'yellow-rose-sculptures', href: '/work/personalised-rose-sculptures', caption: 'One rose design, printed as a matching batch with personalised bases' },
  // Corporate examples only: no saint figures or religious pieces on this page.
  examples: [
    { work: 'personalised-gift-boxes', summary: 'Gift boxes with ribbon and a message plaque on each. Colours, ribbon and wording are yours to choose.' },
    { work: 'personalised-favour-tags', summary: 'Tags printed to a custom shape, with lettering on each, tied on with ribbon. Send us your shape and wording.' },
    // TODO(owner): add a photo of a logo-branded corporate gift to content/work-media.json and a project in
    // content/projects.ts, then replace this line with { work: '<that project slug>' }. Until then this card
    // shows only in development, so nothing unfinished reaches visitors.
    { todo: 'Logo-branded corporate gift photo' },
  ],
  quote: { heading: 'Send your quantity and event date', text: 'Tell us what the gift is for and how many you need. We’ll reply with a price, timing and a design mockup.', prompt: 'What’s the gift, and who is it for? Include your logo or wording and any brand colours.', dateLabel: 'Event date', quantityLabel: 'How many?' },
  reviews: ['google-richard-bailey', 'google-anthony-ngo'] },
  { slug: 'wedding-bonbonniere', published: '2026-12-08', updated: '2026-12-13', title: 'Personalised wedding bonbonniere & favours', heading: 'Personalised wedding bonbonniere', description: 'Personalised wedding favours with your names and wedding date, boxed with ribbon and made in our Sydney studio. Delivered Australia-wide.', eyebrow: 'WEDDING BONBONNIERE', intro: 'Custom wedding favours and personalised wedding bonbonnieres made in our Sydney studio, boxed with ribbon and bearing your names and wedding date. Send your guest count and wedding date, and we’ll reply with a price and timing.', sections: [],
  cta: 'Get a wedding quote', route: 'bulk',
  highlights: ['Rose favours with your names from AU$11 each, boxed', 'Custom designs from AU$20 each', 'Minimum 10 custom pieces', 'Allow 2 weeks after design approval'],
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
  { slug: 'bonbonniere-custom', updated: '2026-12-13', title: 'Christening & baptism bonbonniere and keepsakes', heading: 'Christening & baptism bonbonniere', description: 'Personalised christening and baptism bonbonniere and religious keepsakes, boxed with ribbon, made in Sydney and delivered Australia-wide.', eyebrow: 'CHRISTENINGS, BAPTISMS & KEEPSAKES', intro: 'Personalised christening and baptism bonbonniere (bomboniere) and religious keepsakes for family celebrations and parish events. Send us the name, the date and the style you have in mind, and we’ll work out how to make it.', sections: [
    { title: 'Made for the day', text: 'We make saint figures, icons, religious keepsakes and custom favours. A name, the date or a short message can be added where the design has room for it.' },
    { title: 'For families, godparents and parishes', text: 'Tell us your guest numbers, roughly how big you’d like each piece and the finish you have in mind. We’ll suggest materials and design options once we’ve seen your brief.' },
    { title: 'Leave time to check the details', text: 'You check and approve every name, date and the final design before we print. Tell us about packaging and your delivery date when you enquire.' }
  ], cta: 'Plan your keepsake order', route: 'bulk',
  facts: [{ label: 'Boxing', value: 'Clear gift boxes with ribbon' }, { label: 'Personalisation', value: 'Names, dates or a short message' }, { label: 'Occasions', value: 'Christenings, baptisms and parish events' }],
  highlights: CUSTOM_PRICING,
  crossLink: { text: 'Planning a wedding? See wedding bonbonniere', href: '/pages/wedding-bonbonniere' },
  hero: { source: 'product', key: 'st-gabriel-icon-bonbonniere', href: '/products/st-gabriel-icon-bonbonniere', caption: 'Saint Gabriel icon bonbonniere, boxed with ribbon' },
  examples: [{ work: 'ribbon-finished-event-favours' }, { work: 'personalised-boxed-keepsakes' }, { work: 'commemorative-religious-icons' }],
  quote: { heading: 'Send the date and how many you need', text: 'Tell us the name as it should appear and the style you like. We’ll reply with a price, timing and a design mockup.', prompt: 'The name and wording as they should appear, and the style you like: a saint, an icon, a cross or something else.', dateLabel: 'Christening or baptism date', quantityLabel: 'Guest count or number of favours' },
  reviews: ['google-fadia-awad', 'google-john', 'judgeme-anthony-j'] },
  { slug: 'industrial', title: '3D printed parts & prototypes Sydney', heading: '3D printed parts & prototypes in Sydney', description: 'Prototypes, jigs, fixtures and repeat batches of 3D printed parts. Send us your model or drawing and tell us what the part needs to do.', eyebrow: 'PARTS & PROTOTYPES', intro: 'For a working part, we need to know what it has to do. Send us a model or drawing along with how it’ll be used, and we’ll tell you whether 3D printing is a good fit.', sections: [
    { title: 'Tell us how the part is used', text: 'Include dimensions, what it fits with, loads, heat, outdoor exposure and any tolerances that matter. A photo on its own usually isn’t enough to get the measurements or performance right.' },
    { title: 'Prototype first, then a production run', text: 'Start with a sample or prototype to check fit and function. Agree any testing, acceptance criteria and changes before we print a larger batch.' },
    { title: 'Choosing the material', text: 'Material, print orientation, finish and method all affect how a part performs. We’ll tell you what we can supply once we’ve reviewed the brief. If the part needs testing or certification, mention it up front so we can tell you whether the job suits us.' }
  ], cta: 'Ask about a part or prototype', route: 'file',
  facts: [{ label: 'Send us', value: 'A model or drawing, and how the part is used' }, { label: 'Files', value: 'STL, OBJ, 3MF, PDF or photos' }, { label: 'First step', value: 'A prototype to check fit and function' }, { label: 'Materials', value: 'Recommended once we’ve seen the brief' }],
  reviews: ['google-hydrion-admin', 'google-david-bui'] },
  { slug: 'ongoing-supply', title: 'Repeat 3D printing & ongoing supply', heading: 'Repeat orders & ongoing 3D printing supply', description: 'Ongoing 3D printing supply for businesses that reorder. Share your batch sizes, yearly demand and delivery schedule with our Sydney studio.', eyebrow: 'REPEAT ORDERS & SUPPLY', intro: 'If you’ll need the same product more than once, tell us at the start. We’re happy to talk about regular batches and longer-term supply.', sections: [
    { title: 'Give us a forecast', text: 'Let us know how many you need per batch, your rough yearly demand, how often you’ll order and when the first delivery is due. Estimates are fine; just tell us which numbers are firm.' },
    { title: 'Lock in the specification', text: 'Agree the design version, material, finish, colour, packaging and an approval sample. Any changes between batches get checked before the next one is confirmed.' },
    { title: 'Put the arrangement in writing', text: 'Price, lead times, payment, delivery, quality checks and how changes are handled all need to be agreed in writing. You can raise purchase orders, confidentiality and supplier onboarding when you enquire.' },
    { title: 'Start with a first order', text: 'A first batch is a good way to settle the specification and sort out practical details before anyone commits long term. Supply agreements depend on our capacity and need to work for both of us.' }
  ], cta: 'Talk to us about supply', route: 'supply',
  facts: [{ label: 'Tell us', value: 'Batch size and yearly demand' }, { label: 'Specification', value: 'Design, material, finish and packaging' }, { label: 'Arrangement', value: 'Price, lead times and delivery, in writing' }, { label: 'Delivery', value: 'Australia-wide' }],
  work: ['personalised-rose-sculptures', 'ribbon-finished-event-favours', 'custom-sculptures-keepsakes'], reviews: ['google-richard-bailey', 'google-hydrion-admin', 'judgeme-elias-el-tarraf'] },
  { slug: 'trophies-awards', published: '2026-11-29', updated: '2026-12-08', title: 'Custom trophies & awards', description: 'Custom 3D printed trophies and corporate awards for staff awards, sports days and club presentations, made as one matching set in our Sydney studio.', eyebrow: 'AWARDS & TROPHIES', intro: 'Custom 3D printed trophies and awards for corporate events, staff awards, sports days and club presentations, made as one matching set.', sections: [
    { title: 'Start with your presentation date', text: 'Tell us the date of the presentation and when you need the awards in hand. Design approval, printing, finishing and delivery all have to fit before then, so we check the timeline works before we accept the order. Custom event trophies for a sports day or an awards night are printed as one matching set in our Sydney studio.' },
    { title: 'Send the winners list, categories, logo and wording', text: 'For custom corporate awards, send your winners list, the categories, your logo, the wording for each piece and your brand colours. Names and wording are embossed, raised from the surface as part of the print, or printed in a contrasting colour. If every award carries a different name, or there are several categories, tell us how many of each so we can price it properly.', points: ['Corporate awards and staff recognition nights', 'Sports days, clubs and junior presentations', 'Conference, expo and industry award categories'] },
    { title: 'Annual and perpetual awards', text: 'If you present the same awards every year, tell us at the start. We keep the design on file, so a 3D printed trophy you hand over this year can be reordered with the same shape and finish next year, with only the names, categories and year changed.' }
  ], cta: 'Enquire about a trophy order', route: 'bulk',
  facts: [{ label: 'Personalisation', value: 'Names, logos, wording and colours, embossed or in colour text' }, { label: 'Delivery', value: 'Australia-wide' }],
  highlights: CUSTOM_PRICING,
  hero: { source: 'work', key: 'presentation-trophies', href: '/work/presentation-trophies', caption: 'Gold presentation trophies, printed and finished as one set', position: '50% 12%' },
  // The trophies are already the main photo, and there's no second trophy photo yet.
  examples: [{ work: 'custom-sculptures-keepsakes' }],
  quote: { heading: 'Send your categories and presentation date', text: 'Tell us the award categories and how many of each. We’ll reply with a price, timing and a design mockup.', prompt: 'The award categories, the wording for each award, and your logo or colours.', dateLabel: 'Presentation date', quantityLabel: 'How many awards?' },
  reviews: ['google-caleb-avery'] },
  { slug: 'about', title: 'About Impeccable Sculptures, a Sydney 3D printing studio', description: 'Impeccable Sculptures is a Sydney studio that 3D prints custom keepsakes, event favours, gifts and parts. Email or call us to talk about your project.', eyebrow: 'ABOUT US', intro: 'We’re a Sydney studio making custom 3D printed keepsakes, event favours, gifts and orders for businesses.', sections: [
    { title: 'What we make', text: 'Religious keepsakes, bonbonniere, custom gifts and production runs for businesses. Before we confirm anything, we go through the design, quantity and finish with you.' },
    { title: 'Talk to us directly', text: 'Email info@isculptures.com.au or call 0437 383 684. For a useful quote, tell us what you’re making, how many you need and when you need them.' },
    { title: 'After a single piece?', text: 'Our catalogue statues and icons are sold one at a time through our Etsy shop. For anything custom, send us your idea.' }
  ], cta: 'Get in touch', heading: 'About Impeccable Sculptures',
  facts: [{ label: 'Studio', value: 'Sydney, Australia' }, { label: 'Email', value: 'info@isculptures.com.au', href: 'mailto:info@isculptures.com.au' }, { label: 'Phone', value: '0437 383 684', href: 'tel:+61437383684' }, { label: 'Delivery', value: 'Australia-wide' }],
  work: ['custom-sculptures-keepsakes', 'commemorative-religious-icons', 'personalised-boxed-keepsakes'], reviews: ['judgeme-elias-el-tarraf', 'google-fadia-awad', 'google-hydrion-admin'] }
];
