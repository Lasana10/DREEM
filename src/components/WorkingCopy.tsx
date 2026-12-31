import {useState} from "react";
import {useLanguage} from "../lib/useLanguage";
import "./WorkingCopy.css";
import { downloadDraftDocx } from "../lib/draftDocx";

function printText(title:string, body:string, label:string) {
 const frame=document.createElement("iframe");
 frame.title=label;
 frame.style.cssText="position:fixed;width:1px;height:1px;bottom:0;left:-10px;border:none";
 document.body.append(frame);
 try {
  const doc=frame.contentDocument, win=frame.contentWindow;
  if(!doc||!win)throw Error();
  doc.title=title;
  const heading=doc.createElement("h1"), content=doc.createElement("div");
  heading.textContent=title;
  content.textContent=body;
  doc.body.style.cssText="margin:12mm;font:12pt/1.55 Georgia,serif;white-space:pre-wrap;overflow-wrap:anywhere";
  doc.body.append(heading,content);
  win.addEventListener("afterprint",()=>frame.remove(),{once:true});
  setTimeout(()=>frame.remove(),60000);
  win.print();
 } catch(error){frame.remove();throw error}
}

export default function WorkingCopy({title,body}:{title:string;body:string}){
 const {text:t}=useLanguage();
 const [notice,setNotice]=useState({source:"",message:"",manual:false});
 const value=[title.trim(),body.trim()].filter(Boolean).join("\n\n");
 const report=(message:string,manual=false)=>setNotice({source:value,message,manual});
 const copy=async()=>{
  try{await navigator.clipboard.writeText(value);report(t("Copied. Choose the recipient before pasting.","Copié. Vérifiez le destinataire avant de coller."))}
  catch{report(t("Select and copy manually.","Sélectionnez et copiez manuellement."),true)}
 };
 function download(blob:Blob,name:string){
  const link=document.createElement("a"),url=URL.createObjectURL(blob);
  link.href=url;link.download=name;
  try{link.click();}finally{setTimeout(()=>URL.revokeObjectURL(url),30000);}
 }
 function save(){
  try{download(new Blob([value],{type:"text/plain;charset=utf-8"}),"DREEM.txt");}
  catch{report(t("Text export unavailable","Export texte indisponible"));}
 }
 function saveWord(){
  try{downloadDraftDocx(title,body,"DREEM-draft.docx");}
  catch{report(t("Word export unavailable. Copy or print the draft instead.","Export Word indisponible. Copiez ou imprimez le brouillon."));}
 }
 return <details className="workingCopy">
  <summary>{t("Preview, copy or print draft","Aperçu, copie ou impression du brouillon")}</summary>
  <p>{t("Private draft. Check the contents and audience. School approval still applies.","Brouillon privé. Vérifiez le contenu et les destinataires. La validation scolaire reste requise.")}</p>
  <article><strong>{title}</strong><div>{body}</div></article>
  <div className="copyActions">
   <button type="button" disabled={!value} onClick={copy}>{t("Copy text","Copier le texte")}</button>
   <button type="button" disabled={!value} onClick={save}>{t("Save text","Exporter le texte")}</button>
   <button type="button" disabled={!value} onClick={saveWord}>{t("Save Word (.docx)","Exporter Word (.docx)")}</button>
   <button type="button" disabled={!value} onClick={()=>{try{printText(title,body,t("Print","Impression"))}catch{report(t("Print unavailable","Impression indisponible"))}}}>{t("Print / PDF","Imprimer / PDF")}</button>
  </div>
  {notice.source===value&&notice.message&&<><p role="status">{notice.message}</p>{notice.manual&&<textarea readOnly rows={5} aria-label={t("Manual copy","Copie manuelle")} onFocus={e=>e.target.select()} value={value}/>}</>}
 </details>
}
