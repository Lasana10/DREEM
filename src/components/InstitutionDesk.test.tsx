// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import {cleanup,fireEvent,render,screen,within} from "@testing-library/react";
import {afterEach,expect,it,vi} from "vitest";
import {demoAcademics,demoAdmissions,demoBrand,demoFinance,demoLearners,demoSetup,demoSignals,demoStudentCases,demoTeachers,demoTransport} from "../domain/demo";
import type {WorkspaceData} from "../lib/repository";
import InstitutionDesk from "./InstitutionDesk";
import {LanguageContext} from "../lib/languageContext";
const baseline:WorkspaceData={
 viewer:{id:"lead",name:"Leader",email:"lead@example.test",role:"principal",authorityScopes:["institutional_leadership","admissions_decision","academics_approval","safeguarding"]},
 brand:demoBrand,setup:demoSetup,operations:{invitations:[],memberships:[],recentAttendance:0,recentAssessments:0},
 learners:demoLearners,teachers:demoTeachers,signals:demoSignals,cases:demoStudentCases,admissions:[{...demoAdmissions[0],status:"under_review"}],academics:demoAcademics,transport:demoTransport,finance:demoFinance,
};
afterEach(cleanup);
it("filters responsibilities and opens the exact selected admission record",()=>{
 const onRecord=vi.fn(),onNavigate=vi.fn();
 render(<InstitutionDesk workspace={baseline} onRecord={onRecord} onNavigate={onNavigate}><p>Preserved detail</p></InstitutionDesk>);
 fireEvent.change(screen.getByPlaceholderText("Find a responsibility…"),{target:{value:"admissions"}});
 fireEvent.click(screen.getByRole("button",{name:/Admissions awaiting decision/}));
 const detail=screen.getByRole("complementary",{name:"Selected work"});
 fireEvent.click(within(detail).getByRole("button",{name:new RegExp(baseline.admissions[0].learnerName)}));
 expect(onRecord).toHaveBeenCalledWith(expect.objectContaining({id:"admission:"+baseline.admissions[0].id,view:"admissions"}));
 fireEvent.click(within(detail).getByRole("button",{name:"Open authorised workspace"}));
 expect(onNavigate).toHaveBeenCalledWith("admissions");
 expect(screen.getByText("Preserved detail")).toBeInTheDocument();
});
it("does not disclose leadership actions to a teacher with only delivery authority",()=>{
 const teacher:WorkspaceData={...baseline,viewer:{id:"t1",name:"Teacher",email:"teacher@example.test",role:"teacher",authorityScopes:["academics_delivery"]}};
 render(<LanguageContext.Provider value={{language:"fr",setLanguage:()=>undefined,toggle:()=>undefined,text:(_en,fr)=>fr}}><InstitutionDesk workspace={teacher} onRecord={vi.fn()} onNavigate={vi.fn()}/></LanguageContext.Provider>);
 expect(screen.getByRole("heading",{name:"Votre journée d’enseignement"})).toBeInTheDocument();
 expect(screen.queryByText("Décisions d'admission attendues")).not.toBeInTheDocument();
 expect(screen.queryByText("Contrôle financier")).not.toBeInTheDocument();
 expect(screen.getByRole("tab",{name:/En attente/})).toBeInTheDocument();
});

it("keeps classroom tools available independently of outstanding interventions",()=>{
 const teacher:WorkspaceData={...baseline,viewer:{id:"t1",name:"Teacher",email:"teacher@example.test",role:"teacher",authorityScopes:["academics_delivery"]}};
 const onNavigate=vi.fn();
 render(<InstitutionDesk workspace={teacher} onRecord={vi.fn()} onNavigate={onNavigate}/>);
 expect(screen.getByRole("region",{name:"Teaching timetable"})).toBeVisible();
 fireEvent.click(screen.getByRole("button",{name:"Classes, attendance & timetable"}));
 expect(onNavigate).toHaveBeenCalledWith("operations");
});
