import EnquiryForm from '../components/enquiry-form';
import { quickQuoteFor, services } from '../../content/services';
import { pageMetadata } from '../../lib/site';
export const metadata = pageMetadata('Get a quote', 'Tell our Sydney studio what you need printed, from a collectible figure to wholesale batches, corporate gifts or event favours.', '/enquiry');
const serviceQuotes = services.flatMap(service => quickQuoteFor(service) ?? []);
// Beside the heading on larger screens; on phones the copy after the form shows instead, so the
// options come first. Only one copy is ever displayed, and each sits where it appears on screen.
const Direct = ({ className }: { className: string }) => <div className={className}><span>Prefer to talk?</span><a href="mailto:info@isculptures.com.au">info@isculptures.com.au ↗</a><a href="tel:+61437383684">0437 383 684</a></div>;
export default function EnquiryPage() {
  return <main id="main-content" className="enquiry-canvas"><div className="enquiry-layout"><div className="enquiry-introduction"><p className="enquiry-kicker">SYDNEY 3D PRINTING STUDIO</p><h1>Get a{' '}<br/><em>quote.</em></h1><p>Tell us what you’d like made. A description is enough to get started. Photos and design files are optional.</p><Direct className="enquiry-direct"/></div><div className="enquiry-workspace"><EnquiryForm serviceQuotes={serviceQuotes}/><noscript><p>Please enable JavaScript to use the enquiry form, or email <a href="mailto:info@isculptures.com.au">info@isculptures.com.au</a>.</p></noscript><Direct className="enquiry-direct enquiry-direct-after"/></div></div></main>;
}
