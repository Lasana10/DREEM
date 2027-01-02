import {chromium} from "playwright";
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
const root="http://127.0.0.1:4180/scripts/workbench-fixture.html";
const out="mobile-smoke-artifacts/workbench";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const [role,width,height] of [["principal",1440,1000],["principal",390,844],["teacher",1440,1000],["accountant",1440,1000]]){
  const page=await browser.newPage({viewport:{width,height}});
  await page.goto(root+"?role="+role+"&before=1");
  await page.locator(".shell").waitFor();
  await page.screenshot({path:out+"/"+role+"-"+width+"-before.png",fullPage:true});
  await page.goto(root+"?role="+role);
  await page.locator(".dreem-institution").waitFor();
  if(role==="principal"||role==="teacher")await page.locator(".institution-desk").waitFor();
  if(role==="teacher"){
   await page.getByRole("region",{name:"Teaching timetable"}).waitFor();
   await page.getByRole("button",{name:"Classes, attendance & timetable"}).waitFor();
  }
  if(width===390){
   await page.getByRole("button",{name:"Switch to French"}).waitFor();
   await page.getByRole("textbox",{name:"Search school records and workspaces"}).waitFor();
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"unexpected horizontal overflow for "+role+" "+width);
  await page.screenshot({path:out+"/"+role+"-"+width+"-after.png",fullPage:true});
  if(role==="principal"){
   await page.getByPlaceholder("Find a responsibility…").fill("admissions");
   await page.getByRole("button",{name:/Admissions awaiting decision/}).click();
   const record=page.locator(".desk-records button").first();
   await record.waitFor();
   await record.click();
   await page.locator('select[name="applicationId"]').waitFor();
   assert.equal(await page.locator('select[name="applicationId"]').inputValue(),"admission-demo-1","exact admission was not selected");
   await page.screenshot({path:out+"/principal-"+width+"-record.png",fullPage:true});
  }
  await page.close();
 }
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.clock.setFixedTime(new Date("2027-01-02T12:00:00Z"));
  await page.goto(root+"?role=principal&view=academics");
  const planning=page.getByRole("region",{name:"Term preparation"});
  await planning.waitFor();
  assert.equal(await planning.getByLabel("Working term").inputValue(),"term-2");
  await planning.getByText("Review teaching continuity from Term 1").click();
  await planning.getByRole("button",{name:"Prepare assignment"}).click();
  const ownership=page.locator("#academic-stage-2");
  assert.equal(await ownership.getByRole("button",{name:"Close Teaching ownership"}).getAttribute("aria-expanded"),"true");
  assert.equal(await ownership.getByLabel("Term",{exact:true}).inputValue(),"term-2");
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"academic mobile overflow");
  await page.screenshot({path:out+"/semester-preparation-"+width+".png",fullPage:true});
  await ownership.screenshot({path:out+"/semester-assignment-"+width+".png"});
  await page.goto(root+"?role=principal&view=academics&carryover=1");
  const timetable=page.getByRole("region",{name:"Term preparation"});
  await timetable.getByText("Review previous timetable").click();
  await timetable.getByRole("button",{name:"Prepare period"}).click();
  const schedule=page.locator("#academic-stage-3");
  assert.equal(await schedule.getByLabel("Teaching assignment",{exact:true}).inputValue(),"synthetic-term-2");
  assert.equal(await schedule.getByLabel("Effective from").inputValue(),"2027-01-04");
  assert.equal(await schedule.getByLabel("Effective to").inputValue(),"2027-03-31");
  await schedule.getByText("No periods recorded in the selected term.").waitFor();
  await schedule.screenshot({path:out+"/semester-timetable-"+width+".png"});
  await page.goto(root+"?role=teacher");
  await page.getByText("No teaching assignment for Term 2.",{exact:false}).waitFor();
  await page.goto(root+"?role=teacher&view=operations");
  await page.getByLabel("Working term").waitFor();
  assert.equal(await page.getByLabel("Working term").inputValue(),"term-2");
  await page.getByText("No active teaching assignment in this term.",{exact:false}).waitFor();
  await page.getByLabel("Working term").selectOption("term-1");
  await page.getByLabel("Working class").selectOption("Form 4A");
  await page.getByRole("heading",{name:"Form 4A",exact:true}).waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"classroom mobile overflow");
  await page.screenshot({path:out+"/semester-classroom-"+width+".png",fullPage:true});
  await page.close();
 }
}finally{await browser.close();}
console.log("Synthetic desktop and mobile workbench visual acceptance passed.");
