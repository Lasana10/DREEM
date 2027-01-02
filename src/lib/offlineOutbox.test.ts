import { afterEach, describe, expect, it, vi } from "vitest";
import { isRetryableRemoteFailure, offlinePayloadDigest, listOffline, replayOffline, summarizeOfflineQueue, type OfflineOperation } from "./offlineOutbox";

describe("offline operation integrity",()=>{
  it("produces the same digest for semantically identical payload key order",async()=>{
    const base={schoolId:"school-1",actorId:"teacher-1",role:"teacher",entity:"attendance",command:"teacher.attendance",idempotencyKey:"attendance-1"};
    const first=await offlinePayloadDigest({...base,payload:{date:"2026-09-11",marks:[{studentId:"s1",status:"present"}],className:"Class 5"}});
    const second=await offlinePayloadDigest({...base,payload:{className:"Class 5",marks:[{status:"present",studentId:"s1"}],date:"2026-09-11"}});
    expect(second).toBe(first);
  });

  it("changes when semantic evidence changes",async()=>{
    const base={schoolId:"school-1",actorId:"teacher-1",role:"teacher",entity:"attendance",command:"teacher.attendance",idempotencyKey:"attendance-1"};
    const present=await offlinePayloadDigest({...base,payload:{studentId:"s1",status:"present"}});
    const absent=await offlinePayloadDigest({...base,payload:{studentId:"s1",status:"absent"}});
    expect(absent).not.toBe(present);
  });
  it("treats backend/network outages as retryable even when the browser reports online",()=>{
    expect(isRetryableRemoteFailure({message:"Failed to fetch"},true)).toBe(true);
    expect(isRetryableRemoteFailure({status:503,message:"Service unavailable"},true)).toBe(true);
    expect(isRetryableRemoteFailure({code:"08006",message:"connection failure"},true)).toBe(true);
  });

  it("does not queue ordinary authorization or validation failures",()=>{
    expect(isRetryableRemoteFailure({message:"Teachers may record attendance only for an assigned class."},true)).toBe(false);
    expect(isRetryableRemoteFailure({code:"23505",message:"duplicate key"},true)).toBe(false);
  });
});

describe("offline transaction durability and quarantine",()=>{
  afterEach(()=>vi.unstubAllGlobals());
  function memoryStore(rows:OfflineOperation[],abort=false){
    const close=vi.fn();
    const open=vi.fn(()=>{
      const req={result:{close,transaction:()=>{
        const read={result:rows};
        const tx={objectStore:()=>({getAll:()=>read}),oncomplete:()=>{},onabort:()=>{},error:abort?new Error("Storage aborted"):null};
        queueMicrotask(()=>abort?tx.onabort():tx.oncomplete());
        return tx;
      }},onsuccess:()=>{}};
      queueMicrotask(()=>req.onsuccess());
      return req;
    });
    vi.stubGlobal("indexedDB",{open});
    return close;
  }
  it("rejects an aborted transaction even when its request has a result",async()=>{
    const close=memoryStore([],true);
    await expect(listOffline()).rejects.toThrow("Storage aborted");
    expect(close).toHaveBeenCalledOnce();
  });
  it("never automatically resubmits blocked, conflicting or quarantined operations",async()=>{
    const base={schoolId:"s",actorId:"a",role:"teacher",entity:"attendance",command:"teacher.attendance",idempotencyKey:"key",payload:{mark:"present"}};
    const payloadDigest=await offlinePayloadDigest({...base,expectedVersion:undefined,correctsOperationId:undefined,correctionReason:undefined});
    const rows=(["blocked","conflict","tampered"] as const).map((status,i)=>({...base,payloadDigest,id:String(i),deviceId:"device",createdAt:"2026-01-01",attempts:0,status}));
    memoryStore(rows);
    vi.stubGlobal("navigator",{onLine:true});
    vi.stubGlobal("window",{dispatchEvent:vi.fn()});
    const handler=vi.fn();
    const result=await replayOffline({schoolId:"s",actorId:"a"},{"teacher.attendance":handler});
    expect(handler).not.toHaveBeenCalled();
    expect(result).toMatchObject({failed:2,tampered:1,synced:0});
  });
});


it("reports blocked, conflicted, tampered and exhausted records separately from pending work",()=>{
 const rows=[{status:"pending",attempts:0},{status:"failed",attempts:3},{status:"failed",attempts:8},{status:"blocked",attempts:0},{status:"conflict",attempts:0},{status:"tampered",attempts:0}] as OfflineOperation[];
 expect(summarizeOfflineQueue(rows)).toEqual({pending:2,review:4});
});
