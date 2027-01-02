/** ZEDH — SumUp sandbox, frais de port calculés côté serveur. */
const SUMUP_API="https://api.sumup.com/v0.1/checkouts";
const MERCHANT="MPDC3V28";
const PRICES={A6:{unit:200,bundleSize:3,bundlePrice:500,label:"Carte postale A6",grams:20},A4:{unit:1000,bundleSize:2,bundlePrice:1700,label:"Affiche A4",grams:50},A3:{unit:1600,bundleSize:2,bundlePrice:2900,label:"Affiche A3",grams:90}};
const RATES={FR:[[20,217],[100,384],[250,626],[500,848],[1000,1063],[2000,1276]],INT:[[20,525],[100,805],[250,1535],[500,2080],[1000,3450],[2000,4680]]};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});}
function priceFor(f,q){const p=PRICES[f];return Math.floor(q/p.bundleSize)*p.bundlePrice+(q%p.bundleSize)*p.unit;}
function clean(v,n){return typeof v==="string"?v.trim().slice(0,n):"";}
async function sha256(v){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");}
export async function onRequestPost({request,env}){
 const apiKey=env.SUMUP_SANDBOX_API_KEY,db=env.ZEDH_ORDERS_DB;
 if(!apiKey)return json({ok:false,code:"SANDBOX_NOT_CONFIGURED"},503);if(!db)return json({ok:false,code:"ORDERS_DB_NOT_CONFIGURED"},503);
 let body;try{body=await request.json();}catch{return json({ok:false,code:"INVALID_JSON"},400);}
 if(!body||!Array.isArray(body.items)||body.items.length<1||body.items.length>3)return json({ok:false,code:"INVALID_ITEMS"},400);
 const seen=new Set();let productCents=0,grams=0;const items=[];
 for(const line of body.items){const f=line&&line.format,q=line&&line.quantity;if(!Object.hasOwn(PRICES,f)||!Number.isInteger(q)||q<1||q>50||seen.has(f))return json({ok:false,code:"INVALID_ITEM"},400);seen.add(f);productCents+=priceFor(f,q);grams+=PRICES[f].grams*q;items.push({format:f,quantity:q,label:PRICES[f].label,estimated_unit_grams:PRICES[f].grams});}
 const d=body.delivery||{},zone=d.zone;if(!["FR","EU","INT"].includes(zone))return json({ok:false,code:"INVALID_DELIVERY_ZONE"},400);
 const delivery={name:clean(d.name,100),address:clean(d.address,180),postal_code:clean(d.postal_code,20),city:clean(d.city,100),country:clean(d.country,80),zone};
 if(!delivery.name||!delivery.address||!delivery.postal_code||!delivery.city||!delivery.country)return json({ok:false,code:"INVALID_DELIVERY_ADDRESS",message:"Adresse de livraison incomplète."},400);
 if((zone==="FR")!==(delivery.country.toLowerCase()==="france"))return json({ok:false,code:"COUNTRY_ZONE_MISMATCH"},400);
 const band=(zone==="FR"?RATES.FR:RATES.INT).find(x=>grams<=x[0]);if(!band)return json({ok:false,code:"SHIPPING_QUOTE_REQUIRED",message:"Poids supérieur à 2 kg : expédition sur devis."},400);
 const shippingCents=band[1],cents=productCents+shippingCents;if(cents>50000)return json({ok:false,code:"INVALID_TOTAL"},400);
 const id=crypto.randomUUID(),reference="zedh-"+crypto.randomUUID(),token=[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,"0")).join(""),hash=await sha256(token),now=new Date().toISOString();
 const deliveryRecord={...delivery,shipping_method:"lettre_suivie_estimate",estimated_weight_grams:grams,shipping_cents:shippingCents,tariff_year:2027,tariff_note:"Tarif indicatif ; dimensions et éligibilité à confirmer."};
 await db.prepare("INSERT INTO orders(id,public_token_hash,checkout_reference,amount_cents,currency,items_json,status,created_at,updated_at,shipping_cents,shipping_zone,delivery_json) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,hash,reference,cents,"EUR",JSON.stringify(items),"pending",now,now,shippingCents,zone,JSON.stringify(deliveryRecord)).run();
 const origin=new URL(request.url).origin,payload={checkout_reference:reference,amount:Number((cents/100).toFixed(2)),currency:"EUR",merchant_code:MERCHANT,description:("ZEDH articles "+(productCents/100).toFixed(2)+" EUR + livraison "+(shippingCents/100).toFixed(2)+" EUR").slice(0,100),redirect_url:new URL("/boutique.html?commande="+encodeURIComponent(token),origin).toString(),return_url:new URL("/api/sumup-callback",origin).toString(),hosted_checkout:{enabled:true}};
 let response;try{response=await fetch(SUMUP_API,{method:"POST",headers:{authorization:"Bearer "+apiKey,"content-type":"application/json",accept:"application/json"},body:JSON.stringify(payload)});}catch{await db.prepare("UPDATE orders SET status='review',updated_at=? WHERE id=?").bind(new Date().toISOString(),id).run();return json({ok:false,code:"SUMUP_UNREACHABLE"},502);}
 const result=await response.json().catch(()=>({}));if(!response.ok||!result.id||!result.hosted_checkout_url){await db.prepare("UPDATE orders SET status='failed',updated_at=? WHERE id=?").bind(new Date().toISOString(),id).run();return json({ok:false,code:"SUMUP_CHECKOUT_FAILED"},502);}
 let hosted;try{hosted=new URL(result.hosted_checkout_url);}catch{return json({ok:false,code:"INVALID_SUMUP_URL"},502);}if(hosted.protocol!=="https:"||hosted.hostname!=="checkout.sumup.com")return json({ok:false,code:"INVALID_SUMUP_URL"},502);
 await db.prepare("UPDATE orders SET sumup_checkout_id=?,updated_at=? WHERE id=?").bind(String(result.id),new Date().toISOString(),id).run();
 return json({ok:true,mode:"sandbox",hosted_checkout_url:hosted.toString(),order_token:token,amount:(cents/100).toFixed(2),product_amount:(productCents/100).toFixed(2),shipping_amount:(shippingCents/100).toFixed(2),estimated_weight_grams:grams,currency:"EUR"},201);
}
export async function onRequestGet(){return json({ok:true,service:"zedh-checkout",mode:"sandbox-only",production_payments:false});}
