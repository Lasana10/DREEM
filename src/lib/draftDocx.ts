// Minimal, dependency-free Office Open XML package for plain editable drafts.
// Stored ZIP entries are sufficient for these small local documents.
const encoder=new TextEncoder();
const xml=(value:string)=>Array.from(value).filter(ch=>{
 const n=ch.codePointAt(0)!;
 return n===9||n===10||n===13||(n>=32&&n<=0xd7ff)||(n>=0xe000&&n<=0xfffd)||(n>=0x10000&&n<=0x10ffff);
}).join("").replace(/[&<>]/g,ch=>ch==="&"?"&amp;":ch==="<"?"&lt;":"&gt;");
const declaration='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const crcTable=Uint32Array.from({length:256},(_,index)=>{
 let value=index;
 for(let bit=0;bit<8;bit++)value=value&1?0xedb88320^(value>>>1):value>>>1;
 return value>>>0;
});
function crc32(bytes:Uint8Array){
 let crc=0xffffffff;
 for(const byte of bytes)crc=crcTable[(crc^byte)&255]^(crc>>>8);
 return (crc^0xffffffff)>>>0;
}
function storedZip(entries:ReadonlyArray<readonly [string,string]>):Uint8Array<ArrayBuffer>{
 const files=entries.map(([name,content])=>({name:encoder.encode(name),data:encoder.encode(content)}));
 const localSize=files.reduce((sum,f)=>sum+30+f.name.length+f.data.length,0);
 const centralSize=files.reduce((sum,f)=>sum+46+f.name.length,0);
 const bytes=new Uint8Array(localSize+centralSize+22),view=new DataView(bytes.buffer);
 const u16=(offset:number,value:number)=>view.setUint16(offset,value,true);
 const u32=(offset:number,value:number)=>view.setUint32(offset,value,true);
 let local=0,central=localSize;
 for(const f of files){
  const checksum=crc32(f.data);
  u32(local,0x04034b50);u16(local+4,20);u16(local+6,0x800);u16(local+12,33);
  u32(local+14,checksum);u32(local+18,f.data.length);u32(local+22,f.data.length);u16(local+26,f.name.length);
  bytes.set(f.name,local+30);bytes.set(f.data,local+30+f.name.length);
  u32(central,0x02014b50);u16(central+4,20);u16(central+6,20);u16(central+8,0x800);u16(central+14,33);
  u32(central+16,checksum);u32(central+20,f.data.length);u32(central+24,f.data.length);u16(central+28,f.name.length);u32(central+42,local);
  bytes.set(f.name,central+46);
  local+=30+f.name.length+f.data.length;central+=46+f.name.length;
 }
 u32(central,0x06054b50);u16(central+8,files.length);u16(central+10,files.length);u32(central+12,centralSize);u32(central+16,localSize);
 return bytes;
}
const paragraph=(text:string,heading=false)=>{
 const runs=text.split("\t").map((part,i)=>(i?"<w:tab/>":"")+'<w:t xml:space="preserve">'+xml(part)+"</w:t>").join("");
 return '<w:p><w:pPr><w:spacing w:after="'+(heading?240:100)+'" w:line="300" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>'+(heading?'<w:b/><w:sz w:val="36"/>':'<w:sz w:val="22"/>')+"</w:rPr>"+runs+"</w:r></w:p>";
};
export const DOCX_MIME="application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export function createDraftDocx(title:string,body:string){
 if(title.length+body.length>2000000)throw new Error("Draft is too large for local Word export.");
 const contents=declaration+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>';
 const relationships=declaration+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>';
 const text=body.replace(/\r\n?/g,"\n").split("\n").map(line=>paragraph(line)).join("");
 const heading=title.trim()?title.replace(/\r\n?/g,"\n").split("\n").map(line=>paragraph(line,true)).join(""):"";
 const document=declaration+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+heading+text+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>';
 return storedZip([["[Content_Types].xml",contents],["_rels/.rels",relationships],["word/document.xml",document]]);
}


export function downloadDraftDocx(title:string,body:string,filename:string){
 const url=URL.createObjectURL(new Blob([createDraftDocx(title,body)],{type:DOCX_MIME}));
 const link=document.createElement("a");link.href=url;link.download=filename;
 try{link.click();}finally{setTimeout(()=>URL.revokeObjectURL(url),30000);}
}
