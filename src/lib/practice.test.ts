import {it,expect} from "vitest";
import {practice} from "./practice";
for(const lang of ["en","fr"] as const) for(const topic of [0,1,2,3]){
  it(lang+" practice "+topic,()=>{
    const seen=new Set<string>();
    for(let level=0;level<(topic<2?4:1);level++) for(let n=0;n<12;n++){
      const q=practice("o",lang,topic,n,level);
      expect(q).toEqual(practice("o",lang,topic,n,level));
      expect(q.outcomeId).toBe("o");
      expect(q.points).toBe(2);
      expect(seen.has(q.questionText)).toBe(false);
      seen.add(q.questionText);
      const [a,b]=q.questionText.match(/\d+/g)!.map(Number);
      if(topic<3) expect(+q.answerKey).toBe(topic===0?a*b:topic===1?a/b:a);
      else expect(q.questionText.toLowerCase()).toContain(q.answerKey.toLowerCase());
      expect(q.markingGuide).toContain(q.answerKey);
    }
  });
}
it("rejects missing objectives and invalid ranges",()=>{
  expect(()=>practice("","en",0,0,0)).toThrow();
  for(const i of [-1,12,0.5,NaN]) expect(()=>practice("a","fr",0,i,1)).toThrow();
});
