import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { PDFDocument } from "npm:pdf-lib@1.17.1";
const cors={"Access-Control-Allow-Origin":"https://upira15.github.io","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json"}});
const str=(v:unknown)=>v==null?"":String(v).trim();
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 const origin=req.headers.get("origin");if(origin&&origin!=="https://upira15.github.io")return reply({error:"Origin not allowed"},403);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),auth=req.headers.get("Authorization");
 if(!url||!anon||!service||!auth?.startsWith("Bearer "))return reply({error:"Server configuration or staff sign-in missing"},500);
 const user=createClient(url,anon,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:u,error:ue}=await user.auth.getUser(auth.slice(7));if(ue||!u.user)return reply({error:"Valid staff sign-in required"},401);
 const db=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data:actor,error:pe}=await db.from("staff_profiles").select("role,status").eq("user_id",u.user.id).maybeSingle();
 if(pe)return reply({error:"Could not verify staff permissions"},500);
 if(!actor||actor.status!=="active"||!["agent","admin","primary_admin"].includes(actor.role))return reply({error:"Active staff account required"},403);
 let body:any;try{body=await req.json();}catch{return reply({error:"Invalid JSON"},400);}
 const id=str(body.application_id);if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return reply({error:"A valid application ID is required"},400);
 const {data:app,error:ae}=await db.from("applications").select("id,application_number,insurance_type,agent_user_id,status,private_files").eq("id",id).maybeSingle();
 if(ae)return reply({error:"Could not retrieve application"},500);if(!app)return reply({error:"Application not found"},404);
 if(actor.role==="agent"&&app.agent_user_id!==u.user.id)return reply({error:"This application is not assigned to your agent account"},403);
 const kind=str(app.insurance_type).toUpperCase();if(!["PLI","RPLI"].includes(kind))return reply({error:"Unknown insurance type"},400);
 const files=Array.isArray(app.private_files)?app.private_files as Record<string,unknown>[]:[];
 const bucket=db.storage.from("pli-rpli-private");
  const imageFor=async(kindName:string,pdfDoc:any)=>{const aliases=kindName==="proposer_photo"?["proposer_photo","photo"]:["proposer_signature","signature"];const item=files.find(x=>aliases.includes(String(x.kind))&&typeof x.path==="string");if(!item)throw new Error("The customer "+kindName.replace("proposer_","").replace("_"," ")+" is missing. Ask the customer to upload both images again.");const {data,error}=await bucket.download(String(item.path));if(error||!data)throw new Error("Could not retrieve the customer "+kindName.replace("proposer_","").replace("_"," ")+".");const bytes=new Uint8Array(await data.arrayBuffer()),mime=str(item.content_type||item.mime_type);if(mime==="image/png")return await pdfDoc.embedPng(bytes);if(mime==="image/jpeg")return await pdfDoc.embedJpg(bytes);throw new Error("Unsupported stored image type: "+mime);};
 try{
  const templatePath=kind==="PLI"?"templates/PLI_official_fillable_template.pdf":"templates/RPLI_official_fillable_template.pdf";
  const {data:template,error:te}=await bucket.download(templatePath);if(te||!template)return reply({error:"Official "+kind+" template is not uploaded in private storage. The Primary Admin must upload both official templates."},409);
  const pdf=await PDFDocument.load(new Uint8Array(await template.arrayBuffer()),{updateMetadata:false}),expectedPages=kind==="PLI"?8:4;
  if(pdf.getPageCount()!==expectedPages)return reply({error:"The uploaded "+kind+" template has "+pdf.getPageCount()+" pages; expected "+expectedPages+". Re-upload the correct official template."},422);
  const [photo,signature]=await Promise.all([imageFor("proposer_photo",pdf),imageFor("proposer_signature",pdf)]);
  const drawFit=(pageIndex:number,image:any,x:number,top:number,width:number,height:number)=>{const page=pdf.getPage(pageIndex),fitted=image.scaleToFit(width,height);page.drawImage(image,{x:x+(width-fitted.width)/2,y:page.getHeight()-top-(height+fitted.height)/2,width:fitted.width,height:fitted.height});};
  if(kind==="PLI"){drawFit(0,photo,504.1,16.5,72,92.8);drawFit(6,signature,340,338,225,34);drawFit(7,signature,404.9,270.2,164.1,39.7);}
  else{drawFit(0,photo,474,14.5,83.5,86);drawFit(2,signature,419.4,398.8,126.9,37);}
  // Keep all other official fields blank and available for manual completion.
  const pageCount=pdf.getPageCount(),output=await pdf.save({useObjectStreams:true,addDefaultPage:false});
  if(output.length<1000)return reply({error:"Generated PDF validation failed: output is unexpectedly small."},500);
  if(output.length>9*1024*1024)return reply({error:"Generated PDF exceeds the private storage limit."},413);
  const safeNo=str(app.application_number).replace(/[^A-Za-z0-9_-]/g,"_").slice(0,80),path="applications/"+id+"/"+safeNo+"-"+kind+"-photo-signature.pdf";
  const {error:uploadError}=await bucket.upload(path,output,{contentType:"application/pdf",cacheControl:"0",upsert:true});if(uploadError)return reply({error:"Could not save the completed PDF privately: "+uploadError.message},500);
  const generatedAt=new Date().toISOString(),nextStatus=["submitted","under_review","pdf_ready"].includes(str(app.status))?"pdf_ready":app.status;
  const {error:updateError}=await db.from("applications").update({pdf_storage_path:path,pdf_generated_at:generatedAt,status:nextStatus,updated_at:generatedAt}).eq("id",id);
  if(updateError)return reply({error:"PDF was stored, but the application record could not be updated: "+updateError.message},500);
  await db.from("application_events").insert({application_id:id,actor_user_id:u.user.id,event_type:"pdf_generated",details:{insurance_type:kind,page_count:pageCount,filled_customer_fields:0}});
  const {data:preview,error:previewError}=await bucket.createSignedUrl(path,600);if(previewError||!preview?.signedUrl)return reply({error:"PDF was generated and stored, but a preview link could not be created."},500);
  const {data:signed,error:signedError}=await bucket.createSignedUrl(path,600,{"download":safeNo+"-"+kind+"-photo-signature.pdf"});if(signedError||!signed?.signedUrl)return reply({error:"PDF was generated and stored, but a download link could not be created."},500);
  return reply({success:true,application_number:app.application_number,insurance_type:kind,pdf_page_count:pageCount,preview_url:preview.signedUrl,signed_url:signed.signedUrl,signed_url_expires_in_seconds:600,warning:"Only the customer's photograph and signature were inserted. All other official form fields remain blank for manual completion. Verify the output before use."});
 }catch(error){console.error("photo/signature PDF generation failed",error);return reply({error:error instanceof Error?error.message:"PDF generation failed. Check the private templates and function logs."},500);}
});