import { createClient } from "npm:@supabase/supabase-js@2";
const cors = {"Access-Control-Allow-Origin":"https://xumka001.github.io","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response(null,{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 try{
 const auth=req.headers.get("Authorization")||"";
 const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_ANON_KEY")!,{global:{headers:{Authorization:auth}}});
 const {data,error}=await db.auth.getUser();
 if(error||!data.user)return reply({error:"Unauthorized"},401);
 const {shop,currency}=await req.json();
 if(typeof shop!=="string"||!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(shop)||typeof currency!=="string"||!/^[A-Z]{3}$/.test(currency))return reply({error:"Use a valid myshopify.com hostname and currency"},400);
 const items=[];let truncated=false;
 for(let page=1;page<=10;page++){
 const r=await fetch("https://"+shop+"/products.json?limit=250&page="+page,{redirect:"error",signal:AbortSignal.timeout(8000)});
 if(!r.ok)return reply({error:"Public catalog unavailable"},422);
 const j=await r.json();if(!Array.isArray(j.products))return reply({error:"Invalid catalog"},422);
 for(const p of j.products)for(const v of p.variants||[]){
 if(typeof p.title!=="string"||!/^\d+(\.\d+)?$/.test(String(v.price)))continue;
 items.push({name:p.title+(v.title&&v.title!=="Default Title"?" · "+v.title:""),price:v.price+" "+currency,stock:null,branch:"",address:"",contact:"",external_id:String(v.id),url:"https://"+shop+"/products/"+encodeURIComponent(p.handle)});
 }
 if(j.products.length<250)break;
 if(page===10)truncated=true;
 }
 return reply({items,truncated,inventory_verified:false});
 }catch{return reply({error:"Catalog request failed"},502);}
});