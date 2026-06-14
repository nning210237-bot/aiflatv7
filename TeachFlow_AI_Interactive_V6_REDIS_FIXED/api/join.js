import { getCourse,getStudents,setStudents,uid,storageInfo } from "./_store.js";
export default async function handler(req,res){
 try{
  if(req.method!=='POST') return res.status(405).json({ok:false,error:'Method not allowed',storage:storageInfo()});
  const code=String(req.body.code||'').trim().toUpperCase();
  if(!code) return res.status(400).json({ok:false,error:'請輸入課程代碼',storage:storageInfo()});
  const course=await getCourse(code);
  if(!course) return res.status(404).json({ok:false,error:'找不到課程代碼',code,storage:storageInfo()});
  const students=await getStudents(code);
  const student={id:uid('stu'),code,name:req.body.name||'匿名學員',studentNo:req.body.studentNo||'',team:req.body.team||'第一組',joinedAt:Date.now()};
  students.push(student); await setStudents(code,students);
  return res.status(200).json({ok:true,student,course,storage:storageInfo()});
 }catch(e){ return res.status(500).json({ok:false,error:e.message,storage:storageInfo()}); }
}