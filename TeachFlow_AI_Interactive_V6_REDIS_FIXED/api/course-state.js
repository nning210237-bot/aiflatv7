import { getCourse,setCourse,getStudents,getAnswers,setAnswers,storageInfo } from "./_store.js";
export default async function handler(req,res){
 try{
  const code=String(req.query.code||req.body?.code||'').trim().toUpperCase();
  if(!code) return res.status(400).json({ok:false,error:'Missing course code',storage:storageInfo()});
  const course=await getCourse(code);
  if(!course) return res.status(404).json({ok:false,error:'找不到課程',code,storage:storageInfo(),hint:'請打開 /api/debug。若 using 不是 Upstash Redis，代表 Vercel 沒讀到 Redis 環境變數或尚未 Redeploy。'});
  const students=await getStudents(code); const answers=await getAnswers(code);
  if(req.method==='GET') return res.status(200).json({ok:true,course,students,answers,stats:buildStats(course,students,answers),storage:storageInfo()});
  if(req.method==='PATCH'){
   const action=req.body?.action;
   if(action==='start') course.status='active';
   if(action==='pause') course.status='waiting';
   if(action==='end') course.status='ended';
   if(action==='next'){ course.currentQuestion=Math.min((course.currentQuestion||0)+1,course.questions.length-1); course.status='active'; }
   if(action==='prev'){ course.currentQuestion=Math.max((course.currentQuestion||0)-1,0); course.status='active'; }
   if(action==='resetAnswers'){ await setAnswers(code,{}); }
   await setCourse(course);
   const latest=action==='resetAnswers'?{}:await getAnswers(code);
   return res.status(200).json({ok:true,course,students,answers:latest,stats:buildStats(course,students,latest),storage:storageInfo()});
  }
  return res.status(405).json({ok:false,error:'Method not allowed',storage:storageInfo()});
 }catch(e){ return res.status(500).json({ok:false,error:e.message,storage:storageInfo()}); }
}
function buildStats(course,students,answers){
 const qIndex=course.currentQuestion||0; const q=course.questions[qIndex];
 if(!q) return {totalStudents:students.length,answered:0,counts:[],correct:0,correctRate:0,teamScores:{}};
 const current=Object.values(answers||{}).filter(a=>Number(a.questionIndex)===Number(qIndex));
 const counts=q.options.map((_,i)=>current.filter(a=>Number(a.choice)===Number(i)).length);
 const correct=current.filter(a=>Number(a.choice)===Number(q.answer)).length;
 const teamScores={}; students.forEach(s=>{const t=s.team||'未分組'; teamScores[t]=teamScores[t]||0;});
 Object.values(answers||{}).forEach(a=>{const stu=students.find(s=>s.id===a.studentId); if(!stu)return; const qq=course.questions[Number(a.questionIndex)]; if(qq&&Number(a.choice)===Number(qq.answer)){const t=stu.team||'未分組'; teamScores[t]=(teamScores[t]||0)+10;}});
 return {totalStudents:students.length,answered:current.length,counts,correct,correctRate:current.length?Math.round(correct/current.length*100):0,teamScores};
}