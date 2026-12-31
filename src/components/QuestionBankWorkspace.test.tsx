// @vitest-environment jsdom
import {fireEvent,render,screen,waitFor} from "@testing-library/react";
import {expect,it,vi} from "vitest";
import type {WorkspaceData} from "../lib/repository";
import QuestionBankWorkspace from "./QuestionBankWorkspace";
const save=vi.fn();
vi.mock("../lib/questionBank",()=>({fetchQuestionBank:async()=>[],saveQuestionDraft:(draft:unknown)=>save(draft)}));
vi.mock("./QuestionImportPanel",()=>({default:()=>null}));
vi.mock("./AssessmentPaperComposer",()=>({default:()=>null}));
it("transfers exact supplementary content into the assigned editor without publishing",async()=>{
 const scope={status:"active",subjectId:"math",classId:"c",academicYearId:"y"};
 const workspace={viewer:{id:"t"},brand:{name:"Test"},setup:{classes:[]},academics:{
  assignments:[{...scope,teacherUserId:"t"}],
  curriculumOutcomes:[{...scope,id:"o",code:"M",titleEn:"Equal groups"},{...scope,id:"other",classId:"other",titleEn:"Ineligible"}]
 }} as unknown as WorkspaceData;
 render(<QuestionBankWorkspace teacher reviewer={false} workspace={workspace}/>);
 fireEvent.click(screen.getByText(/Question Box/));
 fireEvent.click(screen.getByRole("checkbox"));
 const adapt=screen.getByText("Adapt in editor") as HTMLButtonElement;
 await waitFor(()=>expect(adapt.disabled).toBe(false));
 expect(screen.queryByText(/Ineligible/)).toBeNull();
 fireEvent.click(adapt);
 expect(save).not.toHaveBeenCalled();
 const question=screen.getByLabelText("Question") as HTMLTextAreaElement;
 expect(question.value).toContain("2 pots");
 fireEvent.change(question,{target:{value:question.value+" Draw it."}});
 fireEvent.click(screen.getByText("Save draft"));
 await waitFor(()=>expect(save).toHaveBeenCalledWith(expect.objectContaining({outcomeId:"o",points:2,answerKey:"4",questionText:expect.stringContaining("Draw it."),markingGuide:expect.stringContaining("2 × 2 = 4")})));
});
