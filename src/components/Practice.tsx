import {useState} from "react";
import {practice,topics} from "../lib/practice";
import type {QuestionDraft,QuestionItem} from "../lib/questionBank";
import type {CurriculumOutcomeSummary} from "../domain/types";

export default function Practice({outcome,items,save,disabled,adapt}:{adapt?:(draft:QuestionDraft)=>void;outcome:CurriculumOutcomeSummary;items:QuestionItem[];save:(q:QuestionDraft)=>Promise<void>;disabled:boolean}){
  const [checked,setChecked]=useState(false);
  const [fr,setFr]=useState(false);
  const [topic,setTopic]=useState(0);
  const [level,setLevel]=useState(0);
  const [variant,setVariant]=useState(0);
  const [support,setSupport]=useState(0);
  const t=(en:string,french:string)=>fr?french:en;
  const q=practice(outcome.id,fr?"fr":"en",topic,variant,topic<2?level:0);
  const duplicate=items.some(i=>i.outcome_id===outcome.id && i.question_text.trim()===q.questionText);
  const actions=[
    t("Collect an independent response first. Absence gives no evidence.","Recueillir une réponse autonome. Une absence ne fournit aucune preuve."),
    t("Draw one pot at a time. Match one mark to each seed, then compare amounts.","Dessiner les pots un à un. Tracer un trait par graine et comparer les quantités."),
    t("Read aloud once. Ask for a paraphrase, then try a new prompt without help.","Lire une fois à voix haute. Faire reformuler puis proposer un autre exercice sans aide."),
    t("Model one example. Cover it and ask for the reasoning on a different version.","Montrer un exemple. Le cacher et demander la démarche sur une autre version."),
    t("Ask for a second method or a different ending. Recheck independently in seven days.","Demander une autre méthode ou une autre fin. Revoir sans aide dans sept jours.")
  ];
  return <details className="practice">
    <summary>Question Box · Atelier de questions</summary>
    <div className="excellence-register-fields">
      <label>Language / Langue<select value={Number(fr)} onChange={e=>{setChecked(false);setFr(e.target.value==="1")}}><option value="0">English</option><option value="1">Français</option></select></label>
      <label>{t("Skill","Compétence")}<select value={topic} onChange={e=>{setChecked(false);setTopic(+e.target.value);setSupport(0);}}>{topics.map((a,i)=><option key={i} value={i}>{a[Number(fr)]}</option>)}</select></label>
      {topic<2&&<label>{t("Number range","Plage de nombres")}<select value={level} onChange={e=>{setChecked(false);setLevel(+e.target.value)}}>{["4–20","15–42","32–70","55–104"].map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>}
    </div>
    <p>{outcome.code} · {fr?outcome.titleFr||outcome.titleEn:outcome.titleEn}</p>
    <strong>{variant+1}/12 · {q.questionText}</strong>
    <p>{q.answerKey} · {q.markingGuide}</p>
    <label>{t("Observed response","Observation")}<select value={support} onChange={e=>setSupport(+e.target.value)}>
      {[t("No evidence","Sans observation"),t("Unequal groups","Groupes inégaux"),t("Wording unclear","Consigne mal comprise"),t("With help","Avec aide"),t("Independent","En autonomie")].map((v,i)=>i===1&&topic>=2?null:<option key={v} value={i}>{v}</option>)}
    </select></label>
    <p aria-live="polite">{actions[support]}</p>
    <p>{t("Supplementary material. Check class, subject and objective before saving.","Ressource complémentaire. Vérifier la classe, la matière et l’objectif avant enregistrement.")}</p>
    <label><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/> {t("I checked this version against the objective and the class level.","J’ai vérifié cette version au regard de l’objectif et du niveau de la classe.")}</label>
    <div className="excellence-question-actions">
      {adapt&&<button type="button" disabled={disabled||!checked} onClick={()=>adapt(q)}>{t("Adapt in editor","Adapter dans l’éditeur")}</button>}
      <button type="button" onClick={()=>{setChecked(false);setVariant((variant+1)%12)}}>{t("Next version","Version suivante")}</button>
      <button type="button" disabled={disabled||duplicate||!checked} onClick={()=>void save(q)}>{duplicate?t("Already listed","Déjà présente"):t("Save draft for this objective","Enregistrer le brouillon pour cet objectif")}</button>
    </div>
  </details>;
}
