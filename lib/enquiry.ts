export const MAX_FILES = 8;
export const MAX_FILE_BYTES = 50 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = 150 * 1024 * 1024;
// Slots are handed out in order and never reused, so a removed file cannot collide with its replacement.
export const MAX_SLOTS = 24;
// An upload ticket outlives a Turnstile token so one human check covers a whole brief.
export const TICKET_SECONDS = 45 * 60;
export const EXTENSIONS = ['stl', 'obj', '3mf', 'pdf', 'png', 'jpg', 'jpeg', 'heic', 'heif'];
export const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'heic', 'heif'];
export const extensionOf = (name: string) => name.split('.').pop()?.toLowerCase() || '';
export const ROUTES = ['bulk', 'supply', 'design', 'file'] as const;
export type EnquiryRoute = typeof ROUTES[number];
/** Plain names for links: /enquiry?type=event skips the category tiles and opens the form at that
 *  category. The route names themselves (?route=bulk, or ?type=bulk) are accepted as well. */
export const ENQUIRY_TYPES: Record<string, EnquiryRoute> = { event: 'bulk', business: 'supply', idea: 'design', file: 'file' };
export const routeFromParams = (params: URLSearchParams, serviceRoute: EnquiryRoute | null = null): EnquiryRoute | null => {
  const named = (value: string | null) => value && (ROUTES as readonly string[]).includes(value) ? value as EnquiryRoute : null;
  const type = params.get('type');
  // Explicit links (including file uploads) always take precedence over the service default.
  return named(params.get('route')) ?? (type && Object.hasOwn(ENQUIRY_TYPES, type) ? ENQUIRY_TYPES[type] : named(type)) ?? serviceRoute;
};
export const typeForRoute = (route: EnquiryRoute) => Object.keys(ENQUIRY_TYPES).find(type => ENQUIRY_TYPES[type] === route) ?? route;
export const CUSTOMER_TYPES = ['Business', 'Event planner / agency', 'Retailer / reseller', 'Parish / organisation', 'Private event', 'Other'];
// Search ads and tagged links already show up as campaign tags; this catches the planners,
// parishes, expos and word of mouth that leave no trace in the browser. Where a name is worth
// knowing (to thank a planner, or to see what people searched) a follow-up box asks for it.
// A personal referral deliberately asks for no one's name.
export const HEARD_FROM: { option: string; detail?: string }[] = [
  { option: 'Google search', detail: 'What did you search for?' },
  { option: 'Google Maps or reviews' },
  { option: 'Social media', detail: 'Which one?' },
  { option: 'Etsy' },
  { option: 'Event planner or venue', detail: 'Which planner or venue?' },
  { option: 'Church or parish', detail: 'Which church or parish?' },
  { option: 'Friend, family or colleague' },
  { option: 'I’ve ordered before' },
  { option: 'Expo, market or event', detail: 'Which one?' },
  { option: 'Other', detail: 'Where did you hear about us?' },
];
export type Enquiry = {
  submissionId: string; route: EnquiryRoute; website: string; consent: boolean;
  contact: { name: string; email: string; company: string; phone: string; customerType: string };
  brief: string; quantity: number | null; annualQuantity: number | null; frequency: string;
  material: string; dimensions: string; finish: string; packaging: string; budget: string;
  requiredBy: string; deadlineFixed: boolean; postcode: string; destinations: string;
  /** The day of the event or presentation, distinct from the requested delivery date. */
  eventDate: string;
  notes: string; sourcePath: string; referrerHost: string; heardFrom: string; heardFromDetail: string;
  campaign: {
    source: string; medium: string; campaign: string;
    id?: string; content?: string; term?: string;
    gclid?: string; gbraid?: string; wbraid?: string;
  };
};
export type Validation = { data?: Enquiry; errors: Record<string, string> };
const object = (value: unknown): Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
const clean = (value: unknown, limit: number) => typeof value === 'string' ? value.trim().slice(0, limit) : '';

/** Allow only campaign tags in the private enquiry record, never the whole landing URL. */
export function normaliseCampaign(input: unknown): Enquiry['campaign'] {
  const fields = object(input);
  const campaign: Enquiry['campaign'] = {
    source: clean(fields.source, 100), medium: clean(fields.medium, 100), campaign: clean(fields.campaign, 100),
  };
  for (const key of ['id', 'content', 'term'] as const) {
    const value = clean(fields[key], 100);
    if (value) campaign[key] = value;
  }
  for (const key of ['gclid', 'gbraid', 'wbraid'] as const) {
    const value = fields[key];
    if (typeof value === 'string' && /^[a-zA-Z0-9._~-]{1,512}$/.test(value)) campaign[key] = value;
  }
  return campaign;
}

export function validateEnquiry(input: unknown): Validation {
  const value = object(input); const contact = object(value.contact);
  const errors: Record<string, string> = {};
  const route = ROUTES.includes(value.route as EnquiryRoute) ? value.route as EnquiryRoute : 'bulk';
  if (!ROUTES.includes(value.route as EnquiryRoute)) errors.route = 'Choose an enquiry type.';
  const name = clean(contact.name, 200), email = clean(contact.email, 254), brief = clean(value.brief, 5000);
  if (!name) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
  if (!brief) errors.brief = 'Tell us what you would like to make.';
  const number = (key: string, minimum: number) => {
    if (value[key] === '' || value[key] === undefined || value[key] === null) return null;
    const result = typeof value[key] === 'number' || typeof value[key] === 'string' ? Number(value[key]) : NaN;
    if (!Number.isSafeInteger(result) || result < minimum || result > 10000000) { errors[key] = 'Enter a whole number of ' + minimum + ' or more, or leave it blank if unsure.'; return null; }
    return result;
  };
  const quantity = number('quantity', 1);
  const annualQuantity = number('annualQuantity', 1);
  // Two days of slack absorbs the gap between the visitor's timezone and the Worker's.
  const date = (key: string, invalid: string, passed: string) => {
    const day = clean(value[key], 10);
    if (day && (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(day)) || new Date(day).toISOString().slice(0,10) !== day)) errors[key] = invalid;
    else if (day && day < new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10)) errors[key] = passed;
    return day;
  };
  const requiredBy = date('requiredBy', 'Enter a valid delivery date.', 'Choose a delivery date that has not already passed.');
  const eventDate = date('eventDate', 'Enter a valid date.', 'Choose a date that has not already passed.');
  if (value.consent !== true) errors.consent = 'Please acknowledge the privacy notice before sending.';
  const submissionId = clean(value.submissionId, 36);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionId)) errors.submissionId = 'Refresh the page and try again.';
  const data: Enquiry = {
    submissionId, route, website: clean(value.website, 200), consent: value.consent === true,
    contact: { name, email, company: clean(contact.company, 200), phone: clean(contact.phone, 40), customerType: clean(contact.customerType, 100) },
    brief, quantity, annualQuantity, frequency: clean(value.frequency, 200), material: clean(value.material, 200),
    dimensions: clean(value.dimensions, 500), finish: clean(value.finish, 500), packaging: clean(value.packaging, 500), budget: clean(value.budget, 100),
    requiredBy, deadlineFixed: value.deadlineFixed === true, postcode: clean(value.postcode, 100), destinations: clean(value.destinations, 500), eventDate,
    notes: clean(value.notes, 3000), sourcePath: clean(value.sourcePath, 200), referrerHost: clean(value.referrerHost, 200),
    heardFrom: clean(value.heardFrom, 100), heardFromDetail: clean(value.heardFromDetail, 200),
    campaign: normaliseCampaign(value.campaign)
  };
  return Object.keys(errors).length ? { errors } : { data, errors };
}
export function validateFiles(files: { name: string; size: number }[]): string | null {
  if (files.length > MAX_FILES) return 'Choose up to ' + MAX_FILES + ' files.';
  if (files.some(file => !EXTENSIONS.includes(extensionOf(file.name)))) return 'Use STL, OBJ, 3MF, PDF, PNG, JPG or HEIC files.';
  if (files.some(file => !file.size || file.size > MAX_FILE_BYTES)) return 'Each file must contain data and be no larger than 50 MB.';
  if (files.reduce((sum, file) => sum + file.size, 0) > MAX_UPLOAD_BYTES) return 'Keep the combined file size under 150 MB.';
  return null;
}
// The browser reports which slots it still wants; anything else staged under the reference is discarded.
export function validateSlots(input: unknown): number[] | null {
  if (!Array.isArray(input) || input.length > MAX_FILES) return null;
  const slots = input.map(value => typeof value === 'number' ? value : NaN);
  if (slots.some(slot => !Number.isInteger(slot) || slot < 0 || slot >= MAX_SLOTS)) return null;
  return new Set(slots).size === slots.length ? slots : null;
}
