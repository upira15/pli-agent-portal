import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors={"Access-Control-Allow-Origin":"https://upira15.github.io","Access-Control-Allow-Headers":"content-type, apikey, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
const clean=(v:unknown,max=300)=>typeof v==="string"?v.trim().slice(0,max):"";
function decodeFile(file:any,kind:string,max:number){
 if(!file||typeof file!=="object"||typeof file.base64!=="string")throw new Error("Missing "+kind+".");
 const mime=clean(file.mime_type,80);if(!["image/jpeg","image/png","application/pdf"].includes(mime))throw new Error("Unsupported file type for "+kind+". Use PDF, JPG or PNG.");
 let raw:string;try{raw=atob(file.base64);}catch{throw new Error("Invalid "+kind+" file data.");}
 if(raw.length<8||raw.length>max)throw new Error(kind+" is empty or larger than the allowed size.");
 const bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 const valid=mime==="image/jpeg"?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:mime==="image/png"?bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71:bytes[0]===37&&bytes[1]===80&&bytes[2]===68&&bytes[3]===70;
 if(!valid)throw new Error(kind+" content does not match its file type.");
 return {bytes,mime};
}
async function saveFile(admin:any,userId:string,appNo:string,kind:string,file:any,max:number){
 const {bytes,mime}=decodeFile(file,kind,max),ext=mime==="application/pdf"?"pdf":mime==="image/png"?"png":"jpg",path=userId+"/"+appNo+"/"+kind+"."+ext;
 const {error}=await admin.storage.from("pli-rpli-private").upload(path,bytes,{contentType:mime,cacheControl:"0",upsert:false});
 if(error)throw new Error("Secure "+kind+" upload failed: "+error.message);
 return {kind,path,content_type:mime,size:bytes.length};
}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 if(req.headers.get("origin")!=="https://upira15.github.io")return reply({error:"Origin not allowed"},403);
 const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");if(!url||!service)return reply({error:"Server configuration missing"},500);
 if(Number(req.headers.get("content-length")||0)>18_000_000)return reply({error:"Combined upload is too large. Keep each optional document under 3 MB."},413);
 let body:any;try{body=await req.json();}catch{return reply({error:"Invalid request body."},400);}
 const kind=clean(body.insurance_type,10).toUpperCase(),code=clean(body.agent_code,30).toUpperCase();
 if(!["PLI","RPLI"].includes(kind))return reply({error:"Choose PLI or RPLI."},400);
 if(!/^[A-Z0-9_-]{4,30}$/.test(code))return reply({error:"Choose an active Agent ID."},400);
 if(body.document_consent!==true)return reply({error:"Please confirm that you are authorised to share the documents with your selected agent."},400);
 const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:agent,error:agentErr}=await admin.from("staff_profiles").select("user_id").eq("agent_code",code).eq("status","active").in("role",["agent","admin","primary_admin"]).maybeSingle();
 if(agentErr||!agent)return reply({error:"The selected Agent ID is not active. Please choose another agent."},400);
 const stamp=new Date().toISOString().slice(0,10).replaceAll("-",""),appNo=kind+"-"+stamp+"-"+crypto.randomUUID().replaceAll("-","").slice(0,8).toUpperCase(),saved:any[]=[];
 try{
  saved.push(await saveFile(admin,agent.user_id,appNo,"proposer_photo",body.photo,1500000));
  saved.push(await saveFile(admin,agent.user_id,appNo,"proposer_signature",body.signature,900000));
  const optional=[["aadhaar_document",body.aadhaar],["pan_document",body.pan],["education_certificate",body.education]];
  for(const [name,file] of optional)if(file)saved.push(await saveFile(admin,agent.user_id,appNo,name,file,3_000_000));
  const {data:row,error}=await admin.from("applications").insert({application_number:appNo,insurance_type:kind,agent_user_id:agent.user_id,status:"submitted",proposal_data:{submission_mode:"photo_signature_and_optional_documents",submitted_via:"customer_upload_portal",agent_code:code},private_files:saved}).select("id,application_number,status,created_at").single();
  if(error){for(const f of saved)await admin.storage.from("pli-rpli-private").remove([f.path]);console.error("Customer application insert failed",error);return reply({error:"Could not save the submission. Please try again or contact your agent."},500);}
  return reply({success:true,application:row,agent_code:code,uploaded_documents:saved.map(f=>f.kind)},201);
 }catch(error){for(const f of saved)await admin.storage.from("pli-rpli-private").remove([f.path]);console.error("Customer upload failed",error);return reply({error:error instanceof Error?error.message:"Upload failed."},400);}
});