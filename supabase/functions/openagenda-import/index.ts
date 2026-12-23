import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = {
  "Access-Control-Allow-Origin": "https://valentinlefrenchy.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const allowedLicenses = new Set(["etalab-2.0","cc0","cc-zero","public-domain","cc-by","cc-by-4.0","cc-by-3.0","cc-by-2.0","cc-by-sa","cc-by-sa-4.0","cc-by-sa-3.0","cc-by-sa-2.0"]);
const localized = (v: any): string => {
  if (typeof v === "string") return v;
  if (!v || typeof v !== "object") return "";
  for (const lang of ["fr","en","de","es","it","nl"]) if (typeof v[lang] === "string" && v[lang]) return v[lang];
  const first = Object.values(v).find(x => typeof x === "string" && x);
  return typeof first === "string" ? first : "";
};
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status,headers:cors});
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok",{headers:cors});
  if (req.method !== "POST") return reply({error:"Méthode non autorisée"},405);
  try {
    const url = Deno.env.get("SUPABASE_URL"), anon = Deno.env.get("SUPABASE_ANON_KEY");
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"), oaKey = Deno.env.get("OPENAGENDA_PUBLIC_KEY");
    if (!url || !anon || !service) return reply({error:"Configuration Supabase incomplète."},500);
    if (!oaKey) return reply({error:"Ajoutez la clé publique OpenAgenda dans les secrets Supabase sous OPENAGENDA_PUBLIC_KEY."},503);
    const auth = req.headers.get("Authorization") || "";
    const jwt = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7) : "";
    if (!jwt) return reply({error:"Connexion administrateur requise."},401);
    const userClient = createClient(url,anon,{global:{headers:{Authorization:"Bearer "+jwt}},auth:{persistSession:false,autoRefreshToken:false}});
    const {data:userData,error:userError} = await userClient.auth.getUser(jwt);
    if (userError || !userData.user) return reply({error:"Session invalide."},401);
    const admin = createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:profile} = await admin.from("profiles").select("role").eq("id",userData.user.id).maybeSingle();
    if (profile?.role !== "admin") return reply({error:"Accès réservé aux administrateurs ArtEuropa."},403);
    const body = await req.json(), mode = body?.mode, apiHeaders = {key:oaKey,Accept:"application/json"};

    if (mode === "discover") {
      const terms = Array.isArray(body.searchTerms) ? body.searchTerms.slice(0,12) : ["exposition","art contemporain","musée","galerie","photographie","arts visuels","design","biennale","festival artistique"];
      const seen = new Set<number>(), candidates: any[] = [];
      for (const raw of terms) {
        const term = String(raw).trim().slice(0,80); if (!term) continue;
        const u = new URL("https://api.openagenda.com/v2/agendas");
        u.searchParams.set("search",term); u.searchParams.set("size","30"); u.searchParams.set("sort","recentlyAddedEvents.desc");
        const r = await fetch(u,{headers:apiHeaders}); if (!r.ok) throw new Error("OpenAgenda agendas: HTTP "+r.status);
        const data = await r.json();
        for (const a of data.agendas || []) {
          const uid = Number(a.uid); if (!Number.isSafeInteger(uid) || seen.has(uid)) continue; seen.add(uid);
          candidates.push({provider:"openagenda",external_uid:uid,title:localized(a.title)||("Agenda OpenAgenda "+uid),slug:a.slug||null,description:localized(a.description)||null,official:typeof a.official==="boolean"?a.official:null,status:"discovered",updated_at:new Date().toISOString()});
        }
      }
      for (let i=0;i<candidates.length;i+=100) {
        const {error} = await admin.from("source_agendas").upsert(candidates.slice(i,i+100),{onConflict:"provider,external_uid",ignoreDuplicates:true});
        if (error) throw error;
      }
      return reply({ok:true,mode,discovered:candidates.length,message:"Agendas en attente de validation humaine. Aucun événement n'a été publié."});
    }

    if (mode === "approve") {
      const ids = Array.isArray(body.agendaUids) ? body.agendaUids.map(Number).filter(Number.isSafeInteger).slice(0,100) : [];
      if (!ids.length) return reply({error:"Fournissez agendaUids (maximum 100)."},400);
      const status = body.status === "rejected" ? "rejected" : "approved";
      const {data,error} = await admin.from("source_agendas").update({status,updated_at:new Date().toISOString()}).eq("provider","openagenda").in("external_uid",ids).select("external_uid");
      if (error) throw error;
      return reply({ok:true,mode,status,updated:data?.length||0});
    }

    if (mode === "import") {
      const requested = Array.isArray(body.agendaUids) ? body.agendaUids.map(Number).filter(Number.isSafeInteger).slice(0,10) : [];
      let q = admin.from("source_agendas").select("id,external_uid,title,slug").eq("provider","openagenda").eq("status","approved").limit(10);
      if (requested.length) q = q.in("external_uid",requested);
      const {data:agendas,error:agendaError} = await q; if (agendaError) throw agendaError;
      if (!agendas?.length) return reply({ok:true,mode,imported:0,message:"Aucun agenda approuvé. Lancez discover, puis approve."});
      const {data:source,error:sourceError} = await admin.from("sources").select("id").eq("name","OpenAgenda – catalogue à étudier").maybeSingle();
      if (sourceError || !source?.id) throw new Error("Source OpenAgenda introuvable.");
      const stats = {agendas:agendas.length,read:0,imported:0,skippedLicense:0,skippedInvalid:0,cancelled:0};
      for (const agenda of agendas) {
        let after: string[] | null = null, pages = 0;
        do {
          const u = new URL("https://api.openagenda.com/v2/agendas/"+agenda.external_uid+"/events");
          u.searchParams.append("relative[]","current"); u.searchParams.append("relative[]","upcoming");
          u.searchParams.set("state","2"); u.searchParams.set("size","300"); u.searchParams.append("sort[]","timings.asc");
          u.searchParams.set("detailed","1"); u.searchParams.set("monolingual","fr");
          if (after) for (const token of after) u.searchParams.append("after[]",token);
          const r = await fetch(u,{headers:apiHeaders}); if (!r.ok) throw new Error("OpenAgenda événements "+agenda.external_uid+": HTTP "+r.status);
          const data = await r.json();
          for (const ev of data.events || []) {
            stats.read++;
            const rights = ev.rights || {}, lic = rights.license || {}, licenseId = String(lic.id||"").toLowerCase();
            if (!allowedLicenses.has(licenseId)) {stats.skippedLicense++;continue;}
            const times = Array.isArray(ev.timings) ? ev.timings.filter((t:any)=>t?.begin).sort((a:any,b:any)=>Date.parse(a.begin)-Date.parse(b.begin)) : [];
            if (!ev.uid || !localized(ev.title) || !times.length || !Number.isFinite(Date.parse(times[0].begin))) {stats.skippedInvalid++;continue;}
            const last = times[times.length-1], title = localized(ev.title), description = localized(ev.description)||localized(ev.longDescription);
            const canonical = typeof ev.canonicalUrl==="string" && (ev.canonicalUrl.startsWith("https://")||ev.canonicalUrl.startsWith("http://"))
              ? ev.canonicalUrl
              : (agenda.slug && ev.slug ? "https://openagenda.com/"+agenda.slug+"/events/"+ev.uid+"_"+ev.slug : null);
            const eventType = /(exposition|vernissage|galerie|musée|biennale|photograph|art contemporain|peinture|sculpture|arts visuels|design)/i.test(title+" "+description) ? "exhibition" : "cultural";
            const payload = {
              external_uid:String(ev.uid),title,description,event_type:eventType,
              starts_at:new Date(times[0].begin).toISOString(),
              ends_at:last.end && Number.isFinite(Date.parse(last.end)) ? new Date(last.end).toISOString() : null,
              source_id:source.id,source_url:canonical,cancelled:ev.status===6,
              license_id:licenseId,license_name:lic.name||null,license_url:lic.url||null,
              licensor_name:rights.licensor?.name||null,licensor_url:rights.licensor?.url||null,
              source_updated_at:ev.updatedAt && Number.isFinite(Date.parse(ev.updatedAt)) ? new Date(ev.updatedAt).toISOString() : null,
              image_credits:ev.imageCredits||null,
              source_payload:{agenda_uid:agenda.external_uid,agenda_title:agenda.title,event_uid:ev.uid,slug:ev.slug||null,timezone:ev.timezone||null,status:ev.status??null,rights,location:ev.location||null,keywords:ev.keywords||null}
            };
            const {error} = await admin.rpc("upsert_openagenda_event",{p_event:payload}); if (error) throw error;
            if (payload.cancelled) stats.cancelled++; else stats.imported++;
          }
          after = Array.isArray(data.after)&&data.after.length ? data.after.map(String) : null; pages++;
        } while (after && pages<3);
        await admin.from("source_agendas").update({last_synced_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",agenda.id);
      }
      return reply({ok:true,mode,...stats,message:"Les fiches restent en statut pending jusqu'à validation éditoriale. Licences et crédits conservés."});
    }
    return reply({error:"Mode attendu : discover, approve ou import."},400);
  } catch (e) {
    console.error(e);
    return reply({error:e instanceof Error?e.message:"Erreur d'import inconnue."},500);
  }
});