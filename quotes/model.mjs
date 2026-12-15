export function validate(q){
  const require=(ok,msg)=>{if(!ok)throw new Error(msg)};
  const str=v=>typeof v==="string"&&v.trim().length>0;
  const list=v=>Array.isArray(v)&&v.every(str);
  const id=v=>typeof v==="string"&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(v);
  const money=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000000000;
  const date=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
  require(q&&q.version===1&&id(q.id)&&str(q.reference)&&(q.client===undefined||str(q.client))&&str(q.project)&&date(q.date),"Invalid quotation header");
  require(["JMD","USD","CAD","GBP","EUR"].includes(q.currency),"Unsupported currency");
  for(const k of ["overview","timeline"])require(q[k]===undefined||str(q[k]),"Invalid "+k);
  for(const k of ["scope","deliverables","notes","terms"])require(q[k]===undefined||list(q[k]),"Invalid "+k);
  require(q.validUntil===undefined||(date(q.validUntil)&&q.validUntil>=q.date),"Invalid validity date");
  require(q.depositPercent===undefined||(Number.isInteger(q.depositPercent)&&q.depositPercent>=0&&q.depositPercent<=100),"Invalid deposit");
  require(Array.isArray(q.packages)&&q.packages.length>0,"At least one package required");
  const ids=new Set();
  for(const p of q.packages){
    require(p&&id(p.id)&&!ids.has(p.id)&&str(p.name)&&money(p.price),"Invalid or duplicate package");
    ids.add(p.id);
    for(const k of ["scope","deliverables","exclusions"])require(p[k]===undefined||list(p[k]),"Invalid package "+k);
    for(const k of ["description","timeline"])require(p[k]===undefined||str(p[k]),"Invalid package "+k);
    require(p.revisions===undefined||(Number.isInteger(p.revisions)&&p.revisions>=0),"Invalid revisions");
  }
  require(q.defaultPackage===undefined||ids.has(q.defaultPackage),"Invalid default package");
  const extras=q.extras===undefined?[]:q.extras;
  require(Array.isArray(extras),"Invalid extras");
  const extrasIds=new Set();
  for(const e of extras){
    require(e&&id(e.id)&&!extrasIds.has(e.id)&&str(e.name)&&money(e.price),"Invalid or duplicate extra");
    extrasIds.add(e.id);
    require(e.description===undefined||str(e.description),"Invalid extra description");
    require(e.packages===undefined||(Array.isArray(e.packages)&&e.packages.length>0&&e.packages.every(p=>ids.has(p))),"Invalid extra package restrictions");
  }
  require(q.media===undefined||(Array.isArray(q.media)&&q.media.every(m=>m&&str(m.alt)&&typeof m.src==="string"&&/^\/quotes\/media\/[a-z0-9][a-z0-9/-]*\.(webp|jpg|jpeg|png|avif|svg)$/i.test(m.src)&&(m.package===undefined||ids.has(m.package)))),"Invalid image path or package association");
  return q;
}

export function availableExtras(q,pid){return (q.extras||[]).filter(e=>!e.packages||e.packages.includes(pid));}

export function calculate(q,pid,selected=[]){
  const p=q.packages.find(x=>x.id===pid);
  if(!p)throw new Error("Unknown package");
  const extras=availableExtras(q,pid).filter(e=>selected.includes(e.id));
  const total=p.price+extras.reduce((sum,e)=>sum+e.price,0);
  if(!Number.isSafeInteger(total)||total>Math.floor(Number.MAX_SAFE_INTEGER/100))throw new Error("Amount too large");
  const deposit=q.depositPercent===undefined?null:Math.round(total*q.depositPercent/100);
  return {package:p,extras,total,deposit,balance:deposit===null?null:total-deposit};
}
