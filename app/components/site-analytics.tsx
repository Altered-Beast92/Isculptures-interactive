'use client';
import { Suspense, useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Analytics, type BeforeSend } from '@vercel/analytics/next';
import { enquirySource } from '../../lib/analytics';

function CaptureCampaign() {
  const path = usePathname();
  const query = useSearchParams();
  useEffect(() => { enquirySource(); }, [path, query]);
  return null;
}

// Do not include enquiry prefills, click IDs or arbitrary query values in Vercel events.
const pathOnly: BeforeSend = event => ({ ...event, url: event.url.split(/[?#]/, 1)[0] });

/** Vercel Analytics injects its own tag once the page hydrates. It records page views
 *  and, on a paid plan, the custom enquiry events fired from lib/analytics.ts.
 *  Microsoft Clarity is not here: it is server-rendered in the layout so that a session
 *  recording starts with the page rather than with hydration. */
export default function SiteAnalytics() {
  return <>
    <Suspense fallback={null}><CaptureCampaign/></Suspense>
    <Analytics beforeSend={pathOnly}/>
  </>;
}
