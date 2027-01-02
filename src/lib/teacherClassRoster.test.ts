import {describe,expect,it,vi,beforeEach} from "vitest";
const query=vi.hoisted(()=>({range:vi.fn(),eq:vi.fn(),is:vi.fn(),order:vi.fn(),select:vi.fn()}));
vi.mock("./supabase",()=>({isSupabaseConfigured:true,supabase:{from:()=>query}}));
vi.mock("./schoolContext",()=>({resolveActiveSchoolContext:async()=>({schoolId:"school-a"})}));
import {loadTeacherClassRoster} from "./teacherClassRoster";
const row=(i:number)=>({id:String(i),full_name:"Learner "+String(i).padStart(3,"0"),class_name:"Class 6"});
beforeEach(()=>{vi.clearAllMocks();query.range.mockReset();for(const name of ["select","eq","is","order"] as const)query[name].mockReturnValue(query);});
describe("teacher class register",()=>{
 it("fetches the entire scoped register across the page boundary",async()=>{
  query.range.mockResolvedValueOnce({data:Array.from({length:200},(_,i)=>row(i)),error:null}).mockResolvedValueOnce({data:[row(200)],error:null});
  const result=await loadTeacherClassRoster(" Class 6 ");
  expect(result).toHaveLength(201);
  expect(query.eq).toHaveBeenCalledWith("school_id","school-a");
  expect(query.eq).toHaveBeenCalledWith("class_name","Class 6");
  expect(query.order).toHaveBeenCalledWith("id");
  expect(query.range.mock.calls).toEqual([[0,199],[200,399]]);
 });
 it("distinguishes legitimate empty registers and failed queries",async()=>{
  query.range.mockResolvedValueOnce({data:[],error:null}).mockResolvedValueOnce({error:new Error("offline")});
  expect(await loadTeacherClassRoster("Class 6")).toEqual([]);
  await expect(loadTeacherClassRoster("Class 6")).rejects.toThrow("offline");
 });
 it("rejects duplicate IDs across page boundaries",async()=>{
  query.range.mockResolvedValueOnce({data:Array.from({length:200},(_,i)=>row(i)),error:null}).mockResolvedValueOnce({data:[row(199)],error:null});
  await expect(loadTeacherClassRoster("Class 6")).rejects.toThrow("changed while loading");
 });
});
