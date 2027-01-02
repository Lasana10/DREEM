import type { LearnerSummary } from "../domain/types";
import { resolveActiveSchoolContext } from "./schoolContext";
import { isSupabaseConfigured, supabase } from "./supabase";

export async function loadTeacherClassRoster(className:string):Promise<LearnerSummary[]>{
  const clean=className.trim();if(!clean)return[];
  if(!isSupabaseConfigured||!supabase)return[];
  const context=await resolveActiveSchoolContext();
  const rows:Record<string,unknown>[]=[];
  const pageSize=200;
  for(let offset=0;;offset+=pageSize){
    const {data,error}=await supabase.from("students").select("id,matricule,full_name,class_name,attendance_rate,risk_level,photo_url").eq("school_id",context.schoolId).eq("class_name",clean).is("merged_into_student_id",null).order("id").range(offset,offset+pageSize-1);
    if(error)throw error;
    rows.push(...(data??[]));
    if(!data||data.length<pageSize)break;
    if(offset>=9800)throw new Error("Class register exceeds the supported size. Contact school administration before recording attendance.");
  }
  if(new Set(rows.map(row=>row.id)).size!==rows.length)throw new Error("Class register changed while loading. Reopen the class before recording attendance.");
  return rows.sort((a,b)=>String(a.full_name).localeCompare(String(b.full_name))).map(row=>({
    id:String(row.id),matricule:String(row.matricule??""),name:String(row.full_name??"Learner"),className:String(row.class_name??clean),photoUrl:row.photo_url?String(row.photo_url):undefined,
    mastery:0,attendance:Number(row.attendance_rate??0),engagement:0,wellbeing:0,trend:0,nextAction:String(row.risk_level??"")==="critical"||String(row.risk_level??"")==="high"?"Review learner support":"No urgent follow-up",idStatus:"active" as const,
  }));
}
