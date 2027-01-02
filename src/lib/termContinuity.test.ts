import {describe,expect,it} from "vitest";
import {demoSetup,demoAcademics} from "../domain/demo";
import {termContinuity,datesWithinTerm,termOwnershipGaps} from "./termContinuity";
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
