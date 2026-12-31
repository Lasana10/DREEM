const {JSDOM}=require("jsdom");
const {readFileSync}=require("node:fs");
const assert=require("node:assert/strict");
const vm=require("node:vm");
(async()=>{
 const dom=new JSDOM(readFileSync("public/field.html","utf8"),{runScripts:"dangerously"});
 const d=dom.window.document, select=d.querySelector("select"), area=d.querySelector("textarea"),input=d.querySelector("input");
 const pick=i=>{select.value=String(i);select.onchange()};
 assert.equal(select.options.length,11);
 for(let i=0;i<10;i++){pick(i);assert.ok(area.value.length>40);assert.equal(d.querySelectorAll("section:not([hidden])").length,1)}
 pick(0);const initial=area.value;
 area.value="<img src=x>\nFiche";area.oninput();
 assert.equal(d.querySelector("section img"),null);
 pick(1);pick(0);assert.equal(area.value,"<img src=x>\nFiche");
 const open=async sheet=>input.onchange({target:{files:[{size:90,text:async()=>JSON.stringify({sheet,format:"dreem-field-1",text:"Reopened"})}]}});
 dom.window.confirm=()=>true;
 await open("1");assert.notEqual(area.value,"Reopened");
 await open("0");assert.equal(area.value,"Reopened");
 d.querySelector("#restore").click();assert.equal(area.value,initial);
 dom.window.close();
 const handlers={},cache={match:async path=>path==="/field.html"?new Response("offline sheet"):undefined};
 vm.runInNewContext(readFileSync("public/sw.js","utf8"),{self:{location:{origin:"https://school.test"},addEventListener:(k,f)=>handlers[k]=f},URL,Response,caches:{open:async()=>cache},fetch:async req=>{if(!req.status)throw Error();return new Response("server",{status:req.status})}});
 for(const status of [0,503,401,200]){
  let res;
  handlers.fetch({request:{mode:"navigate",method:"GET",url:"https://school.test/field",status},respondWith:p=>res=p});
  assert.equal(await (await res).text(),[0,503].includes(status)?"offline sheet":"server");
 }
 console.log("PASS ten sheets, literal text, switching, wrong-file rejection, reopen, reset, disconnected/503 fallback and 401/200 preservation");
})().catch(e=>{console.error(e);process.exitCode=1});
