import { storageInfo,listCourseCodes,getCourse,setJSON,getJSON } from "./_store.js";
export default async function handler(req,res){
 try{
  const testKey='teachflow:debug:test'; await setJSON(testKey,{time:Date.now(),ok:true}); const test=await getJSON(testKey,null);
  const codes=await listCourseCodes(); const courses=[];
  for(const code of codes){ const c=await getCourse(code); if(c) courses.push({code:c.code,title:c.title,status:c.status,createdAt:c.createdAt}); }
  return res.status(200).json({ok:true,message:'TeachFlow AI debug endpoint',storage:storageInfo(),redisReadWriteTest:test,courseCodes:codes,courses});
 }catch(e){ return res.status(500).json({ok:false,error:e.message,storage:storageInfo()}); }
}