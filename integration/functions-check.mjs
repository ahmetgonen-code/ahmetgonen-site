import assert from "node:assert/strict";
import {feedback} from "../netlify/functions/feedback.mjs";
import {rates} from "../netlify/functions/industry-rates.mjs";
const origin="https://ahmetgonen.com";
const value={rating:5,comment:"Güzel"};
const post=(data=value,site=origin)=>new Request(origin+"/api/feedback",{
  method:"POST",headers:{origin:site,"Content-Type":"application/json"},body:JSON.stringify(data)
});
let sent=[];
const send=async text=>{sent.push(text);return true};
for(const [req,status] of [[post(),200],[post(value,"https://example.com"),403],
  [post({...value,rating:0}),400],[post({...value,comment:"x".repeat(1001)}),400],
  [post({...value,to:"other"}),400],[post("x".repeat(8200)),413]]){
  const res=await feedback(req,send);
  assert.equal(res.status,status);
  assert.equal((await res.json()).saved,status===200);
}
assert.deepEqual(sent,["Puan: 5/5\n\nGüzel"]);
assert.equal((await feedback(post(),async()=>{throw Error()})).status,503);
console.log("Feedback mock OK, 7 checks, no email sent");
const req=new Request(origin+"/api/industry-rates");
const rows="TRY EUR CNY INR AED GBP MAD".split(" ").map(quote=>({
  base:"USD",quote,date:new Date().toISOString().slice(0,10),rate:1
}));
for(const [data,status] of [[rows,200],[rows.slice(1),503],[rows.map(r=>({...r,date:"2020-01-01"})),503]]){
  assert.equal((await rates(req,async()=>Response.json(data))).status,status);
}
console.log("FX mock OK, complete / incomplete / stale");
if(process.argv.includes("--live")){
 const response=await rates(req);
 console.log("FX live", response.status,(await response.json()).map(r=>r.quote+" "+r.date));
 assert.equal(response.status,200);
}
