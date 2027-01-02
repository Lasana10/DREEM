// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { demoAcademics, demoAdmissions, demoBrand, demoFinance, demoLearners, demoSetup, demoSignals, demoStudentCases, demoTeachers, demoTransport } from "../domain/demo";
import type { WorkspaceData } from "../lib/repository";
import CareView from "./CareView";

const openStudentCase=vi.fn();
const progressStudentCase=vi.fn();

vi.mock("../lib/repository",async()=>{
  const actual=await vi.importActual<typeof import("../lib/repository")>("../lib/repository");
  return {...actual,openStudentCase:(...args:unknown[])=>openStudentCase(...args),progressStudentCase:(...args:unknown[])=>progressStudentCase(...args)};
});

const workspace:WorkspaceData={
  viewer:{name:"Test Principal",email:"principal@example.test",role:"principal"},brand:demoBrand,setup:demoSetup,
  operations:{invitations:[],memberships:[{id:"m1",profileId:"staff-1",name:"Care Lead",role:"academic_head",status:"approved"}],recentAttendance:0,recentAssessments:0},
  learners:demoLearners,teachers:demoTeachers,signals:demoSignals,cases:demoStudentCases,admissions:demoAdmissions,academics:demoAcademics,transport:demoTransport,finance:demoFinance,
};

describe("Care and safeguarding workflow",()=>{
  beforeEach(()=>{vi.clearAllMocks();openStudentCase.mockResolvedValue({caseId:"case-2",caseNumber:"DCS-26-NEW",status:"assigned"});progressStudentCase.mockResolvedValue({caseId:"case-demo-1",status:"resolved"});});
  afterEach(()=>cleanup());

  it("opens a learner support case with an owner and review date",async()=>{
    const onRefresh=vi.fn().mockResolvedValue(undefined);
    render(<CareView workspace={workspace} onRefresh={onRefresh}/>);
    fireEvent.click(screen.getByRole("button",{name:"Open a new support case"}));
    fireEvent.change(screen.getByLabelText("Learner"),{target:{value:"2"}});
    fireEvent.change(screen.getByLabelText("Category"),{target:{value:"safeguarding"}});
    fireEvent.change(screen.getByLabelText("Priority"),{target:{value:"urgent"}});
    fireEvent.change(screen.getAllByLabelText("Assign to")[0],{target:{value:"staff-1"}});
    fireEvent.change(screen.getByLabelText("Case title"),{target:{value:"Immediate learner welfare review"}});
    fireEvent.change(screen.getByLabelText("Factual summary"),{target:{value:"A dated concern was reported and immediate leadership review is required."}});
    fireEvent.click(screen.getByRole("button",{name:/open support case/i}));
    await waitFor(()=>expect(openStudentCase).toHaveBeenCalledWith(expect.objectContaining({studentId:"2",category:"safeguarding",priority:"urgent",assignedTo:"staff-1"})));
    expect(await screen.findByText(/DCS-26-NEW/)).toBeInTheDocument();
    expect(onRefresh).toHaveBeenCalled();
  });

  it("requires an action note when progressing a case",async()=>{
    render(<CareView workspace={workspace} onRefresh={vi.fn().mockResolvedValue(undefined)}/>);
    fireEvent.change(screen.getByLabelText("Next state"),{target:{value:"resolved"}});
    fireEvent.change(screen.getByLabelText("Action / outcome"),{target:{value:"Support action completed and the learner response was reviewed."}});
    fireEvent.click(screen.getByRole("button",{name:/record case action/i}));
    await waitFor(()=>expect(progressStudentCase).toHaveBeenCalledWith(expect.objectContaining({caseId:"case-demo-1",targetStatus:"resolved"})));
  });
});
it("links an assisted observation to the selected learner and requires a review date",async()=>{
 openStudentCase.mockResolvedValue({caseId:"case-2",caseNumber:"TEST"});
 const school={...workspace,cases:[],setup:{...workspace.setup,classes:[{...workspace.setup.classes[0],id:"c",name:workspace.learners[0].className}]},academics:{...workspace.academics,curriculumOutcomes:[{...workspace.academics.curriculumOutcomes[0],id:"goal",code:"M1",classId:"c",status:"active" as const}]}};
 render(<CareView workspace={school} onRefresh={async()=>{}}/>);
 const change=(label:string,value:string)=>fireEvent.change(screen.getAllByLabelText(label)[0],{target:{value}});
 change("Learner",workspace.learners[0].id);
 change("Class objective","goal");
 change("Observed performance","2");
 change("Case title","Practice");
 change("Factual summary","Used a worked example");
 const submit=screen.getByRole("button",{name:/open support case/i});
 fireEvent.click(submit);
 expect(screen.getByRole("alert")).toHaveTextContent(/review date/);
 change("Review due","2027-01-12");
 fireEvent.click(submit);
 await waitFor(()=>expect(openStudentCase).toHaveBeenCalledWith(expect.objectContaining({summary:expect.stringContaining("M1 [goal] · With guidance")})));
 cleanup();
});

it("opens the requested case without defaulting to another case",()=>{
  const second={...demoStudentCases[0],id:"second-case",caseNumber:"SECOND"};
  const school={...workspace,cases:[demoStudentCases[0],second]};
  const {unmount}=render(<CareView workspace={school} initialCaseId={second.id} onRefresh={async()=>{}}/>);
  expect(screen.getByLabelText("Working on")).toHaveValue(second.id);
  unmount();
  render(<CareView workspace={school} initialCaseId="missing" onRefresh={async()=>{}}/>);
  expect(screen.getByLabelText("Working on")).toHaveValue("");
  cleanup();
});
