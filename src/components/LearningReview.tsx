import {useState} from "react";
import type {WorkspaceData} from "../lib/repository";
import {useLanguage} from "../lib/useLanguage";
import {isoLocalDate} from "../lib/academicWeek";

export default function LearningReview({workspace,studentId}:{workspace:WorkspaceData;studentId:string}){
 const {text:t,language}=useLanguage();
 const [id,select]=useState("");
 const [result,observe]=useState("");
 const pupil=workspace.learners.find(p=>p.id===studentId);
 const classes=workspace.setup.classes.filter(c=>c.name===pupil?.className);
 const options=workspace.academics.curriculumOutcomes.filter(o=>classes.length===1&&o.classId===classes[0].id&&o.status==="active");
 const goal=options.find(o=>o.id===id);
 if(!options.length)return null;
 const steps=[
  [t("Absent","Absent"),t("Arrange another opportunity. Leave attainment unknown.","Reprogrammer la séance. Niveau non observé.")],
  [t("No observation","Sans observation"),t("Collect a short independent sample.","Recueillir un bref travail autonome.")],
  [t("With guidance","Avec aide"),t("Model one step, withdraw the prompt and retry on a different example.","Montrer une étape, retirer l’aide et changer d’exemple.")],
  [t("Wording unclear","Consigne mal comprise"),t("Ask for a paraphrase, then try a new instruction independently.","Faire reformuler puis proposer une nouvelle consigne sans aide.")],
  [t("Independent","En autonomie"),t("Ask for a second method. Check transfer in a new context.","Demander une autre méthode puis vérifier le transfert dans un nouveau contexte.")]
 ];
 const next=new Date();
 next.setDate(next.getDate()+(result==="4"?7:2));
 const step=steps[Number(result)];
 return <fieldset className="practice">
  <legend>{t("Learning evidence","Suivi pédagogique")}</legend>
  <label>{t("Class objective","Objectif de classe")}<select value={id} onChange={e=>{select(e.target.value);observe("");}}>
   <option value="">{t("Optional","Facultatif")}</option>
   {options.map(o=><option key={o.id} value={o.id}>{o.code} · {language==="fr"?o.titleFr||o.titleEn:o.titleEn}</option>)}
  </select></label>
  {goal&&<><label>{t("Observed performance","Travail observé")}<select required value={result} onChange={e=>observe(e.target.value)}>
   <option value="">—</option>{steps.map(([label],i)=><option key={i} value={i}>{label}</option>)}
  </select></label>
  {result!==""&&<><label>{t("Next teaching action","Prochaine intervention")}<textarea key={result} required minLength={5} maxLength={300} name="teachingAction" defaultValue={step[1]}/></label>
  <input type="hidden" name="skillEvidence" value={goal.code+" ["+goal.id+"] · "+step[0]}/>
  <p>{t("Suggested review date","Date de suivi proposée")} · {isoLocalDate(next)}</p></>}
  </>}
 </fieldset>;
}
