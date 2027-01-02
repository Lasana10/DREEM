import type {SchoolSetup, TeachingAssignmentSummary, TermConfig} from "../domain/types";
import {academicReadiness} from "./academicReadiness";
import {schoolClock} from "./academicWeek";

export function termContinuity(setup:SchoolSetup,timezone:string,date:Date=new Date()){
 const today=schoolClock(date,timezone||"Africa/Douala").date;
 const state=academicReadiness(setup);
 const terms=[...state.terms].filter(t=>t.startsOn&&t.endsOn&&t.startsOn<=t.endsOn).sort((a,b)=>a.startsOn.localeCompare(b.startsOn)||a.orderIndex-b.orderIndex);
 const current=terms.filter(t=>t.startsOn<=today&&today<=t.endsOn);
 const overlap=terms.some((t,i)=>i>0&&terms.slice(0,i).some(p=>p.endsOn>=t.startsOn));
 const upcoming=terms.find(t=>t.startsOn>today);
 const target=overlap?undefined:current[0]??upcoming;
 const previous=target?[...terms].reverse().find(t=>t.endsOn<target.startsOn):undefined;
 return {today,terms,overlap,current:overlap?undefined:current[0],upcoming,target,previous,year:state.year};
}
export function datesWithinTerm(term:TermConfig|undefined,from:string,to=from){
 return !!term&&!!from&&!!to&&from<=to&&term.startsOn<=from&&to<=term.endsOn;
}
export function termOwnershipGaps(assignments:TeachingAssignmentSummary[],source:TermConfig|undefined,target:TermConfig|undefined){
 if(!source||!target||source.id===target.id||source.academicYearId!==target.academicYearId)return [];
 const existing=new Set(assignments.filter(a=>a.termId===target.id).map(a=>JSON.stringify([a.classId,a.subjectId])));
 return assignments.filter(a=>a.termId===source.id&&a.academicYearId===target.academicYearId&&["active","completed"].includes(a.status)&&!existing.has(JSON.stringify([a.classId,a.subjectId])));
}
