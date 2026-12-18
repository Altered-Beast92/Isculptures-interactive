/** Initialise the existing production tag before its first automatic page view.
 * Keep campaign parameters for attribution while omitting free-form enquiry prefills.
 * Never change the browser URL, which the form and the Google tag also read. */
export function googleTagScript(id: string) {
  return `window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
gtag('js',new Date());
(function(){
  var page=new URL(window.location.href);
  var context={};
  if(document.referrer) context.page_referrer=document.referrer.split(/[?#]/,1)[0];
  if(page.search||page.hash){
    var query=page.searchParams;
    Array.from(query.keys()).forEach(function(key){
      if(!/^(utm_[a-z_]+|gad_[a-z_]+|gclid|gclsrc|gbraid|wbraid|dclid|srsltid|_gl|_ga)$/.test(key)
          ||query.getAll(key).some(function(value){return value.includes('@');})) query.delete(key);
    });
    if(page.pathname==='/enquiry'||page.pathname==='/enquiry/'||!/^#[a-z0-9_-]+$/i.test(page.hash)) page.hash='';
    if(page.href!==window.location.href) context.page_location=page.href;
  }
  gtag('config',${JSON.stringify(id)},context);
})();`;
}
