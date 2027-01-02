import type {SchoolSetup, TeachingAssignmentSummary, TermConfig, TimetableEntrySummary} from "../domain/types";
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

/** Suggest only the previous term's final active recurring periods, after a new
 * teaching assignment exists. Never create periods without explicit confirmation. */
export function termTimetableProposals(assignments:TeachingAssignmentSummary[],periods:TimetableEntrySummary[],source:TermConfig|undefined,target:TermConfig|undefined){
 if(!source||!target||source.id===target.id||source.academicYearId!==target.academicYearId)return [];
 const prior=assignments.filter(a=>a.termId===source.id&&a.academicYearId===source.academicYearId&&["active","completed"].includes(a.status));
 const next=assignments.filter(a=>a.termId===target.id&&a.academicYearId===target.academicYearId&&a.status==="active");
 const byId=new Map(next.map(a=>[a.id,a]));
 const occupied=periods.filter(p=>p.status!=="cancelled"&&byId.has(p.assignmentId)&&p.effectiveFrom<=target.endsOn&&target.startsOn<=p.effectiveTo);
 const result:{period:TimetableEntrySummary;assignment:TeachingAssignmentSummary;conflict:boolean}[]=[];
 for(const p of periods){
  const old=prior.find(a=>a.id===p.assignmentId);
  if(!old||p.status!=="active"||p.effectiveFrom>source.endsOn||p.effectiveTo<source.endsOn)continue;
  const assignment=next.find(a=>a.classId===old.classId&&a.subjectId===old.subjectId);
  if(!assignment)continue;
  const same=occupied.some(e=>e.assignmentId===assignment.id&&e.weekday===p.weekday&&e.startsAt.slice(0,5)===p.startsAt.slice(0,5)&&e.endsAt.slice(0,5)===p.endsAt.slice(0,5));
  if(same)continue;
  const conflict=!!timetableConflict(assignments,periods,{assignmentId:assignment.id,weekday:p.weekday,startsAt:p.startsAt,endsAt:p.endsAt,room:p.room,effectiveFrom:target.startsOn,effectiveTo:target.endsOn});
  result.push({period:p,assignment,conflict});
 }
 return result;
}

export function timetableConflict(assignments:TeachingAssignmentSummary[],periods:TimetableEntrySummary[],draft:{assignmentId:string;weekday:number;startsAt:string;endsAt:string;room?:string;effectiveFrom:string;effectiveTo:string}){
 const chosen=assignments.find(a=>a.id===draft.assignmentId);
 if(!chosen)return undefined;
 const related=new Map(assignments.filter(a=>a.termId===chosen.termId&&a.status!=="cancelled").map(a=>[a.id,a]));
 return periods.find(p=>{
  const a=related.get(p.assignmentId);
  return !!a&&p.status!=="cancelled"&&p.weekday===draft.weekday&&p.effectiveFrom<=draft.effectiveTo&&draft.effectiveFrom<=p.effectiveTo&&p.startsAt.slice(0,5)<draft.endsAt.slice(0,5)&&draft.startsAt.slice(0,5)<p.endsAt.slice(0,5)&&(a.classId===chosen.classId||a.teacherUserId===chosen.teacherUserId||!!draft.room?.trim()&&draft.room.trim().toLowerCase()===p.room?.trim().toLowerCase());
 });
}
