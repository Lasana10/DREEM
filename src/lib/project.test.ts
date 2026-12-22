import {it,expect} from "vitest";
import {blank,deadline,totals,readPlan} from "./project";
const plan={...blank,title:"Club, A\nBEGIN:VEVENT",due:"2027-02-10",received:"20",budget:"60",paid:"30",committed:"40",expected:"80"};
it("keeps cash, projections and unpaid obligations distinct",()=>{
 expect(totals(plan)).toEqual([null,-10,-10,60]);
 expect(totals(blank)).toEqual([null,null,null,null]);
});
it("round trips drafts and rejects bad data",()=>{
 const read=(p:unknown)=>readPlan(JSON.stringify({version:1,plan:p}));
 expect(read(plan)).toEqual(plan);
 for(const bad of [{due:"2027-02-30"},{paid:"-1"},{paid:"1e5"},{title:[]}])expect(()=>read({...plan,...bad})).toThrow();
});
it("escapes calendar content and preserves the local date",()=>{
 const ics=deadline(plan);
 expect(ics).toContain("DATE:20270210");
 expect(ics.match(/\r\nBEGIN:VEVENT/g)).toHaveLength(1);
});
