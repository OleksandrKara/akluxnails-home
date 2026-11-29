/**
 * GA4 loader that keeps an ad visitor counted as an ad visitor (owner request 2026-10-19).
 *
 * gtag.js reads the page address when it runs, not when the page opened. Loading it late (for
 * PageSpeed) meant a visitor from an ad who moved to another page first was recorded without
 * their gclid/UTM: GA4 called the session "Direct" and Google Ads never got its click cookie, so
 * a later booking or text didn't count for the ad. This inline <head> script fixes that:
 * - the landing address and referrer are captured in the first milliseconds and the first
 *   page_view is sent with them, whenever gtag.js actually loads;
 * - a visitor arriving with an ad click id or UTM gets the tags right away (PageSpeed runs carry
 *   no such parameters, so lab scores are unaffected);
 * - a gclid is written to the Google Ads click cookie (_gcl_aw) at once, in case the page
 *   changes before gtag.js does it itself.
 * - a link that opens a new page (not a client-side route change) before gtag.js arrived would
 *   otherwise lose the landing page entirely; the landing address waits in sessionStorage until
 *   the tags have loaded, and the next page sends it first.
 * Everyone else: loaded on first interaction or once the page is idle after load, as before.
 * Never loaded on localhost or in an automated browser (navigator.webdriver): our builds, tests
 * and headless bots were inflating Direct sessions and key events (2026-11-29).
 */
export function googleTagsLoader(opts: { ga4Id: string; adsId?: string; gtmId?: string; fallbackMs?: number }): string {
  const { ga4Id, adsId, gtmId, fallbackMs } = opts;
  return `window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
(function(){
var L=location.href,R=document.referrer,q=location.search,done=false,K='_gt_landing',P=null,st=null;
try{st=JSON.parse(sessionStorage.getItem(K)||'null');if(st&&!st.s&&st.l!==L){P=st;q=q+'&'+st.l.split('?').slice(1).join('?');}
else if(!st){st={l:L,r:R,s:0};sessionStorage.setItem(K,JSON.stringify(st));}}catch(e){}
var TEST=/^(localhost|127\\.0\\.0\\.1|0\\.0\\.0\\.0|\\[::1\\])$/.test(location.hostname)||navigator.webdriver===true;
var AD=/[?&](gclid|gbraid|wbraid|gad_source|gad_campaignid|dclid|msclkid|fbclid|ttclid|utm_source|utm_medium|utm_campaign)=/i.test(q);
try{var g=q.match(/[?&]gclid=([^&#]+)/);if(g&&document.cookie.indexOf('_gcl_aw=')<0){var h=location.hostname.split('.').slice(-2).join('.');
document.cookie='_gcl_aw=GCL.'+Math.round(Date.now()/1000)+'.'+g[1]+';max-age=7776000;path=/;domain=.'+h+';SameSite=Lax';}}catch(e){}
gtag('js',new Date());
gtag('config','${ga4Id}',{send_page_view:false});
if(P)gtag('event','page_view',{send_to:'${ga4Id}',page_location:P.l,page_referrer:P.r});
gtag('event','page_view',{send_to:'${ga4Id}',page_location:L,page_referrer:P?P.l:R});
${adsId ? `gtag('config','${adsId}',{page_location:P?P.l:L,page_referrer:P?P.r:R});\n` : ""}${gtmId ? `dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});\n` : ""}var ev=['pointerdown','touchstart','scroll','mousemove','keydown','wheel'];
function add(src,cb){var s=document.createElement('script');s.async=true;s.src=src;if(cb)s.onload=cb;document.head.appendChild(s);}
function sent(){try{if(st){st.s=1;sessionStorage.setItem(K,JSON.stringify(st));}}catch(e){}}
function go(){if(done||TEST)return;done=true;ev.forEach(function(e){removeEventListener(e,go,{passive:true});});
if(location.href!==L)gtag('event','page_view',{send_to:'${ga4Id}'});
add('https://www.googletagmanager.com/gtag/js?id=${ga4Id}',sent);
${gtmId ? `add('https://www.googletagmanager.com/gtm.js?id=${gtmId}');` : ""}}
if(AD){go();return;}
ev.forEach(function(e){addEventListener(e,go,{passive:true});});
function later(){${fallbackMs ? `setTimeout(go,${fallbackMs})` : `(window.requestIdleCallback||setTimeout)(go)`};}
if(document.readyState==='complete')later();else addEventListener('load',later);})();`;
}

export default function GoogleTagsHead({ ga4Id }: { ga4Id: string }) {
  return <script id="google-tags" dangerouslySetInnerHTML={{ __html: googleTagsLoader({ ga4Id }) }} />;
}
