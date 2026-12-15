import {validate,availableExtras,calculate} from './model.mjs';
const root=document.getElementById('quote-root');
const query=new URLSearchParams(location.search);
const id=query.get('id');
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const add=(parent,...children)=>{parent.append(...children);return parent;};
function section(parent,title){const s=el('section',undefined,'quote-section');s.append(el('h2',title));parent.append(s);return s;}
function items(parent,title,values){if(!values?.length)return;if(title)parent.append(el('h3',title));const list=el('ul');values.forEach(v=>list.append(el('li',v)));parent.append(list);}
function date(value){return new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));}
function error(message){root.replaceChildren(add(el('section',undefined,'quote-intro'),el('h1','Quotation unavailable'),el('p',message),Object.assign(el('a','Contact Crio Creatives','button-link'),{href:'/#contact'})));}
function mediaImage(m){return Object.assign(el('img'),{src:m.src,alt:m.alt,loading:'lazy',decoding:'async'});}
function render(q){
  const money=v=>new Intl.NumberFormat('en-JM',{style:'currency',currency:q.currency,currencyDisplay:'code',minimumFractionDigits:0,maximumFractionDigits:2}).format(v/100);
  let chosen=q.defaultPackage||q.packages[0].id;
  let selected=new Set();
  document.title=q.project+' | Crio Creatives quotation';
  const intro=add(el('section',undefined,'quote-intro'),el('h1',q.project));
  if(q.overview)intro.append(el('p',q.overview));
  const meta=el('div',undefined,'quote-meta');
  for(const [name,value] of [['Prepared for',q.client],['Reference',q.reference],['Issued',date(q.date)],['Valid until',q.validUntil?date(q.validUntil):null]])if(value)meta.append(add(el('span'),document.createTextNode(name+': '),el('strong',value)));
  intro.append(meta);
  if(q.validUntil&&new Date().toISOString().slice(0,10)>q.validUntil)intro.append(el('p','This quotation has expired. Contact Crio Creatives to confirm current pricing.'));
  root.replaceChildren(intro);
  const layout=el('div',undefined,'quote-layout'), left=el('div'), summary=el('aside',undefined,'quote-summary');layout.append(left,summary);root.append(layout);
  if(q.scope?.length||q.deliverables?.length){const s=section(left,'Included in every option');items(s,'Scope of work',q.scope);items(s,'Deliverables',q.deliverables);}
  const packages=section(left,q.packages.length>1?'Compare project options':'Scope and price');
  const choices=el('fieldset',undefined,'quote-packages');choices.append(el('legend','Select a project option','quote-sr-only'));packages.append(choices);
  const extrasHost=el('div');left.append(extrasHost);
  for(const p of q.packages){
    const card=el('label',undefined,'quote-package');
    const heading=el('span',undefined,'quote-choice');
    if(q.packages.length>1){const radio=Object.assign(el('input'),{type:'radio',name:'package',value:p.id,checked:chosen===p.id});radio.addEventListener('change',()=>{chosen=p.id;selected=new Set(availableExtras(q,chosen).filter(e=>selected.has(e.id)).map(e=>e.id));renderExtras();refresh();});heading.append(radio);}
    heading.append(el('span',p.name));card.append(heading,el('span',money(p.price),'quote-price'));
    if(p.description)card.append(el('p',p.description));
    for(const [label,values] of [['Scope of work',p.scope],['Deliverables',p.deliverables],['Exclusions',p.exclusions]])if(values?.length){card.append(el('span',label,'quote-list-title'));items(card,null,values);}
    if(p.revisions!==undefined)card.append(el('p',p.revisions+' revision round'+(p.revisions===1?'':'s')));
    if(p.timeline||q.timeline)card.append(el('p',p.timeline||q.timeline));
    const maps=(q.media||[]).filter(m=>m.package===p.id);
    if(maps.length){const gallery=el('span',undefined,'quote-package-media');for(const m of maps)gallery.append(mediaImage(m));card.append(gallery);}
    if(q.packages.length===1){const article=el('article',undefined,'quote-package');article.append(...card.childNodes);choices.append(article);}else choices.append(card);
  }
  if(q.notes?.length)items(section(left,'Project notes'),null,q.notes);
  if(q.terms?.length)items(section(left,'Quotation terms'),null,q.terms);
  const heading=el('h2','Selected quotation'),detail=el('dl'),total=el('div',undefined,'quote-total'),payment=el('dl'),timeline=el('p'),actions=el('div',undefined,'quote-actions'),status=el('p',undefined,'quote-status');
  status.setAttribute('role','status');
  total.setAttribute('aria-live','polite');
  const copy=Object.assign(el('button','Copy selection','quote-secondary'),{type:'button'});
  const print=Object.assign(el('button','Print / save PDF','quote-secondary'),{type:'button'});
  const paymentLink=Object.assign(el('a','Payment details','button-link'),{href:'/payment-details/'});
  actions.append(paymentLink,copy,print);summary.append(heading,detail,total,payment,timeline,actions,status);
  const row=(parent,name,value)=>parent.append(add(el('div',undefined,'quote-row'),el('dt',name),el('dd',value)));
  function renderExtras(){extrasHost.replaceChildren();const extras=availableExtras(q,chosen);if(!extras.length)return;const s=section(extrasHost,'Optional services');for(const e of extras){const label=el('label',undefined,'quote-extra');const input=Object.assign(el('input'),{type:'checkbox',checked:selected.has(e.id)});input.addEventListener('change',()=>{if(input.checked)selected.add(e.id);else selected.delete(e.id);refresh();});const name=el('span',e.name);if(e.description)name.append(el('small',e.description));label.append(input,name,el('strong','+'+money(e.price)));s.append(label);}}
  function refresh(){const c=calculate(q,chosen,[...selected]);detail.replaceChildren();row(detail,c.package.name,money(c.package.price));for(const e of c.extras)row(detail,e.name,money(e.price));total.replaceChildren(el('span','Total investment'),el('strong',money(c.total)));payment.replaceChildren();if(c.deposit!==null){row(payment,'Deposit ('+q.depositPercent+'%)',money(c.deposit));row(payment,'Remaining balance',money(c.balance));}timeline.textContent=c.package.timeline||q.timeline?'Delivery: '+(c.package.timeline||q.timeline):'';status.textContent='';}
  copy.addEventListener('click',async()=>{const c=calculate(q,chosen,[...selected]);const value=[q.project,q.reference,'Package: '+c.package.name,...c.extras.map(e=>e.name+': '+money(e.price)),'Total: '+money(c.total),...(c.deposit===null?[]:['Deposit: '+money(c.deposit),'Remaining balance: '+money(c.balance)])].join('\n');try{await navigator.clipboard.writeText(value);status.textContent='Selection copied.';}catch{status.textContent='Copy unavailable. Select the summary text or use Print / save PDF.';}});
  print.addEventListener('click',()=>window.print());
  renderExtras();refresh();
  const generalMedia=(q.media||[]).filter(m=>m.package===undefined);
  if(generalMedia.length){const media=el('div',undefined,'quote-media');for(const m of generalMedia)media.append(add(el('figure'),mediaImage(m),el('figcaption',m.alt)));root.append(media);}
}
async function load(){
  if(id===null)return;
  if(!/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)){error('Check the quotation link and try again.');return;}
  root.replaceChildren(add(el('section',undefined,'quote-intro'),el('h1','Loading quotation'),el('p','Retrieving project details.')));
  try{const response=await fetch('/quotes/data/'+id+'.json',{cache:'no-store'});if(!response.ok)throw new Error('Unavailable');const q=validate(await response.json());if(q.id!==id)throw new Error('Reference mismatch');render(q);}catch{error('The quotation could not be loaded. Check the link or contact Crio Creatives.');}
}
load();
