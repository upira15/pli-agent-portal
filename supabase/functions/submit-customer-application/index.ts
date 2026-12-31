import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"https://upira15.github.io","Access-Control-Allow-Headers":"content-type, apikey, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
const clean=(v:unknown,max=300)=>typeof v==="string"?v.trim().slice(0,max):"";
async function saveImage(admin:any,userId:string,appNo:string,kind:"proposer_photo"|"proposer_signature",file:any,max:number){
 if(!file||typeof file!=="object"||file.mime_type!=="image/jpeg"||typeof file.base64!=="string")throw new Error("Invalid "+kind+" image. Upload a JPG or PNG image.");
 let raw:string;try{raw=atob(file.base64);}catch{throw new Error("The "+kind+" image data is invalid.");}
 if(raw.length<4||raw.length>max)throw new Error("The "+kind+" image is too large or empty.");
 const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 if(bytes[0]!==0xff||bytes[1]!==0xd8||bytes[2]!==0xff)throw new Error("The "+kind+" image is not a valid JPEG.");
 const path=userId+"/"+appNo+"/"+kind+".jpg";
 const {error}=await admin.storage.from("pli-rpli-private").upload(path,bytes,{contentType:"image/jpeg",cacheControl:"0",upsert:false});
 if(error)throw new Error("Secure image upload failed: "+error.message);
 return {kind,path,content_type:"image/jpeg",size:bytes.length};
}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 if(req.headers.get("origin")!=="https://upira15.github.io")return reply({error:"Origin not allowed"},403);
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!service)return reply({error:"Server configuration missing"},500);
 if(Number(req.headers.get("content-length")||0)>5_000_000)return reply({error:"Submission is too large. Please use smaller images."},413);
 let body:any;try{body=await req.json();}catch{return reply({error:"Invalid request body."},400);}
 const kind=clean(body.insurance_type,10).toUpperCase(),code=clean(body.agent_code,30).toUpperCase();
 if(!["PLI","RPLI"].includes(kind))return reply({error:"Choose PLI or RPLI."},400);
 if(!/^[A-Z0-9_-]{4,30}$/.test(code))return reply({error:"This customer link does not contain a valid agent reference."},400);
 const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:agent,error:agentErr}=await admin.from("staff_profiles").select("user_id").eq("agent_code",code).eq("status","active").in("role",["agent","primary_admin","admin"]).maybeSingle();
 if(agentErr||!agent)return reply({error:"The linked Agent ID is not active. Please contact your agent."},400);
 const stamp=new Date().toISOString().slice(0,10).replaceAll("-",""),appNo=kind+"-"+stamp+"-"+crypto.randomUUID().replaceAll("-","").slice(0,8).toUpperCase(),saved:any[]=[];
 try{
  saved.push(await saveImage(admin,agent.user_id,appNo,"proposer_photo",body.photo,1500000));
  saved.push(await saveImage(admin,agent.user_id,appNo,"proposer_signature",body.signature,900000));
  const {data:row,error}=await admin.from("applications").insert({application_number:appNo,insurance_type:kind,agent_user_id:agent.user_id,status:"submitted",proposal_data:{submission_mode:"photo_signature_only",submitted_via:"customer_upload_portal"},private_files:saved}).select("id,application_number,status,created_at").single();
  if(error){for(const file of saved)await admin.storage.from("pli-rpli-private").remove([file.path]);console.error("Customer application insert failed",error);return reply({error:"Could not save the upload. Please try again or contact your agent."},500);}
  return reply({success:true,application:row},201);
 }catch(error){for(const file of saved)await admin.storage.from("pli-rpli-private").remove([file.path]);console.error("Customer photo/signature submission failed",error);return reply({error:error instanceof Error?error.message:"Upload failed."},400);}
});