import { listCourseCodes,getCourse,setCourse,setStudents,setAnswers,makeCode,uid,storageInfo } from "./_store.js";
export default async function handler(req,res){
 try{
  if(req.method==='GET'){
   const codes=await listCourseCodes(); const courses=[];
   for(const code of codes){ const c=await getCourse(code); if(c) courses.push(c); }
   courses.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
   return res.status(200).json({ok:true,courses,storage:storageInfo()});
  }
  if(req.method==='POST'){
   const body=req.body||{}; const prefix=body.profession==='語言治療'?'ST':'TF';
   let code=makeCode(prefix); let tries=0;
   while(await getCourse(code)){ code=makeCode(prefix); if(++tries>30) throw new Error('課程代碼產生失敗，請重新再試'); }
   const course={id:uid('course'),code,title:body.title||'未命名課程',teacher:body.teacher||'教師',profession:body.profession||'語言治療',caseContent:body.caseContent||'',status:'waiting',currentQuestion:0,createdAt:Date.now(),questions:Array.isArray(body.questions)&&body.questions.length?body.questions:defaultQuestions()};
   await setCourse(course); await setStudents(code,[]); await setAnswers(code,{});
   return res.status(200).json({ok:true,course,storage:storageInfo()});
  }
  return res.status(405).json({ok:false,error:'Method not allowed',storage:storageInfo()});
 }catch(e){ return res.status(500).json({ok:false,error:e.message,storage:storageInfo()}); }
}
function defaultQuestions(){return [
 {stem:'中風後第5天，病人喝水容易嗆咳，下一步最合適的處置是？',options:['直接恢復正常飲食','暫停評估，僅衛教家屬','進一步完成吞嚥風險評估並調整質地','請家屬自行觀察即可'],answer:2,explanation:'喝水嗆咳代表可能有吸入風險，應進一步評估吞嚥功能，必要時調整飲食質地與安全吞嚥策略。'},
 {stem:'下列哪一項最需要補問，以判斷吸入風險？',options:['睡眠時間','是否有肺炎史','職業類別','是否喜歡吃甜食'],answer:1,explanation:'肺炎史、咳嗽力量、意識狀態、目前飲食質地與進食表現，都是吞嚥風險評估的重要資料。'},
 {stem:'向家屬衛教時，下列哪句最適合？',options:['先讓他多喝水練習','嗆咳很常見，不用擔心','目前需先確認吞嚥安全，再決定食物質地','只要吃慢一點就一定安全'],answer:2,explanation:'衛教應清楚說明安全評估的重要性，避免過度保證，也不要讓病人未經評估就嘗試高風險食物。'}
]}