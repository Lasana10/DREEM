import { useEffect, useState } from "react";
import AuthGate from "./components/AuthGate";
import SchoolExcellenceStandalone from "./components/SchoolExcellenceStandalone";
import ParentPtaPortal from "./components/ParentPtaPortal";
import { PtaStandaloneHome, PtaStandaloneAdmin } from "./components/PtaStandalone";
import PaymentAcknowledgement from "./components/PaymentAcknowledgement";
import AdmissionsView from "./components/AdmissionsView";
import AcademicJourneyWorkspace from "./components/AcademicJourneyWorkspace";
import TransportView from "./components/TransportView";
import TransportManagerWorkspace from "./components/TransportManagerWorkspace";
import DriverWorkspace from "./components/DriverWorkspace";
import SecurityGateView from "./components/SecurityGateView";
import BootstrapView from "./components/BootstrapView";
import CareView from "./components/CareView";
import CredentialCardStudio from "./components/CredentialCardStudio";
import FeedbackDialog from "./components/FeedbackDialog";
import CommunicationsWorkspace from "./components/CommunicationsWorkspace";
import OperationalWorkflowsView from "./components/OperationalWorkflows";
import SchoolCommandCentre from "./components/SchoolCommandCentre";
import InstitutionDesk from "./components/InstitutionDesk";
import SchoolContextPicker from "./components/SchoolContextPicker";
import Shell, { type ViewKey } from "./components/Shell";
import { CommandView } from "./components/Views";
import TeacherDevelopmentView from "./components/TeacherDevelopmentView";
import { SchoolStudioView } from "./components/SchoolStudioView";
import FinanceWorkspace from "./components/FinanceWorkspace";
import LearnerDirectoryWorkspace from "./components/LearnerDirectoryWorkspace";
import TeacherClassroomWorkspace from "./components/TeacherClassroomWorkspace";
import TeacherHome from "./components/TeacherHome";
import TechnicalOperationsHome from "./components/TechnicalOperationsHome";
import LearningWorkspace from "./components/LearningWorkspace";
import FamilyLearningWorkspace from "./components/FamilyLearningWorkspace";
import StudentWorkspace from "./components/StudentWorkspace";
import type { BootstrapStatus, CommunitySignal } from "./domain/types";
import { buildOperationalPulse } from "./domain/rules";
import { bootstrapSchool, enrolLearner, inviteStaff, issueStudentCredential, loadBootstrapStatus, loadWorkspace, recordAssessment, recordAttendance, saveSchoolBrand, saveSchoolSetup, updateAccessStatus, updateSignalStatus, uploadSchoolLogo, type WorkspaceData } from "./lib/repository";
import { listApprovedSchoolContexts, resolveActiveSchoolContext, selectActiveSchoolContext, type SchoolMembershipContext } from "./lib/schoolContext";
import { supabase } from "./lib/supabase";
import { applyRoleAppIdentity } from "./lib/roleApp";
import { buildWorkspaceSearchIndex, type WorkspaceSearchItem } from "./lib/workspaceSearch";
import { canAuthority, canOpenView, defaultWorkspaceView } from "./lib/access";
import { userFacingError } from "./lib/userFacingError";

function WorkspaceApp() {
  const [view, setView] = useState<ViewKey>("command");
  const [searchTarget,setSearchTarget]=useState<WorkspaceSearchItem|null>(null);
  const learnerSearch=searchTarget?.kind==="learner"?searchTarget.subtitle.split(" · ")[0]||searchTarget.title:"";
  const recordId=(kind:WorkspaceSearchItem["kind"])=>searchTarget?.kind===kind?searchTarget.id.slice(searchTarget.id.indexOf(":")+1):undefined;
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);
  const [error, setError] = useState("");
  const [bootstrap, setBootstrap] = useState<BootstrapStatus | null>(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [schoolChoices,setSchoolChoices]=useState<SchoolMembershipContext[]|null>(null);

  async function enterWorkspace(){
    await resolveActiveSchoolContext();
    const data=await loadWorkspace();applyRoleAppIdentity(data.viewer.role);setWorkspace(data);setView(defaultWorkspaceView(data.viewer));setBootstrap(null);setSchoolChoices(null);setError("");
  }

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try{
        await resolveActiveSchoolContext();
        const data = await loadWorkspace();
        if (active) { applyRoleAppIdentity(data.viewer.role); setWorkspace(data); setView(defaultWorkspaceView(data.viewer)); setBootstrap(null); setError(""); }
      }catch(reason){
        const raw = reason instanceof Error ? reason.message : (reason && typeof reason === "object" && "message" in reason && typeof reason.message === "string" ? reason.message : "");
        if(raw==="DREEM_SCHOOL_SELECTION_REQUIRED"){
          try{const contexts=await listApprovedSchoolContexts();if(active){setSchoolChoices(contexts.memberships);setError("");}}catch(inner){if(active)setError(userFacingError(inner,"School choices could not be loaded. Check your connection and try again."));}return;
        }
        if (/no approved school membership|active school membership|attached to an active school/i.test(raw)) {
          try{
            const bootstrapState = await loadBootstrapStatus();
            if (active) { setBootstrap(bootstrapState); setError(""); }
            return;
          }catch(innerReason){
            if (active) setError(userFacingError(innerReason,"DREEM could not check your school access. Check your connection and try again."));
            return;
          }
        }
        if (active) setError(userFacingError(reason,"The school workspace could not be loaded. Check your connection and try again."));
      }
    }
    hydrate();
    return () => { active = false; };
  }, []);

  if(schoolChoices)return <SchoolContextPicker memberships={schoolChoices} onChoose={async schoolId=>{await selectActiveSchoolContext(schoolId,schoolChoices);await enterWorkspace();}} onSignOut={async()=>{await supabase?.auth.signOut();}}/>;
  if (error) return <div className="auth-screen"><div className="auth-card"><strong>DREEM</strong><h1>Workspace unavailable</h1><p>{error}</p><button onClick={() => window.location.reload()}>Try again</button></div></div>;
  if (bootstrap) return <BootstrapView status={bootstrap} onSignOut={async()=>{await supabase?.auth.signOut();}} onBootstrap={async(payload)=>{await bootstrapSchool(payload);await enterWorkspace();}} />;
  if (!workspace) return <div className="auth-screen"><div className="auth-card"><strong>DREEM</strong><p>Preparing your school workspace…</p><small>Loading your role, school context and today’s work.</small></div></div>;

  const addSignal = (signal: CommunitySignal) => setWorkspace((current) => current ? { ...current, signals: [signal, ...current.signals] } : current);
  const saveBrand = async (brand: WorkspaceData["brand"]) => { const saved = await saveSchoolBrand(brand); setWorkspace((current) => current ? { ...current, brand:saved } : current); };
  const saveSetup = async (setup: WorkspaceData["setup"]) => { const saved = await saveSchoolSetup(setup); setWorkspace((current) => current ? { ...current, setup:saved } : current); };
  const refreshWorkspace = async () => setWorkspace(await loadWorkspace());
  const moveSignal = async (signalId: string, status: CommunitySignal["status"]) => { await updateSignalStatus(signalId,status); setWorkspace((current) => current ? { ...current, signals:current.signals.map(item=>item.id===signalId?{...item,status}:item) } : current); };
  const openFeedback = () => setFeedbackOpen(true);
  const familyLearning = workspace.viewer.role === "student" || workspace.viewer.role === "parent";
  const isSchoolLeadership=canAuthority(workspace.viewer,"institutional_leadership")||canAuthority(workspace.viewer,"academics_approval")||canAuthority(workspace.viewer,"admissions_decision")||canAuthority(workspace.viewer,"finance_approval")||canAuthority(workspace.viewer,"transport_management");

  const navigate=(next:ViewKey)=>{if(canOpenView(workspace.viewer,next)){setSearchTarget(null);setView(next);}};
  return <>
    <Shell brand={workspace.brand} viewer={workspace.viewer} view={view} onView={navigate} onSearchResult={item=>{setSearchTarget(item);setView(item.view as ViewKey);}} signalCount={workspace.signals.filter((item) => item.status === "new").length} onFeedback={openFeedback} searchItems={buildWorkspaceSearchIndex(workspace)}>
      {view === "command" && (workspace.viewer.role==="it_admin"?<TechnicalOperationsHome/>:<InstitutionDesk workspace={workspace} onNavigate={navigate} onRecord={item=>{if(canOpenView(workspace.viewer,item.view)){setSearchTarget(item);setView(item.view);}}}>{workspace.viewer.role === "teacher" ? <TeacherHome workspace={workspace} onNavigate={navigate}/> : isSchoolLeadership ? <SchoolCommandCentre workspace={workspace} onNavigate={navigate}/> : <CommandView learners={workspace.learners} finance={workspace.finance} pulse={buildOperationalPulse(workspace.learners,workspace.finance,workspace.signals,workspace.cases)} signals={workspace.signals} />}</InstitutionDesk>)}
      {view === "admissions" && <AdmissionsView key={recordId("admission")??"admissions"} initialApplicationId={recordId("admission")} workspace={workspace} onRefresh={refreshWorkspace} onOpenLearners={()=>{setSearchTarget(null);setView("learners");}}/>}
      {view === "operations" && (workspace.viewer.role==="teacher"?<TeacherClassroomWorkspace workspace={workspace} onRefresh={refreshWorkspace}/>:<OperationalWorkflowsView workspace={workspace} onInviteStaff={inviteStaff} onUpdateAccess={updateAccessStatus} onEnrolLearner={enrolLearner} onIssueCredential={issueStudentCredential} onRecordAttendance={recordAttendance} onRecordAssessment={recordAssessment} onRefresh={refreshWorkspace} />)}
      {view === "academics" && <AcademicJourneyWorkspace workspace={workspace} onRefresh={refreshWorkspace} onOpenStudio={()=>navigate("studio")}/>}
      {view === "learning" && (workspace.viewer.role === "student" ? <StudentWorkspace workspace={workspace} onRefresh={refreshWorkspace}/> : familyLearning ? <FamilyLearningWorkspace workspace={workspace}/> : <LearningWorkspace workspace={workspace} onRefresh={refreshWorkspace}/>)}
      {view === "learners" && <LearnerDirectoryWorkspace initialQuery={learnerSearch} initialLearners={workspace.learners} brand={workspace.brand} role={workspace.viewer.role} authorityScopes={workspace.viewer.authorityScopes} />}
      {view === "credentials" && <CredentialCardStudio workspace={workspace} onRefresh={refreshWorkspace} />}
      {view === "teachers" && <TeacherDevelopmentView teachers={workspace.teachers} />}
      {view === "care" && <CareView key={recordId("case")??"care"} initialCaseId={recordId("case")} workspace={workspace} onRefresh={refreshWorkspace} />}
      {view === "transport" && (workspace.viewer.role === "security_guard" ? <SecurityGateView workspace={workspace} onRefresh={refreshWorkspace}/> : workspace.viewer.role === "driver" ? <DriverWorkspace workspace={workspace} onRefresh={refreshWorkspace}/> : workspace.viewer.role === "transport_manager" ? <TransportManagerWorkspace workspace={workspace} onRefresh={refreshWorkspace}/> : <TransportView workspace={workspace} onRefresh={refreshWorkspace}/>)}
      {view === "finance" && <FinanceWorkspace finance={workspace.finance} learners={workspace.learners} operations={workspace.operations} setup={workspace.setup} role={workspace.viewer.role} authorityScopes={workspace.viewer.authorityScopes} onRecorded={refreshWorkspace} />}
      {view === "signals" && <CommunicationsWorkspace role={workspace.viewer.role} authorityScopes={workspace.viewer.authorityScopes} signals={workspace.signals} onFeedback={openFeedback} onStatus={moveSignal} />}
      {view === "studio" && <SchoolStudioView brand={workspace.brand} setup={workspace.setup} memberships={workspace.operations.memberships} onSave={saveBrand} onSaveSetup={saveSetup} onUploadLogo={uploadSchoolLogo} onAuthorityChanged={refreshWorkspace} />}
    </Shell>
    <FeedbackDialog open={feedbackOpen} onClose={() => setFeedbackOpen(false)} onCreated={addSignal} />
  </>;
}

export default function App() {
  if(/^\/excellence\/?$/.test(window.location.pathname))return <SchoolExcellenceStandalone/>;
  if(/^\/payment\/ack\/[0-9a-fA-F-]{36}\/?$/.test(window.location.pathname))return <PaymentAcknowledgement/>;
  if(/^\/pta\/?$/.test(window.location.pathname))return <PtaStandaloneHome/>;
  if(/^\/pta\/admin\/?$/.test(window.location.pathname))return <PtaStandaloneAdmin/>;
  const publicPtaPath = window.location.pathname.match(/^\/pta\/([0-9a-fA-F-]{36})\/?$/);
  if(publicPtaPath)return <ParentPtaPortal campaignId={publicPtaPath[1]}/>;
  return <AuthGate><WorkspaceApp /></AuthGate>;
}
