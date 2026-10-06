"use strict";
const fs=require("node:fs/promises"),OpenAI=require("../node_modules/openai").default;
const {rows,children}=require("./approved.cjs"),{batchProcess}=require("../daily-tips/batch.cjs");
const locales={pl:"Polish",de:"German",nl:"Dutch",ro:"Romanian",it:"Italian",hr:"Croatian",
  sl:"Slovenian",bs:"Bosnian Latin script","sr-Latn":"Serbian Latin script",
  "sr-Cyrl":"Serbian Cyrillic script",me:"Montenegrin Latin script",mk:"Macedonian Cyrillic script"};
async function run(){
  const client=new OpenAI({baseURL:process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    apiKey:process.env.AI_INTEGRATIONS_OPENAI_API_KEY,timeout:150000,maxRetries:2});
  const file=__dirname+"/translations.json";
  const previous=await fs.readFile(file,"utf8").then(JSON.parse).catch(e=>{if(e.code==="ENOENT")return {};throw e;});
  const entries=[...rows,...children];
  await batchProcess(Object.entries(locales).filter(([l])=>!previous[l]),async([locale,language])=>{
    const response=await client.chat.completions.create({model:"gpt-5.4-mini",max_completion_tokens:8192,
      response_format:{type:"json_object"},messages:[{role:"system",content:
        "Translate occupation labels accurately, using natural local job-title vocabulary. No placeholders, descriptions, invented qualifications or extra roles. Structural 'Vasaló' means reinforcement steel worker, not ironing. 'Autócsomagoló' means vehicle wrapping. Preserve slash-pairs. C+E remains C+E. Return a flat JSON object mapping EVERY supplied code to its translated label. Use entirely "+language+"."},
        {role:"user",content:JSON.stringify(entries.map(r=>({code:r.code,name:r.name})))}]});
    const data=JSON.parse(response.choices[0].message.content);
    if(entries.some(r=>typeof data[r.code]!=="string"||!data[r.code].trim()||data[r.code].length>160||/[<>]/.test(data[r.code])))
      throw new Error("INVALID_TRANSLATION");
    if(["sr-Cyrl","mk"].includes(locale)&&rows.some(r=>!/\p{Script=Cyrillic}/u.test(data[r.code])&& !/^(UI|QA|IT|Web)/i.test(data[r.code])))
      throw new Error("INVALID_SCRIPT");
    previous[locale]=data;
    console.log("Translated occupation dictionary:",locale);
  },{concurrency:3,retries:2});
  await fs.writeFile(file,JSON.stringify(previous,null,2)+"\n");
}
if(require.main===module)run().catch(e=>{console.error("Occupation translation failed:",/^[A-Z_]+$/.test(e.message)?e.message:"PROVIDER_OR_TRANSPORT_FAILURE");process.exitCode=1;});
