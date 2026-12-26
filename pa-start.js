/* Adds a centred "start with the £79 Snapshot" panel above the footer on report and information pages. */
(function(){
  var skip=['guides','snapshot','buy','success','start','terms','privacy','feedback','index',''];
  var name=location.pathname.replace(/^\/|\.html$/g,'').replace(/\/$/,'');
  if(skip.indexOf(name)>-1||name.indexOf('samples/')===0)return;
  var f=document.querySelector('footer');if(!f||document.getElementById('pa-start-79'))return;
  var larger=['market-intelligence','sector-deep-dive','strategic-brief','programme','competitor-analysis','pricing','market-research-cost','whats-included','monthly-monitor'].indexOf(name)>-1;
  var s=document.createElement('section');s.id='pa-start-79';s.className='cta-strip';
  s.innerHTML='<p>'+(larger?'Not sure which report you need? Start with the £79 Snapshot.':'Start with the £79 Snapshot. Same day, fixed price, VAT included.')+'</p>'
   +'<span class="cta-note">'+(larger?'It is credited in full against a larger report ordered within 14 days of delivery.':'Three competitors, a price comparison and a clear next step, with every figure sourced and dated.')+'</span>'
   +'<a class="price-btn" href="/snapshot.html">Get your £79 Snapshot</a>';
  f.parentNode.insertBefore(s,f);
})();
