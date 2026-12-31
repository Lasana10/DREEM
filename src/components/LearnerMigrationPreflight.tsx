import {useState,type ChangeEvent} from "react";
import {FileSpreadsheet,ShieldCheck} from "lucide-react";
import {mapRegister,registerColumns,previewLearnerCsv,type LearnerImportPreview} from "../lib/learnerImportPreview";
import {userFacingError} from "../lib/userFacingError";
import {fetchSchoolRegistryIndex,parsePupilCsvForReconciliation,reconcilePupils,verifiedNewPupilCandidates,importVerifiedPupils,type RegistryReconciliation,type ImportedPupil} from "../lib/pupilRegistryReconciliation";
import {supabase} from "../lib/supabase";
import {resolveActiveSchoolContext} from "../lib/schoolContext";

/** School-admin preflight, verified matching, and explicit atomic import. */
export default function LearnerMigrationPreflight(){
 const [preview,setPreview]=useState<LearnerImportPreview|null>(null);
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(false);
 const [reconciling,setReconciling]=useState(false);
 const [reconciliation,setReconciliation]=useState<RegistryReconciliation|null>(null);
 const [csv,setCsv]=useState("");
 const [importCandidates,setImportCandidates]=useState<ImportedPupil[]>([]);
 const [importKey,setImportKey]=useState("");
 const [confirmation,setConfirmation]=useState("");
 const [importing,setImporting]=useState(false);
 const [completion,setCompletion]=useState("");
 const [source,setSource]=useState(""),[headers,setHeaders]=useState<string[]>([]);
 const [mapping,setMapping]=useState([-1,-1,-1]);
 const [reviewScope,setReviewScope]=useState("");
 function remap(){
  setReconciliation(null);setImportCandidates([]);setImportKey("");setConfirmation("");setCompletion("");setCsv("");setPreview(null);
  try{
   const projected=mapRegister(source,mapping);
   setPreview(previewLearnerCsv(projected));setCsv(projected);setError("");
  }catch{setError("Select three distinct columns and check row widths. · Choisir trois colonnes distinctes et vérifier les lignes.");}
 }
 async function inspect(event:ChangeEvent<HTMLInputElement>){
  const input=event.currentTarget,file=input.files?.[0];input.value="";setHeaders([]);setSource("");setMapping([-1,-1,-1]);setPreview(null);setError("");setReconciliation(null);setCsv("");setImportCandidates([]);setImportKey("");setConfirmation("");setCompletion("");
  if(!file)return;
  if(file.size>3*1024*1024){setError("CSV must be 3 MB or smaller for this local preview. Split large exports by class.");return;}
  setLoading(true);
  try{const contents=await file.text();setSource(contents);try{setHeaders(registerColumns(contents));}catch{setHeaders([])}setPreview(previewLearnerCsv(contents));setCsv(contents);}
  catch(reason){setError(userFacingError(reason,"This CSV could not be inspected. Nothing was imported."));}
  finally{setLoading(false);}
 }
 async function compare(){
  if(!csv||!preview)return;
  setReconciling(true);setError("");setReconciliation(null);setImportCandidates([]);setImportKey("");setConfirmation("");setCompletion("");
  try{
   if(!supabase)throw new Error("School database connection is unavailable.");
   const context=await resolveActiveSchoolContext();
   if(!["platform_founder","school_owner","principal","administrator"].includes(context.role))throw new Error("School administration approval is required for pupil reconciliation.");
   const {data:classRows,error:classError}=await supabase.from("dreem_classes").select("name").eq("school_id",context.schoolId).limit(1000);
   if(classError)throw classError;
   if((classRows??[]).length===1000)throw new Error("The class catalogue is too large for this local comparison.");
   const registry=await fetchSchoolRegistryIndex();
   const sourceRows=parsePupilCsvForReconciliation(csv);
   const availableClasses=(classRows??[]).map(c=>String(c.name));
   const result=reconcilePupils(sourceRows,registry,availableClasses);
   setReconciliation(result);
   if(result.newCandidates>0&&result.newCandidates<=200&&result.issues.every(issue=>issue.kind==="existing")){
    setImportCandidates(verifiedNewPupilCandidates(sourceRows,registry,availableClasses));
    setReviewScope(JSON.stringify([context.schoolId,context.userId]));setImportKey(crypto.randomUUID());
   }
  }catch(reason){setError(userFacingError(reason,"Registry reconciliation failed. No records were imported."));}
  finally{setReconciling(false);}
 }
 async function commitReviewedImport(){
  if(!importCandidates.length||!importKey)return;
  const expected=`IMPORT ${importCandidates.length} NEW PUPILS`;
  if(confirmation.trim()!==expected){setError("Enter the exact confirmation to authorise this pupil import.");return;}
  if(!window.confirm(`Create ${importCandidates.length} NEW pupil record(s) in the active school year? This is an actual database change. Existing pupils, guardian links and fee records are preserved.`))return;
  setImporting(true);setError("");setCompletion("");
  try{
   if(!supabase)throw new Error("School database is unavailable.");
   const context=await resolveActiveSchoolContext();
   if(!["platform_founder","school_owner","principal","administrator"].includes(context.role))throw new Error("Only school administration can authorise pupil import.");
   if(JSON.stringify([context.schoolId,context.userId])!==reviewScope)throw Error("The school or reviewer changed. Compare the register again.");
   const {data:classes,error:classesError}=await supabase.from("dreem_classes").select("name").eq("school_id",context.schoolId).limit(1000);
   if(classesError)throw classesError;
   const latest=await fetchSchoolRegistryIndex();
   const verified=verifiedNewPupilCandidates(parsePupilCsvForReconciliation(csv),latest,(classes??[]).map(c=>String(c.name)));
   if(JSON.stringify(verified)!==JSON.stringify(importCandidates))throw new Error("School registry has changed. Compare against the latest records before importing.");
   const result=await importVerifiedPupils(verified,importKey,expected);
   setCompletion(`Import batch ${result.batchId}: ${result.imported} pupil(s) ${result.alreadyApplied?"already imported (no duplicates)":"created successfully"}. Keep the batch ID for audit and record reconciliation. Parent accounts were not linked.`);
   setImportCandidates([]);setConfirmation("");setReconciliation(null);
  }catch(reason){setError(userFacingError(reason,"Pupil import not confirmed. Inspect the batch log before retrying using the same import key."));}
  finally{setImporting(false);}
 }
 return <section className="panel" aria-label="Existing school learner import preflight">
  <div className="panel-title"><FileSpreadsheet/><div><span>EXISTING SCHOOL TRANSITION</span><h3>Check your pupil export before migration</h3><p>Inspect a CSV file privately on this device. DREEM inspects the file locally. An authorised administrator may subsequently import only reconciled NEW pupils, after explicit approval.</p></div></div>
  <div className="settings-form"><label>Choose a CSV exported from your existing system
   <input type="file" accept=".csv,text/csv,text/plain" onChange={event=>void inspect(event)} disabled={loading||reconciling||importing}/>
  </label><p className="quiet-note">Include existing matricule, pupil name and class. A column for guardian phone can be included but never establishes parent access automatically. Excel spreadsheets should first be exported as CSV.</p></div>
  {headers.length>0&&<details open={!preview}>
   <summary>Match your columns · Associer les colonnes</summary>
   <fieldset disabled={loading||importing||reconciling} className="settings-form">
    <legend>Local preview · Aperçu local</legend>
    {["Matricule","Pupil name · Nom complet","Class · Classe"].map((label,i)=><label key={label}>{label}
     <select value={mapping[i]} onChange={e=>{
       setMapping(mapping.map((v,j)=>j===i?Number(e.target.value):v));
       setPreview(null);setCsv("");setReconciliation(null);setImportCandidates([]);setImportKey("");setConfirmation("");setCompletion("");setError("");
     }}>
      <option value="-1">Choose · Choisir</option>
      {headers.map((h,j)=><option key={j} value={j}>{j+1} · {h.slice(0,90)}</option>)}
     </select>
    </label>)}
    <button type="button" onClick={remap}>Preview mapping · Vérifier la correspondance</button>
   </fieldset>
  </details>}
  {loading?<p role="status">Checking file on this device…</p>:null}
  {error?<p className="form-status error" role="alert">{error}</p>:null}
  {completion?<p className="form-status success" role="status">{completion}</p>:null}
  {preview?<div className="studio-stage-body">
   <div className="studio-overview">
    <article><span>RECORDS SEEN</span><strong>{preview.rows}</strong><small>in file</small></article>
    <article><span>READY FOR MATCHING</span><strong>{preview.accepted}</strong><small>not imported</small></article>
    <article><span>CHECKS TO REVIEW</span><strong>{preview.warnings.length}</strong><small>first 100 listed</small></article>
   </div>
   <p className="quiet-note"><ShieldCheck size={15}/> Local preflight only. The next step is a separately authorised server-side match against the school's existing registry, with preview, approvals, reconciliation and rollback. No data was sent to DREEM.</p>
   <div style={{overflowX:"auto"}}><table><caption>First valid records · Premières lignes valides</caption>
    <thead><tr><th>Matricule</th><th>Name · Nom</th><th>Class · Classe</th></tr></thead>
    <tbody>{preview.sample.map(row=><tr key={row.matricule}><td>{row.matricule}</td><td>{row.fullName}</td><td>{row.className}</td></tr>)}</tbody>
   </table></div>
   <p><strong>Recognised fields:</strong> {preview.mappedFields.join(", ")}</p>
   <div className="card-actions"><button type="button" disabled={loading||reconciling||importing||!csv||preview.warnings.length>0} onClick={()=>void compare()}>{reconciling?"Comparing existing school IDs…":"Compare against school registry"}</button></div>
   {reconciliation&&<section aria-label="Pupil migration reconciliation results">
    <div className="studio-overview"><article><span>SOURCE RECORDS</span><strong>{reconciliation.sourceRows}</strong></article><article><span>ALREADY REGISTERED</span><strong>{reconciliation.existingMatches}</strong></article><article><span>NEW CANDIDATES</span><strong>{reconciliation.newCandidates}</strong><small>Not created</small></article><article><span>REVIEW ITEMS</span><strong>{reconciliation.issues.length}</strong><small>First 500</small></article></div>
    <p className="quiet-note"><ShieldCheck size={15}/> Read-only comparison completed using authorised school records. Existing matricules must never be recreated. No import, parent verification, pupil identity change or cutover occurred.</p>
    {reconciliation.issues.length>0?<div className="form-status" role="status"><strong>Record-matching outcomes:</strong><ul>{reconciliation.issues.slice(0,12).map((issue,i)=><li key={i}>CSV row {issue.line} · {issue.matricule}: {issue.detail}</li>)}</ul></div>:<p className="form-status" role="status">No source-to-registry conflicts detected. Separate school approval, import staging, backups and rollback are still required before cutover.</p>}
    {importCandidates.length>0&&<div className="settings-form">
     <h4>Authorise verified new pupil import</h4>
     <p className="quiet-note">Only {importCandidates.length} new pupils are eligible. Existing identities are excluded. The server independently checks the active school year, class mappings and existing matricules in one transaction. Parent linking and financial opening balances require separate verified workflows.</p>
     <label>Type <strong>IMPORT {importCandidates.length} NEW PUPILS</strong> to confirm
      <input value={confirmation} onChange={event=>setConfirmation(event.target.value)} autoComplete="off"/>
     </label>
     <button type="button" className="primary" disabled={importing||confirmation.trim()!==`IMPORT ${importCandidates.length} NEW PUPILS`} onClick={()=>void commitReviewedImport()}>{importing?"Verifying and importing…":"Import verified NEW pupils"}</button>
    </div>}
   </section>}

   {preview.warnings.length?<div className="form-status error" role="status"><strong>Review the source before migration:</strong><ul>{preview.warnings.slice(0,8).map((warning,i)=><li key={i}>{warning}</li>)}</ul>{preview.warnings.length>8?<small>Additional issues also detected; correct and recheck the source file.</small>:null}</div>:<p className="form-status success" role="status">No in-file issues detected. Server-side matching and school approval are still required.</p>}
   </div>:null}
 </section>;
}
