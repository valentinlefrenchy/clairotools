/**
 * ZEDH — Hosted Checkout SumUp sandbox avec pré-enregistrement D1.
 * Aucun secret live n'est lu. Le statut paid n'est défini qu'après GET SumUp.
 */
import { randomUUID } from "cloudflare:workers";

const SUMUP_API = "https://api.sumup.com/v0.1/checkouts";
const MERCHANT = "MPDC3V28";
const PRICES = {
  A6:{unit:200,bundleSize:3,bundlePrice:500,label:"Carte postale A6"},
  A4:{unit:1000,bundleSize:2,bundlePrice:1700,label:"Affiche A4"},
  A3:{unit:1600,bundleSize:2,bundlePrice:2900,label:"Affiche A3"}
};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});}
function priceFor(format,q){const p=PRICES[format];return Math.floor(q/p.bundleSize)*p.bundlePrice+(q%p.bundleSize)*p.unit;}
async function sha256(value){const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");}

export async function onRequestPost({request,env}) {
  const apiKey=env.SUMUP_SANDBOX_API_KEY;
  const db=env.ZEDH_ORDERS_DB;
  if(!apiKey)return json({ok:false,code:"SANDBOX_NOT_CONFIGURED",message:"Le paiement test n'est pas configuré."},503);
  if(!db)return json({ok:false,code:"ORDERS_DB_NOT_CONFIGURED",message:"La base de commandes ZEDH n'est pas encore reliée."},503);
  let body;try{body=await request.json();}catch{return json({ok:false,code:"INVALID_JSON"},400);}
  if(!body||!Array.isArray(body.items)||body.items.length<1||body.items.length>3)return json({ok:false,code:"INVALID_ITEMS"},400);
  const seen=new Set();let cents=0;const descriptions=[];
  for(const line of body.items){
    const format=line?.format,q=line?.quantity;
    if(!Object.hasOwn(PRICES,format)||!Number.isInteger(q)||q<1||q>50||seen.has(format))return json({ok:false,code:"INVALID_ITEM"},400);
    seen.add(format);cents+=priceFor(format,q);descriptions.push({format,quantity:q,label:PRICES[format].label});
  }
  if(cents<1||cents>50000)return json({ok:false,code:"INVALID_TOTAL"},400);
  const id=randomUUID(),checkoutReference="zedh-"+randomUUID();
  const token=[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,"0")).join("");
  const tokenHash=await sha256(token),now=new Date().toISOString();
  await db.prepare(`INSERT INTO orders(id,public_token_hash,checkout_reference,amount_cents,currency,items_json,status,created_at,updated_at)
    VALUES(?,?,?,?,?,?,?,?,?)`).bind(id,tokenHash,checkoutReference,cents,"EUR",JSON.stringify(descriptions),"pending",now,now).run();

  const origin=new URL(request.url).origin;
  const payload={
    checkout_reference:checkoutReference,
    amount:Number((cents/100).toFixed(2)),
    currency:"EUR",
    merchant_code:MERCHANT,
    description:`ZEDH — ${descriptions.map(x=>x.label+" x"+x.quantity).join(", ")}`.slice(0,100),
    redirect_url:new URL(`/boutique.html?commande=${encodeURIComponent(token)}`,origin).toString(),
    return_url:new URL("/api/sumup-callback",origin).toString(),
    hosted_checkout:{enabled:true}
  };
  let response;
  try{
    response=await fetch(SUMUP_API,{method:"POST",headers:{authorization:`Bearer ${apiKey}`,"content-type":"application/json",accept:"application/json"},body:JSON.stringify(payload)});
  }catch{
    await db.prepare("UPDATE orders SET status='review',updated_at=? WHERE id=?").bind(new Date().toISOString(),id).run();
    return json({ok:false,code:"SUMUP_UNREACHABLE",message:"Création interrompue ; commande mise en vérification."},502);
  }
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.id||!result.hosted_checkout_url){
    await db.prepare("UPDATE orders SET status='failed',updated_at=? WHERE id=?").bind(new Date().toISOString(),id).run();
    return json({ok:false,code:"SUMUP_CHECKOUT_FAILED",message:"SumUp n'a pas créé le paiement test."},502);
  }
  let hosted;try{hosted=new URL(result.hosted_checkout_url);}catch{return json({ok:false,code:"INVALID_SUMUP_URL"},502);}
  if(hosted.protocol!=="https:"||hosted.hostname!=="checkout.sumup.com")return json({ok:false,code:"INVALID_SUMUP_URL"},502);
  await db.prepare("UPDATE orders SET sumup_checkout_id=?,updated_at=? WHERE id=?")
    .bind(String(result.id),new Date().toISOString(),id).run();
  return json({ok:true,mode:"sandbox",hosted_checkout_url:hosted.toString(),order_token:token,amount:(cents/100).toFixed(2),currency:"EUR"},201);
}

export async function onRequestGet(){return json({ok:true,service:"zedh-checkout",mode:"sandbox-only",production_payments:false});}
