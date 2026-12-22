export const fields=["title","source","verification","objective","lead","due","dependency","risk","quoteA","quoteB","budget","expected","received","committed","paid","evidence","review","lesson"] as const;
export type Plan=Record<typeof fields[number],string>;
export const blank=Object.fromEntries(fields.map(k=>[k,""])) as Plan;
export function totals(plan:Plan){
 const values=[plan.quoteA,plan.quoteB,plan.budget,plan.expected,plan.received,plan.committed,plan.paid];
 if(values.some(v=>v!==""&&!/^\d{1,12}$/.test(v)))throw Error("FCFA");
 const [a,b,budget,expected,received,committed,paid]=values.map(Number);
 return [
  plan.quoteA&&plan.quoteB?Math.abs(a-b):null,
  plan.budget&&plan.committed&&plan.paid?budget-committed-paid:null,
  plan.received&&plan.paid?received-paid:null,
  plan.expected&&plan.received?expected-received:null
 ];
}
export function readPlan(raw:string):Plan{
 if(raw.length>150000)throw Error();
 const {version,plan}=JSON.parse(raw);
 if(version!==1||!plan||fields.some(k=>typeof plan[k]!=="string"||plan[k].length>1200))throw Error();
 if(plan.due&&(!/^\d{4}-\d\d-\d\d$/.test(plan.due)||new Date(plan.due).toISOString().slice(0,10)!==plan.due))throw Error();
 totals(plan);
 return Object.fromEntries(fields.map(k=>[k,plan[k]])) as Plan;
}
export function deadline(plan:Plan){
 if(!plan.due||!plan.title.trim())throw Error();
 const stamp=new Date().toISOString().slice(0,19).replace(/[-:]/g,"")+"Z";
 const title=plan.title.replace(/[\r\n]+/g," ").replace(/[\\;,]/g,"\\$&");
 const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//DREEM//Operations//EN","BEGIN:VEVENT","UID:"+crypto.randomUUID()+"@dreem","DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:"+plan.due.replaceAll("-",""),"SUMMARY:"+title,"END:VEVENT","END:VCALENDAR"];
 return lines.map(line=>{
  let out="",bytes=0;
  for(const c of line){
   const n=new TextEncoder().encode(c).length;
   if(bytes+n>75){out+="\r\n ";bytes=1;}
   bytes+=n;out+=c;
  }
  return out;
 }).join("\r\n")+"\r\n";
}
