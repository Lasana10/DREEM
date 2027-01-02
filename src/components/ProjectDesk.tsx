import WorkingCopy from "./WorkingCopy";
import {useState} from "react";
import {blank,deadline,fields,readPlan,totals} from "../lib/project";
import {useLanguage} from "../lib/useLanguage";
function download(name:string,data:string,type:string){
 const link=document.createElement("a");
 link.href=URL.createObjectURL(new Blob([data],{type}));
 link.download=name;link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
export default function ProjectDesk(){
 const {text:t}=useLanguage();
 const [plan,edit]=useState(blank),[error,report]=useState(false);
 const labels=t("Project|Opportunity source|Verification evidence|Objective and feasibility|Responsible role|Deadline|Prerequisite|Risk and control|Quote A|Quote B|Budget|Expected receipts|Received|Unpaid commitments|Paid|Delivery evidence|Independent review reference|Lesson to reuse","Projet|Source de l’occasion|Preuve de vérification|Objectif et faisabilité|Rôle responsable|Échéance|Prérequis|Risque et mesure|Devis A|Devis B|Budget|Recettes prévues|Encaissé|Engagements impayés|Payé|Justificatif de livraison|Référence du contrôle indépendant|Enseignement à retenir").split("|");
 const amounts=t("Quote difference|Budget remaining|Cash balance|Receipts outstanding","Écart des devis|Budget disponible|Solde de caisse|Reste à encaisser").split("|");
 const valid=()=>readPlan(JSON.stringify({version:1,plan}));
 return <details className="projectDesk">
  <summary>{t("Projects and opportunities","Projets et opportunités")}</summary>
  <p>{t("Local draft. Save a file before leaving. Use role names only. No payments or approvals are recorded.","Brouillon local. Exporter avant de quitter. Indiquer uniquement les rôles. Aucun paiement ni accord enregistré.")}</p>
  <div>{fields.map((key,i)=>{
   const money=i>=8&&i<=14;
   return <label key={key}>{labels[i]}{money?" · FCFA":""}<input type={key==="due"?"date":"text"} inputMode={money?"numeric":"text"} maxLength={money?12:1200} value={plan[key]} onChange={e=>{
    const value=e.target.value;
    if(!money||/^\d{0,12}$/.test(value))edit({...plan,[key]:value});
   }}/></label>;
  })}</div>
  <dl>{totals(plan).map((v,i)=><div key={i}><dt>{amounts[i]}</dt><dd>{v===null?"—":v.toLocaleString()+" FCFA"}</dd></div>)}</dl>
  <WorkingCopy title={plan.title} body={[t("Planning draft · No approval or payment","Brouillon · Aucun accord ni paiement"),...fields.flatMap((key,i)=>i&&plan[key]?[labels[i]+" — "+plan[key]+(i>=8&&i<=14?" FCFA":"")]:[]),...totals(plan).flatMap((v,i)=>v===null?[]:[amounts[i]+" — "+v+" FCFA"])].join("\n")}/>
  <footer>
   <button type="button" onClick={()=>download("DREEM.json",JSON.stringify({version:1,plan:valid()}),"application/json")}>{t("Save draft","Exporter")}</button>
   <button type="button" disabled={!plan.title.trim()||!plan.due} onClick={()=>download("DREEM.ics",deadline(valid()),"text/calendar")}>{t("Calendar file","Fichier calendrier")}</button>
   <label>{t("Open saved draft","Ouvrir un brouillon")}<input type="file" accept=".json" onChange={async e=>{
    const file=e.target.files?.[0];e.target.value="";
    if(!file)return;
    try{
     if(file.size>150000)throw Error();
     const next=readPlan(await file.text());
     if(window.confirm(t("Replace the current draft?","Remplacer le brouillon actuel ?")))edit(next);
     report(false);
    }catch{report(true);}
   }}/></label>
  </footer>
  {error&&<p role="alert">{t("Invalid file. Current draft preserved.","Fichier invalide. Brouillon conservé.")}</p>}
 </details>;
}
