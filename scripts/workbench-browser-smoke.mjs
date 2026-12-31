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
}finally{await browser.close();}
console.log("Synthetic desktop and mobile workbench visual acceptance passed.");
