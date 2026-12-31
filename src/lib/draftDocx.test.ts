import { expect,it } from "vitest";
import { createDraftDocx } from "./draftDocx";
function readEntries(bytes:Uint8Array){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),result=new Map<string,string>();
 const decoder=new TextDecoder();let offset=0;
 while(view.getUint32(offset,true)===0x04034b50){
  const length=view.getUint32(offset+18,true),nameLength=view.getUint16(offset+26,true),extraLength=view.getUint16(offset+28,true),start=offset+30+nameLength+extraLength;
  result.set(decoder.decode(bytes.subarray(offset+30,offset+30+nameLength)),decoder.decode(bytes.subarray(start,start+length)));
  offset=start+length;
 }
 expect(view.getUint32(offset,true)).toBe(0x02014b50);
 expect(view.getUint32(bytes.length-22,true)).toBe(0x06054b50);
 return result;
}
it("creates a deterministic editable OOXML document containing escaped bilingual paragraphs",()=>{
 const input=["Réunion & parents","Class < 6\r\nÉcole\tGraceland\n\n🌱"] as const;
 const bytes=createDraftDocx(...input);
 expect(bytes).toEqual(createDraftDocx(...input));
 const entries=readEntries(bytes);
 expect([...entries.keys()]).toEqual(["[Content_Types].xml","_rels/.rels","word/document.xml"]);
 const xml=entries.get("word/document.xml");
 expect(xml).toContain("Réunion &amp; parents");
 expect(xml).toContain("Class &lt; 6");
 expect(xml).toContain("École</w:t><w:tab/><w:t");
 expect(xml).toContain("🌱");
 expect(xml).not.toContain("\r");
 expect(entries.get("_rels/.rels")).toContain('Target="word/document.xml"');
});
it("rejects unreasonable drafts and strips invalid XML control characters",()=>{
 expect(()=>createDraftDocx("Title","x".repeat(2000001))).toThrow();
 expect(readEntries(createDraftDocx("A\u0000B","Data")).get("word/document.xml")).toContain("AB");
});
