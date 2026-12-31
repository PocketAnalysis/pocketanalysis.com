/* No visitor identifiers, emails, brief answers or order tokens in analytics. */
(() => {
  const sectors = ['cleaning','accounting','beauty','landscaping','it','recruitment','other'];
  const params = new URLSearchParams(location.search);
  const sector = sectors.includes(params.get('utm_campaign')) ? params.get('utm_campaign') : 'unattributed';
  const variant = ['pricing-scope-v1','control'].includes(params.get('utm_content')) ? params.get('utm_content') : 'unattributed';
  const source = params.get('utm_source') === 'outreach' && params.get('utm_medium') === 'email' ? 'outreach' : 'unattributed';
  const attribution = source === 'outreach' ? {source,sector,variant} : {source:'unattributed',sector:'unattributed',variant:'unattributed'};
  window.paAttribution = () => ({...attribution});
  let allowed = false, loaded = false;
  try { allowed = localStorage.getItem('pa-analytics-choice') === 'yes'; } catch {}
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ if (allowed) window.dataLayer.push(arguments); };
  const safeLocation = () => location.origin + location.pathname;
  function loadAnalytics() {
    if (loaded || !allowed) return;
    loaded = true;
    gtag('js',new Date());
    gtag('config','G-X681KVY1SX',{send_page_view:false,page_location:safeLocation(),page_referrer:'',allow_google_signals:false,allow_ad_personalization_signals:false,...(source==='outreach'?{campaign_source:'outreach',campaign_medium:'email',campaign_name:attribution.sector,campaign_content:attribution.variant}:{})});
    const script=document.createElement('script'); script.async=true;
    script.src='https://www.googletagmanager.com/gtag/js?id=G-X681KVY1SX'; document.head.append(script);
    // Standard page view, so Google Analytics counts pages again. Only the origin of the referring site is sent.
    let from='';try{const r=new URL(document.referrer);if(r.origin!==location.origin)from=r.origin+'/';}catch{}
    gtag('event','page_view',{page_location:safeLocation(),page_title:document.title,page_referrer:from});
    window.paTrack('journey_visit');
    if(!window.clarity){(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script','zjv95z3ht2');}
  }
  window.paTrack = (event,extra={}) => {
    if (!allowed) return;
    gtag('event',event,{...attribution,...extra,page_location:safeLocation(),page_referrer:'',page_title:document.title});
  };
  function choose(value) {
    allowed=value;
    try { localStorage.setItem('pa-analytics-choice',value?'yes':'no'); } catch {}
    document.getElementById('paCookieChoice')?.remove();
    if(value) loadAnalytics();
    else { window['ga-disable-G-X681KVY1SX']=true; location.reload(); }
  }
  function showChoice(ev) {
    if(document.getElementById('paCookieChoice')) return;
    const panel=document.createElement('section'); panel.id='paCookieChoice'; panel.setAttribute('aria-label','Optional analytics');
    panel.style.cssText='background:#12263b;color:#F1F5F9;border:solid rgba(255,255,255,.14);border-width:1px 0;padding:10px 18px;font:15px/1.4 system-ui;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;justify-content:center';
    panel.innerHTML='<span>May we count your visit? It shows us which pages help. <a style="color:#35D3CD;text-decoration:underline" href="/privacy.html">Privacy</a></span><span style="display:flex;gap:8px"><button type="button" data-choice="yes">Yes</button><button type="button" data-choice="no">No</button></span>';
    panel.querySelectorAll('button').forEach(button=>{button.style.cssText='padding:6px 22px;min-height:44px;border:1px solid #7b95a4;border-radius:22px;background:transparent;color:#F1F5F9;font:inherit;cursor:pointer';button.onclick=()=>choose(button.dataset.choice==='yes');});
    const spot=ev?null:document.querySelector('section.hero,.vhero');if(spot)spot.after(panel);else (document.querySelector('footer')||document.body.lastElementChild).before(panel);if(ev)panel.scrollIntoView({block:'center'});
  }
  function init() {
    let choice=null;try{choice=localStorage.getItem('pa-analytics-choice');}catch{}
    if(choice===null) showChoice(false);
    loadAnalytics();
    const settings=document.createElement('button');settings.type='button';settings.textContent='Visit counting';settings.style.cssText='margin:12px;padding:8px 12px;font:inherit;font-size:14px;cursor:pointer;color:#cfe3ea!important;background:transparent;border:1px solid #5f7a8a;border-radius:20px';settings.onclick=showChoice;
    (document.querySelector('footer')||document.body).append(settings);
    // Carry only approved aggregate labels between our pages; never decorate checkout URLs.
    document.addEventListener('click',event=>{
      const link=event.target.closest('a');if(!link)return;
      const url=new URL(link.href,location.href);
      if(url.hostname==='payhip.com') window.paTrack('campaign_checkout_click',{package:({'/b/N47tJ':'snapshot','/b/YvjeX':'market-intelligence','/b/5xE6n':'sector-deep-dive','/b/mXSQ0':'strategic-brief'})[url.pathname]||'report'});
      if(url.origin===location.origin&&attribution.source==='outreach'&&url.pathname!==location.pathname){
        url.searchParams.set('utm_source','outreach');url.searchParams.set('utm_medium','email');url.searchParams.set('utm_campaign',sector);url.searchParams.set('utm_content',variant);link.href=url.href;
      }
      if(link.hasAttribute('download')||url.protocol==='data:')window.paTrack('campaign_sample_download');
    });
    // Aggregate navigation signals (consented analytics only): which buttons and sections people use.
    document.addEventListener('click',event=>{
      const el=event.target.closest('a,button');if(!el)return;
      const label=(el.textContent||'').replace(/\s+/g,' ').trim().slice(0,40);
      if(label&&(el.matches('.b,.pfc,.btn-primary,.btn-ghost,.price-btn,.nav-cta,.choose-card,.sc-buy,.sc-ex,.hero-product-card')||el.closest('.hero-product-card,#paStickyCta')))window.paTrack('cta_click',{cta_label:label});
    });
    if(typeof window.showPage==='function'){const orig=window.showPage;window.showPage=function(id){try{window.paTrack('view_section',{section:String(id).slice(0,20)});}catch{}return orig.apply(this,arguments);};}
    if('IntersectionObserver' in window){const seen=new Set();const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!seen.has(e.target.id)){seen.add(e.target.id);window.paTrack('section_seen',{section:e.target.id});}}),{threshold:.35});['samples','choose','faq','scope'].forEach(id=>{const n=document.getElementById(id);if(n)io.observe(n);});}
    const form=document.getElementById('researchUpdates');
    if(form)form.addEventListener('submit',async event=>{
      event.preventDefault();if(!form.reportValidity())return;
      const status=document.getElementById('updatesStatus'),button=form.querySelector('button');
      const email=form.elements.email.value.trim();
      const consent=form.elements.updatesConsent.checked;
      if(!consent)return;
      button.disabled=true;status.textContent='Sending your request…';
      try{
        const response=await fetch('https://formspree.io/f/mrpegvon',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({email,subject:'Research updates — subscription request',message:'Please confirm this request with the email owner before adding them to any marketing list. Do not override existing suppressions.',consent:true,consent_text:form.elements.updatesConsent.value,consent_version:'research-updates-2026-10-19',requested_at:new Date().toISOString(),...attribution})});
        if(!response.ok)throw new Error('Request not accepted');
        status.textContent='Request received. We will ask you to confirm by email before adding you to the updates list. The sample remains available below.';
        window.paTrack('updates_request');form.reset();
      }catch{status.textContent='Your request could not be confirmed. Your details are kept here. Please try later or email hello@pocketanalysis.com; you have not been added to a list.';}
      finally{button.disabled=false;}
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
