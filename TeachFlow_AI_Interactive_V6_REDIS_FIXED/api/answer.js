import { getCourse,getAnswers,setAnswers,storageInfo } from "./_store.js";
export default async function handler(req,res){
 try{
  if(req.method!=='POST') return res.status(405).json({ok:false,error:'Method not allowed',storage:storageInfo()});
  const code=String(req.body.code||'').trim().toUpperCase(); const {studentId,questionIndex,choice}=req.body;
  const course=await getCourse(code);
  if(!course) return res.status(404).json({ok:false,error:'找不到課程',code,storage:storageInfo()});
  const answers=await getAnswers(code);
  answers[`${studentId}_${questionIndex}`]={studentId,questionIndex:Number(questionIndex),choice:Number(choice),answeredAt:Date.now()};
  await setAnswers(code,answers);
  return res.status(200).json({ok:true,storage:storageInfo()});
 }catch(e){ return res.status(500).json({ok:false,error:e.message,storage:storageInfo()}); }
}