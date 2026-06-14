export default async function handler(req,res){
 if(req.method!=='POST') return res.status(405).json({error:'Only POST is allowed.'});
 const apiKey=process.env.OPENAI_API_KEY; const model=process.env.OPENAI_MODEL||'gpt-4.1-mini';
 if(!apiKey) return res.status(500).json({error:'OPENAI_API_KEY 尚未設定。'});
 try{
  const p=req.body||{};
  const prompt=`你是一位具備CBME、EPAs、臨床教學、遊戲化教學與互動學習設計經驗的資深醫事教育教師。\n請根據以下課程內容，產生互動學習活動。\n\n【課程名稱】${p.title||''}\n【職類】${p.profession||''}\n【案例內容】${p.caseContent||''}\n【生成需求】${p.need||'請生成互動Quiz、臨床決策題、教師解析與AI回饋建議'}\n\n請輸出：\n1. 互動教學流程\n2. 5題選擇題，每題含選項、答案、解析\n3. 3題臨床決策分支題\n4. 小組競賽規則\n5. AI即時回饋範例\n6. 課後班級分析重點\n請使用繁體中文。`;
  const r=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({model,input:prompt,temperature:0.4})});
  const data=await r.json(); if(!r.ok) return res.status(r.status).json({error:data.error?.message||'OpenAI API 呼叫失敗'});
  const result=data.output_text || data.output?.map(item=>item.content?.map(c=>c.text||'').join('\n')).join('\n') || 'AI已回應，但沒有解析到文字。';
  return res.status(200).json({result});
 }catch(e){ return res.status(500).json({error:e.message}); }
}