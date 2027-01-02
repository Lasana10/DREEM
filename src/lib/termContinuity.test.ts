import {describe,expect,it} from "vitest";
import {demoSetup,demoAcademics} from "../domain/demo";
import {termContinuity,datesWithinTerm,termOwnershipGaps,termTimetableProposals,timetableConflict} from "./termContinuity";
import {validateSchoolSetup} from "./schoolSetupSafety";
import {academicActionMatchesYear} from "./academicReadiness";
describe("semester continuity",()=>{
 it("opens the approaching term during the school break, retaining the previous term",()=>{
  const state=termContinuity(demoSetup,"Africa/Douala",new Date("2027-01-02T12:00:00Z"));
  expect(state.current).toBeUndefined();
  expect(state.target?.id).toBe("term-2");
  expect(state.previous?.id).toBe("term-1");
  expect(termOwnershipGaps(demoAcademics.assignments,state.previous,state.target)).toHaveLength(1);
 });
 it("uses the school timezone at the midnight boundary and does not reopen a completed year",()=>{
  expect(termContinuity(demoSetup,"Africa/Douala",new Date("2027-01-03T23:30:00Z")).current?.id).toBe("term-2");
  expect(termContinuity(demoSetup,"Africa/Douala",new Date("2027-08-01T12:00:00Z")).target).toBeUndefined();
 });
 it("never offers a carryover if the class and subject already have a target assignment",()=>{
  const [source,target]=demoSetup.terms;
  const a=demoAcademics.assignments[0];
  expect(termOwnershipGaps([a,{...a,id:"target",termId:target.id}],source,target)).toEqual([]);
  expect(termOwnershipGaps([a],source,{...target,academicYearId:"different"})).toEqual([]);
 });
 it("prepares prior periods only after a new assignment, without duplicating scheduled periods",()=>{
  const [source,target]=demoSetup.terms,a=demoAcademics.assignments[0],p=demoAcademics.timetable[0];
  const next={...a,id:"new-assign",termId:target.id};
  expect(termTimetableProposals([a],[p],source,target)).toEqual([]);
  expect(termTimetableProposals([a,next],[p],source,target)).toEqual([{period:p,assignment:next,conflict:false}]);
  const copied={...p,id:"new-period",assignmentId:next.id,effectiveFrom:target.startsOn,effectiveTo:target.endsOn};
  expect(termTimetableProposals([a,next],[p,copied],source,target)).toEqual([]);
  const other={...next,id:"other",subjectId:"other-subject"};
  expect(termTimetableProposals([a,next,other],[p,{...copied,assignmentId:other.id}],source,target)[0]?.conflict).toBe(true);
 });
 it("rechecks actual timetable edits against matching room, teacher and class intervals",()=>{
  const [source,target]=demoSetup.terms,a=demoAcademics.assignments[0],p=demoAcademics.timetable[0];
  const next={...a,id:"target",termId:target.id};
  const unrelated={...next,id:"unrelated",classId:"another-class",teacherUserId:"other-teacher"};
  const booked={...p,id:"booking",assignmentId:unrelated.id,effectiveFrom:target.startsOn,effectiveTo:target.endsOn};
  const draft={...booked,assignmentId:next.id,room:" room 4a "};
  expect(timetableConflict([a,next,unrelated],[booked],draft)?.id).toBe("booking");
  expect(timetableConflict([a,next,unrelated],[booked],{...draft,startsAt:booked.endsAt,endsAt:"09:30"})).toBeUndefined();
  expect(timetableConflict([a,next,unrelated],[booked],{...draft,effectiveFrom:source.startsOn,effectiveTo:source.endsOn})).toBeUndefined();
 });
 it("blocks overlapping terms and duplicate order indices",()=>{
  const setup={...demoSetup,terms:demoSetup.terms.map((t,i)=>i===1?{...t,startsOn:"2026-12-18",orderIndex:1}:t)};
  expect(termContinuity(setup,"Africa/Douala",new Date("2027-01-02T12:00:00Z")).target).toBeUndefined();
  expect(validateSchoolSetup(setup).some(e=>e.includes("overlaps"))).toBe(true);
  expect(validateSchoolSetup(setup).some(e=>e.includes("unique positive order"))).toBe(true);
  expect(validateSchoolSetup({...demoSetup,terms:demoSetup.terms.map((t,i)=>i===1?{...t,orderIndex:7}:t)}).some(e=>e.includes("1–6"))).toBe(true);
 });
 it("rejects blank or out-of-term dates while retaining curriculum without a term",()=>{
  expect(academicActionMatchesYear("ay-1","class-1","",demoSetup)).toBe(false);
  expect(academicActionMatchesYear("ay-1","class-1",undefined,demoSetup)).toBe(true);
  expect(datesWithinTerm(demoSetup.terms[1],"2027-01-04","2027-03-31")).toBe(true);
  expect(datesWithinTerm(demoSetup.terms[1],"2026-12-18")).toBe(false);
  expect(datesWithinTerm(demoSetup.terms[1],"2027-03-31","2027-01-04")).toBe(false);
 });
});
