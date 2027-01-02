import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";

const root=process.env.DREEM_SMOKE_URL??"http://127.0.0.1:4173/";
await mkdir("mobile-smoke-artifacts",{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const device of [
   {name:"android-phone",viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2},
   {name:"narrow-phone",viewport:{width:320,height:690},isMobile:true,hasTouch:true,deviceScaleFactor:2},
   {name:"desktop",viewport:{width:1280,height:800},isMobile:false,hasTouch:false,deviceScaleFactor:1}
 ]){
   const context=await browser.newContext({viewport:device.viewport,isMobile:device.isMobile,hasTouch:device.hasTouch,deviceScaleFactor:device.deviceScaleFactor,locale:"en-CM"});
   const page=await context.newPage();
   const pageErrors=[];
   page.on("pageerror",error=>pageErrors.push(error.message));
   const response=await page.goto(root,{waitUntil:"domcontentloaded",timeout:30000});
   assert(response?.ok(),device.name+": application must respond successfully");
   await page.locator("#root").waitFor({state:"visible",timeout:15000});
   await page.waitForTimeout(1000);
   const metrics=await page.evaluate(()=>({
     bodyText:document.body.innerText.trim().length,
     contentWidth:document.documentElement.scrollWidth,
     viewportWidth:document.documentElement.clientWidth,
     rootElements:document.querySelector("#root")?.childElementCount??0,
   }));
   assert(metrics.rootElements>0,device.name+": React app must mount");
   assert(metrics.bodyText>15,device.name+": UI must render readable content, not an empty shell");
   assert(metrics.contentWidth<=metrics.viewportWidth+4,device.name+": horizontal overflow "+JSON.stringify(metrics));
   assert.equal(pageErrors.length,0,device.name+": uncaught browser exceptions: "+pageErrors.join("; "));
   await page.screenshot({path:"mobile-smoke-artifacts/"+device.name+".png",fullPage:true});
   console.log(device.name+": smoke passed "+JSON.stringify(metrics));
   await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:20000});
   await context.setOffline(true);
   await page.goto(new URL("/field.html",root).href,{waitUntil:"domcontentloaded"});
   const sheets=page.getByRole("combobox",{name:"Sheet / Fiche"});
   await sheets.selectOption("2");
   await page.getByText(/Adapt this sheet/).click();
   const text=page.getByRole("textbox",{name:/Working text/});
   const draft="Share 12 counters equally. · Répartis 12 jetons à parts égales.";
   await text.fill(draft);
   await sheets.selectOption("7");
   await sheets.selectOption("2");
   assert.equal(await text.inputValue(),draft);
   const download=page.waitForEvent("download",{timeout:10000});
   await page.getByRole("button",{name:/Save draft/}).click();
   const file=await (await download).path();
   assert.ok(file);
   await page.reload({waitUntil:"domcontentloaded"});
   await sheets.selectOption("2");
   await page.getByText(/Adapt this sheet/).click();
   await page.locator('input[type="file"]').setInputFiles(file);
   await page.getByText(draft,{exact:true}).first().waitFor({state:"visible",timeout:5000});
   assert.equal(await text.inputValue(),draft);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+4),device.name+" field overflow");
   await page.screenshot({path:"mobile-smoke-artifacts/"+device.name+"-field.png",fullPage:true});
   await context.setOffline(false);
   await page.reload({waitUntil:"domcontentloaded"});
   assert.equal(await sheets.locator("option").count(),11);
   assert.deepEqual(pageErrors,[]);
   console.log(device.name+": offline field edit, export, restart, reopen and reconnect passed");
   await context.close();
 }
}finally{await browser.close();}
