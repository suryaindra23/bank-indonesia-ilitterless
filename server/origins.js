export function normalizedOrigin(value){
 try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password&&url.pathname==='/'&&!url.search&&!url.hash?url.origin:null;}catch{return null;}
}
export function allowedRequestOrigin(origin,{canonical,additional='',fallback}={}){
 const actual=normalizedOrigin(origin);if(!actual)return false;
 const allowed=[canonical||fallback,...additional.split(',')].map(value=>normalizedOrigin(value?.trim())).filter(Boolean);
 return allowed.includes(actual);
}
