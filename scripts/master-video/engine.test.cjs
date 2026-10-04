const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs/promises"), os = require("node:os"), path = require("node:path");
const { execFileSync } = require("node:child_process");
const { renderVideo, publishVideo, validateConfig } = require("./engine.cjs");
const defaults = require("./defaults.json");
const profile = { accountId:"test-owner",isApproved:true, isPublic:true, displayName:"Internal test", profession:"Test", city:"Test city" };
const preference = {requested:true,mediaConsent:true,musicId:null,platforms:[]};
test("unconfigured scenes never start video generation", async () => {
  await assert.rejects(renderVideo({profile,preference,config:defaults}), {code:"VIDEO_AWAITING_CONFIGURATION"});
  assert.throws(()=>validateConfig({...defaults,generationEnabled:true}),{code:"THREE_SCENES_REQUIRED"});
});
test("approval and separate channel permissions are mandatory", async () => {
  await assert.rejects(renderVideo({profile:{...profile,isApproved:false},preference,config:defaults}),{code:"MASTER_APPROVAL_REQUIRED"});
  await assert.rejects(renderVideo({profile,preference:{...preference,mediaConsent:false},config:defaults}),{code:"VIDEO_PERMISSION_REQUIRED"});
  await assert.rejects(publishVideo({profile,preference,config:defaults}),{code:"SOCIAL_PUBLICATION_DISABLED"});
  const config = {...defaults,autoPublishEnabled:true};
  await assert.rejects(publishVideo({profile,preference,config,video:{approvedByMaster:true},platform:"youtube"}),{code:"PLATFORM_PERMISSION_REQUIRED"});
  await assert.rejects(publishVideo({profile,preference:{...preference,platforms:["youtube"]},config,video:{approvedByMaster:true,ownerAccountId:profile.accountId},platform:"youtube"}),{code:"SOCIAL_ACCOUNT_NOT_CONNECTED"});
  await assert.rejects(publishVideo({profile,preference:{...preference,platforms:["youtube"]},config,video:{approvedByMaster:true,ownerAccountId:"other-owner"},platform:"youtube"}),{code:"VIDEO_OWNER_REQUIRED"});
});
test("configured three-scene engine produces a real 25-second vertical MP4", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(),"master-video-test-"));
  const config = {...defaults,generationEnabled:true,width:180,height:320,fps:5,
    scenes:[8,9,8].map(durationSeconds=>({type:"text",durationSeconds,fields:["displayName","profession","city"]}))};
  try {
    const result = await renderVideo({profile,preference,config,assetDirectory:dir,outputDirectory:dir});
    const probe = JSON.parse(execFileSync("ffprobe",["-v","error","-show_entries","format=duration:stream=codec_name,width,height","-of","json",result.path],{encoding:"utf8"}));
    assert.equal(Number(probe.format.duration),25);
    assert.equal(probe.streams[0].width,180); assert.equal(probe.streams[0].height,320);
    assert.equal(probe.streams[0].codec_name,"h264");
    assert.equal(result.status,"awaiting_master_video_approval");
    assert.equal((await fs.stat(result.path)).mode & 0o777,0o600);
    assert.equal((await fs.readdir(dir)).filter(f=>f.startsWith(".video-work-")).length,0);
    await assert.rejects(renderVideo({profile,preference:{...preference,musicId:"unlicensed"},config,assetDirectory:dir,outputDirectory:dir}),{code:"MUSIC_LICENSE_REQUIRED"});
  } finally { await fs.rm(dir,{recursive:true,force:true}); }
});
test("photo and licensed audio render privately and reject escaped asset paths", async () => {
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),"master-video-media-"));
  const assets=path.join(dir,"assets");await fs.mkdir(assets);
  try {
    execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-f","lavfi","-i","color=c=blue:s=180x320","-frames:v","1","-threads","1",path.join(assets,"photo.png")]);
    execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-f","lavfi","-i","sine=frequency=440:duration=1",path.join(assets,"tone.wav")]);
    const config={...defaults,generationEnabled:true,width:180,height:320,fps:5,
      scenes:[{type:"photo",durationSeconds:8,imageIndex:0},{type:"text",durationSeconds:9,fields:["displayName"]},{type:"photo",durationSeconds:8,imageIndex:0}],
      music:[{id:"own-test-tone",file:"tone.wav",commercialUse:true,downloadAllowed:true,allowedPlatforms:["youtube"]}]};
    const request={...preference,musicId:"own-test-tone",platforms:["youtube"]};
    const imageProfile={...profile,images:["photo.png"]};
    const video=await renderVideo({profile:imageProfile,preference:request,config,assetDirectory:assets,outputDirectory:path.join(dir,"output")});
    const manifestFile=video.path.replace(/\.mp4$/,".json"),metadata=JSON.parse(await fs.readFile(manifestFile,"utf8"));
    assert.equal(metadata.ownerAccountId,profile.accountId);
    assert.equal((await fs.stat(manifestFile)).mode & 0o777,0o600);
    const probe=JSON.parse(execFileSync("ffprobe",["-v","error","-show_entries","format=duration:stream=codec_name","-of","json",video.path],{encoding:"utf8"}));
    assert.equal(Number(probe.format.duration),25);
    assert.ok(probe.streams.some(s=>s.codec_name==="aac"));
    await fs.copyFile(path.join(assets,"photo.png"),path.join(dir,"outside.png"));
    await assert.rejects(renderVideo({profile:{...profile,images:["../outside.png"]},preference:request,config,assetDirectory:assets,outputDirectory:dir}),{code:"ASSET_OUTSIDE_PRIVATE_STORE"});
    await assert.rejects(renderVideo({profile:imageProfile,preference:{...request,platforms:["instagram"]},config,assetDirectory:assets,outputDirectory:dir}),{code:"MUSIC_LICENSE_REQUIRED"});
  } finally { await fs.rm(dir,{recursive:true,force:true}); }
});