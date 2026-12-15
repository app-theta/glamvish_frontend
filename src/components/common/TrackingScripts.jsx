import Script from 'next/script';
import PixelPageView from './PixelPageView';

// the admin's ids (Setting > Credential) go into inline scripts, so anything but their own characters
// is dropped here too (the backend already refuses them)
const CLARITY_ID = /^[a-zA-Z0-9]{1,40}$/;
const PIXEL_ID = /^\d{5,25}$/;

/**
 * Microsoft Clarity (heatmaps, session recordings) and the Facebook Pixel, each only when the admin
 * filled in its id (the Pixel also only while it is switched on: the API sends no id otherwise).
 * Loaded after the page is interactive, so they never slow the first paint.
 */
export default function TrackingScripts({ business }) {
  const clarity = CLARITY_ID.test(business?.clarity_project_id || '') ? business.clarity_project_id : null;
  const pixel = PIXEL_ID.test(business?.facebook_pixel_id || '') ? business.facebook_pixel_id : null;

  return (
    <>
      {clarity ? (
        <Script id="ms-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script",${JSON.stringify(clarity)});`}
        </Script>
      ) : null}
      {pixel ? (
        <>
          <Script id="fb-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(pixel)});fbq('track','PageView');`}
          </Script>
          <PixelPageView />
        </>
      ) : null}
    </>
  );
}
