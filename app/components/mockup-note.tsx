// The free design mockup offer, worded the same wherever it appears. Landing pages link it with
// ?type=idea, like their other buttons; everywhere else keeps the older ?route=design.
export default function MockupNote({ href = '/enquiry?route=design' }: { href?: string } = {}) {
  return <a className="mockup-note" href={href}><span className="mockup-note-flag">FREE</span><span>Design mockup with your quote</span><span aria-hidden="true">↗</span></a>;
}
