// Browser test harness only. Synthetic records; never included in the production Vite entry.
import React,{useState} from "react";
import {createRoot} from "react-dom/client";
import Shell from "../src/components/Shell";
import InstitutionDesk from "../src/components/InstitutionDesk";
import SchoolCommandCentre from "../src/components/SchoolCommandCentre";
import TeacherHome from "../src/components/TeacherHome";
import AdmissionsView from "../src/components/AdmissionsView";
import CareView from "../src/components/CareView";
import AcademicJourneyWorkspace from "../src/components/AcademicJourneyWorkspace";
import TeacherClassroomWorkspace from "../src/components/TeacherClassroomWorkspace";
import FinanceWorkspace from "../src/components/FinanceWorkspace";
import {LanguageProvider} from "../src/lib/LanguageProvider";
import {legacyAuthorityScopes} from "../src/lib/authority";
import {defaultWorkspaceView} from "../src/lib/access";
import {buildWorkspaceSearchIndex,type WorkspaceSearchItem} from "../src/lib/workspaceSearch";
import {demoAcademics,demoAdmissions,demoBrand,demoFinance,demoLearners,demoSetup,demoSignals,demoStudentCases,demoTeachers,demoTransport} from "../src/domain/demo";
import type {Role} from "../src/domain/types";
import type {WorkspaceData} from "../src/lib/repository";
import type {ViewKey} from "../src/components/Shell";
import "../src/styles.css";
import "../src/roleWorkspaces.css";
import "../src/components/TransportManagerWorkspace.css";
import "../src/components/TeacherClassroomWorkspace.css";
import "../src/connectivity.css";
import "../src/experience-v2.css";
import "../src/consolidation-v4.css";
import "../src/experience-grade-v5.css";
import "../src/hardening-v6.css";
import "../src/report-output-v7.css";
import "../src/operating-loop-v11.css";
const params=new URLSearchParams(location.search);
const role=(params.get("role")??"principal") as Role;
const before=params.has("before");
const variants=import.meta.glob("../src/components/Shell.before.tsx");
const BeforeShell=before&&variants["../src/components/Shell.before.tsx"]?(await variants["../src/components/Shell.before.tsx"]() as {default:typeof Shell}).default:Shell;
if(!before)await import("../src/institution-convergence.css");
const workspace:WorkspaceData={
 viewer:{id:role==="teacher"?"t1":"lead",name:role==="teacher"?"Demo Teacher A":"Demo Leader",email:"synthetic@example.test",role,authorityScopes:legacyAuthorityScopes(role)},
 brand:demoBrand,setup:demoSetup,operations:{invitations:[],memberships:[{id:"synthetic-teacher",profileId:"t1",name:"Demo Teacher A",role:"teacher",status:"approved"}],recentAttendance:0,recentAssessments:0},learners:demoLearners,teachers:demoTeachers,signals:demoSignals,cases:demoStudentCases,admissions:[{...demoAdmissions[0],status:"under_review"}],academics:params.has("carryover")?{...demoAcademics,assignments:[...demoAcademics.assignments,{...demoAcademics.assignments[0],id:"synthetic-term-2",termId:"term-2"}]}:demoAcademics,transport:demoTransport,finance:demoFinance,
};
function Fixture(){
 const [view,setView]=useState<ViewKey>(params.get("view")==="academics"?"academics":params.get("view")==="operations"?"operations":before&&role==="teacher"?"command":defaultWorkspaceView(workspace.viewer));
 const [target,setTarget]=useState<WorkspaceSearchItem|null>(null);
 const open=(item:WorkspaceSearchItem)=>{setTarget(item);setView(item.view);};
 const MainShell=before?BeforeShell:Shell;
 const details=role==="teacher"?<TeacherHome workspace={workspace} onNavigate={setView}/>:<SchoolCommandCentre workspace={workspace} onNavigate={setView}/>;
 const id=target?.id.split(":")[1];
 return <MainShell brand={workspace.brand} viewer={workspace.viewer} view={view} onView={v=>{setTarget(null);setView(v);}} onSearchResult={open} signalCount={1} onFeedback={()=>{}} searchItems={buildWorkspaceSearchIndex(workspace)}>
 {view==="command"&&(before?details:<InstitutionDesk workspace={workspace} onNavigate={setView} onRecord={open}>{details}</InstitutionDesk>)}
 {view==="admissions"&&<AdmissionsView workspace={workspace} initialApplicationId={id} onRefresh={async()=>{}} onOpenLearners={()=>setView("learners")}/>}
 {view==="care"&&<CareView workspace={workspace} initialCaseId={id} onRefresh={async()=>{}}/>}
 {view==="academics"&&<AcademicJourneyWorkspace workspace={workspace} onRefresh={async()=>{}} onOpenStudio={()=>setView("studio")}/>}
 {view==="operations"&&role==="teacher"&&<TeacherClassroomWorkspace workspace={workspace} onRefresh={async()=>{}}/>}
 {view==="finance"&&<FinanceWorkspace finance={workspace.finance} learners={workspace.learners} operations={workspace.operations} setup={workspace.setup} role={workspace.viewer.role} authorityScopes={workspace.viewer.authorityScopes} onRecorded={async()=>{}}/>}
 </MainShell>;
}
createRoot(document.getElementById("root")!).render(<LanguageProvider><Fixture/></LanguageProvider>);
