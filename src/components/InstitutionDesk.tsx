import { useMemo, useState } from "react";
import { ArrowUpRight, ChevronRight, ClipboardList, ShieldCheck, BookOpen, UsersRound, ReceiptText, BusFront, Settings2, MessageSquareMore } from "lucide-react";
import type { WorkspaceData } from "../lib/repository";
import { canOpenView, canAuthority } from "../lib/access";
import { roleWorkQueues, type RoleWorkTask, type WorkLane } from "../lib/roleWorkQueues";
import { useLanguage } from "../lib/useLanguage";
import type { ViewKey } from "./Shell";
import { translatedWorkTask } from "../lib/workTaskLabels";
import { buildWorkspaceSearchIndex, type WorkspaceSearchItem } from "../lib/workspaceSearch";
import {termContinuity} from "../lib/termContinuity";
import { schoolClock } from "../lib/academicWeek";

const paths=[
 {view:"admissions",en:"Admissions register",fr:"Registre des admissions",icon:UsersRound,scope:"admissions_intake"},
 {view:"academics",en:"Academic review",fr:"Contrôle pédagogique",icon:BookOpen,scope:"academics_approval"},
 {view:"operations",en:"School operations",fr:"Opérations scolaires",icon:ClipboardList,scope:"staff_management"},
 {view:"learning",en:"Teaching & learning",fr:"Enseignement et suivi",icon:BookOpen,scope:"academics_delivery"},
 {view:"finance",en:"Financial controls",fr:"Contrôle financier",icon:ReceiptText,scope:"finance_approval"},
 {view:"transport",en:"Transport & safety",fr:"Transport et sécurité",icon:BusFront,scope:"transport_management"},
 {view:"care",en:"Protected learner support",fr:"Suivi protégé des élèves",icon:ShieldCheck,scope:"safeguarding"},
 {view:"signals",en:"School communication",fr:"Communication scolaire",icon:MessageSquareMore,scope:"communications_publish"},
 {view:"studio",en:"Institution configuration",fr:"Configuration de l’établissement",icon:Settings2,scope:"school_configuration"},
] as const;

function taskRecords(workspace:WorkspaceData,task:RoleWorkTask,index:WorkspaceSearchItem[]){
 const ids=new Set<string>();
 if(task.id==="admissions-documents"||task.id==="admissions-decision"||task.id==="admissions-waiting"||task.id==="admissions-decided"){
  const states=task.id==="admissions-documents"?["submitted","documents_pending"]:task.id==="admissions-decided"?["accepted","enrolled","rejected"]:["under_review","interview","offered","waitlisted"];
  workspace.admissions.filter(a=>states.includes(a.status)).forEach(a=>ids.add("admission:"+a.id));
 }
 if(task.id==="urgent-care")workspace.cases.filter(c=>!["resolved","closed"].includes(c.status)&&["urgent","critical"].includes(c.priority)).forEach(c=>ids.add("case:"+c.id));
 return index.filter(item=>ids.has(item.id)&&canOpenView(workspace.viewer,item.view));
}
export default function InstitutionDesk({workspace,onNavigate,onRecord,children}:{workspace:WorkspaceData;onNavigate:(v:ViewKey)=>void;onRecord:(item:WorkspaceSearchItem)=>void;children?:React.ReactNode}){
 const {language,text:t}=useLanguage();
 const tasks=useMemo(()=>roleWorkQueues(workspace),[workspace]);
 const index=useMemo(()=>buildWorkspaceSearchIndex(workspace),[workspace]);
 const [lane,setLane]=useState<WorkLane>(()=>tasks.some(task=>task.lane==="needs")?"needs":tasks.some(task=>task.lane==="waiting")?"waiting":"needs");
 const [selected,setSelected]=useState<string|null>(null);
 const [filter,setFilter]=useState("");
 const count=(status:WorkLane)=>tasks.filter(task=>task.lane===status).reduce((n,task)=>n+task.count,0);
 const title=(task:RoleWorkTask)=>language==="fr"?translatedWorkTask[task.id]?.fr??task.title:task.title;
 const detail=(task:RoleWorkTask)=>language==="fr"?translatedWorkTask[task.id]?.detailFr??task.detail:task.detail;
 const rows=tasks.filter(task=>task.lane===lane&&[title(task),detail(task)].join(" ").toLocaleLowerCase().includes(filter.trim().toLocaleLowerCase())).sort((a,b)=>Number(b.priority==="urgent")-Number(a.priority==="urgent"));
 const current=rows.find(task=>task.id===selected)??rows[0];
 const records=current?taskRecords(workspace,current,index):[];
 const leadership=canAuthority(workspace.viewer,"institutional_leadership");
 const teacher=workspace.viewer.role==="teacher"||workspace.viewer.role==="tutor";
 const clock=schoolClock(new Date(),workspace.brand.timezone||"Africa/Douala");
 const calendar=termContinuity(workspace.setup,workspace.brand.timezone);
 const assignments=teacher&&calendar.target?workspace.academics.assignments.filter(a=>a.status==="active"&&a.termId===calendar.target?.id&&a.teacherUserId===workspace.viewer.id):[];
 const ownAssignmentIds=new Set(assignments.map(a=>a.id));
 const periods=teacher?workspace.academics.timetable.filter(p=>p.status==="active"&&ownAssignmentIds.has(p.assignmentId)&&p.weekday===clock.weekday&&p.effectiveFrom<=clock.date&&p.effectiveTo>=clock.date).sort((a,b)=>a.startsAt.localeCompare(b.startsAt)):[];
 const navigate=(v:ViewKey)=>{if(canOpenView(workspace.viewer,v))onNavigate(v);};
 const direct=paths.filter(p=>canOpenView(workspace.viewer,p.view)&& (leadership||canAuthority(workspace.viewer,p.scope)));
 return <div className="institution-desk">
  <section className="desk-mast">
   <div><p className="desk-date">{new Intl.DateTimeFormat(language==="fr"?"fr-CM":"en-CM",{dateStyle:"full",timeZone:"Africa/Douala"}).format(new Date())}</p><h2>{teacher?t("Your teaching day","Votre journée d’enseignement"):leadership?t("Institution decision desk","Bureau de décision"):t("Your work desk","Votre espace de travail")}</h2><p>{t("Review the work assigned to your responsibilities and open the record that needs action.","Examinez les tâches relevant de vos responsabilités et ouvrez le dossier à traiter.")}</p></div>
   <div className="desk-totals"><div><strong>{count("needs")}</strong><span>{t("To act on","À traiter")}</span></div><div><strong>{count("waiting")}</strong><span>{t("Waiting","En attente")}</span></div><div><strong>{count("done")}</strong><span>{t("Completed","Terminé")}</span></div></div>
  </section>
  {teacher&&<section className="desk-teaching" aria-label={t("Teaching timetable","Emploi du temps pédagogique")}>
   <div className="desk-teaching-schedule"><h3>{t("Today’s timetable","Emploi du temps du jour")} <span>{periods.length}</span></h3>
    {periods.length?periods.map(p=><div className="desk-period" key={p.id}><time>{p.startsAt.slice(0,5)}–{p.endsAt.slice(0,5)}</time><div><strong>{p.className} · {p.subjectName}</strong><small>{p.room||t("Room not assigned","Salle non attribuée")}</small></div></div>):<p>{assignments.length?t("No class scheduled today. Your teaching assignments remain available.","Aucun cours prévu aujourd’hui. Vos classes restent disponibles."):calendar.target?t("No teaching assignment for ","Aucune attribution pédagogique pour ")+calendar.target.name+t(". Contact academic leadership.",". Contactez la direction pédagogique."):t("No working term is available. Contact academic leadership.","Aucun trimestre de travail disponible. Contactez la direction pédagogique.")}</p>}
    </div>
   <div className="desk-teaching-actions"><h3>{t("My teaching instruments","Mes outils pédagogiques")}</h3>
    {canOpenView(workspace.viewer,"operations")&&<button type="button" onClick={()=>navigate("operations")}>{t("Classes, attendance & timetable","Classes, présences et emploi du temps")}<ArrowUpRight size={16}/></button>}
    {canOpenView(workspace.viewer,"learning")&&<button type="button" onClick={()=>navigate("learning")}>{t("Lessons, assignments & marking","Cours, devoirs et corrections")}<ArrowUpRight size={16}/></button>}
    {canOpenView(workspace.viewer,"learners")&&<button type="button" onClick={()=>navigate("learners")}>{t("My learner records","Dossiers de mes élèves")}<ArrowUpRight size={16}/></button>}
   </div>
  </section>}
  <section className="desk-workbench" aria-label={t("Institution work queue","File de travail institutionnelle")}>
   <div className="desk-queue">
    <div className="desk-section-head"><h3>{t("Work queue","File de travail")}</h3><span>{t("Assigned responsibilities","Responsabilités attribuées")}</span></div>
    <div className="desk-tabs" role="tablist" aria-label={t("Work status","État du travail")}>{(["needs","waiting","done"] as WorkLane[]).map(s=><button key={s} type="button" role="tab" aria-selected={lane===s} onClick={()=>{setLane(s);setSelected(null);setFilter("");}}>{s==="needs"?t("To act on","À traiter"):s==="waiting"?t("Waiting","En attente"):t("Completed","Terminé")} <b>{count(s)}</b></button>)}</div>
    <label className="desk-filter"><span>{t("Filter tasks","Filtrer les tâches")}</span><input value={filter} onChange={e=>setFilter(e.target.value)} placeholder={t("Find a responsibility…","Trouver une responsabilité…")}/></label>
    <div className="desk-table" role="tabpanel">
     {rows.length?rows.map(task=><button type="button" key={task.id} aria-pressed={current?.id===task.id} className="desk-task" onClick={()=>setSelected(task.id)}><span className={"desk-task-mark "+(task.priority==="urgent"?"urgent":"")}/><span><strong>{title(task)}</strong><small>{detail(task)}</small></span><b>{task.count}</b><ChevronRight size={17}/></button>):<p className="desk-empty">{filter?t("No matching task.","Aucune tâche correspondante."):t("No work in this status for your responsibilities.","Aucune tâche dans cet état pour vos responsabilités.")}</p>}
    </div>
   </div>
   <aside className="desk-detail" aria-label={t("Selected work","Travail sélectionné")}>
    {current?<><span className="desk-detail-label">{current.priority==="urgent"?t("Priority review","Contrôle prioritaire"):t("Responsibility","Responsabilité")}</span><h3>{title(current)}</h3><p>{detail(current)}</p>
    {records.length>0?<div className="desk-records"><h4>{t("Matching records","Dossiers correspondants")} <span>{records.length}</span></h4>{records.slice(0,8).map(record=><button key={record.id} type="button" onClick={()=>onRecord(record)}><div><strong>{record.title}</strong><small>{record.subtitle}</small></div><ArrowUpRight size={16}/></button>)}</div>:null}
    <button className="desk-primary" type="button" onClick={()=>navigate(current.view)}>{t("Open authorised workspace","Ouvrir l’espace autorisé")} <ArrowUpRight size={17}/></button>
    </>:<><h3>{t("Select a task","Sélectionner une tâche")}</h3><p>{t("Its records and next workflow will appear here.","Ses dossiers et la prochaine étape apparaîtront ici.")}</p></>}
   </aside>
  </section>
  <section className="desk-paths"><div className="desk-section-head"><h3>{t("Institution instruments","Instruments institutionnels")}</h3></div><div>{direct.map(p=><button type="button" key={p.view} onClick={()=>navigate(p.view)}><p.icon size={21}/><span>{language==="fr"?p.fr:p.en}</span><ArrowUpRight size={14}/></button>)}</div></section>
  {children&&<details className="desk-diagnostics"><summary>{teacher?t("Teaching schedule and detailed insights","Emploi du temps et analyses"):t("Detailed operations and institutional analysis","Opérations détaillées et analyse institutionnelle")}</summary>{children}</details>}
 </div>;
}
