import { beforeEach, expect, it, vi } from "vitest";

const db=vi.hoisted(()=>({from:vi.fn(),rows:{} as Record<string,unknown>,calls:[] as Array<{table:string;field:string;ids:string[]}>}));
vi.mock("./supabase",()=>({isSupabaseConfigured:true,isDemoMode:false,supabase:{from:db.from}}));
vi.mock("./schoolContext",()=>({resolveActiveSchoolContext:async()=>({schoolId:"school-a",userId:"actor-a"})}));
import {loadLearnerOneFile} from "./repository";

beforeEach(()=>{
 db.calls=[];db.rows={students:{id:"learner-a",full_name:"Learner"},dreem_student_guardians:[{guardian_id:"guardian-a"}],dreem_marks:[{assessment_id:"assessment-a",score:7},{assessment_id:"assessment-a",score:8}],dreem_transport_assignments:{route_id:"route-a",pickup_stop_id:"stop-a",dropoff_stop_id:"stop-b",status:"active"},dreem_guardians:[{id:"guardian-a",full_name:"Parent"}],dreem_assessments:[{id:"assessment-a",title:"Math",max_score:10}],dreem_transport_routes:[{id:"route-a",name:"Route A"}],dreem_transport_stops:[{id:"stop-a",name:"Stop A"},{id:"stop-b",name:"Stop B"}]};
 db.from.mockReset().mockImplementation((table:string)=>{
  const query={select:()=>query,eq:()=>query,neq:()=>query,is:()=>query,order:()=>query,limit:()=>query,single:()=>query,maybeSingle:()=>query,
    in:(field:string,ids:string[])=>{db.calls.push({table,field,ids});return query;},
    then:(resolve:(value:unknown)=>unknown)=>Promise.resolve({data:db.rows[table]??null,error:null}).then(resolve)};
  return query;
 });
});

it("limits related entity queries to this learner's references and deduplicates them",async()=>{
 const result=await loadLearnerOneFile("learner-a");
 expect(db.calls).toEqual([
  {table:"dreem_guardians",field:"id",ids:["guardian-a"]},
  {table:"dreem_assessments",field:"id",ids:["assessment-a"]},
  {table:"dreem_transport_routes",field:"id",ids:["route-a"]},
  {table:"dreem_transport_stops",field:"id",ids:["stop-a","stop-b"]},
 ]);
 expect(result.guardians[0].name).toBe("Parent");
 expect(result.assessments.map(x=>x.title)).toEqual(["Math","Math"]);
 expect(result.transport?.dropoffStop).toBe("Stop B");
});

it("does not fetch unrelated tables when the learner has no relationships",async()=>{
 db.rows.dreem_student_guardians=[];db.rows.dreem_marks=[];db.rows.dreem_transport_assignments=null;
 const result=await loadLearnerOneFile("learner-a");
 expect(db.calls).toEqual([]);
 expect(db.from.mock.calls.map(([table])=>table)).not.toContain("dreem_guardians");
 expect(result.guardians).toEqual([]);
 expect(result.transport).toBeUndefined();
});
