const fs = require("node:fs/promises");
const path = require("node:path");
const { spawn } = require("node:child_process");
const crypto = require("node:crypto");

function blocked(code) { const error = new Error(code); error.code = code; throw error; }
function eligible(profile, preference) {
  if (!preference?.requested || !preference?.mediaConsent) blocked("VIDEO_PERMISSION_REQUIRED");
  if (profile?.isApproved !== true || profile?.isPublic !== true) blocked("MASTER_APPROVAL_REQUIRED");
}
function validateConfig(config) {
  if (config?.generationEnabled !== true) blocked("VIDEO_AWAITING_CONFIGURATION");
  if (!Array.isArray(config.scenes) || config.scenes.length !== 3 || config.scenes.some(s => !s)) blocked("THREE_SCENES_REQUIRED");
  if (config.durationSeconds !== 25 || !Number.isInteger(config.width) || !Number.isInteger(config.height)
    || config.width < 160 || config.width > 1080 || config.height < 284 || config.height > 1920
    || config.width % 2 || config.height % 2 || Math.abs(config.width / config.height - 9 / 16) > 0.004
    || !Number.isInteger(config.fps) || config.fps < 5 || config.fps > 30) blocked("INVALID_VIDEO_FORMAT");
  let total = 0;
  for (const scene of config.scenes) {
    if (!["photo", "text"].includes(scene.type) || typeof scene.durationSeconds !== "number"
      || scene.durationSeconds < 1 || scene.durationSeconds > 23) blocked("INVALID_SCENE");
    if (scene.type === "photo" && (!Number.isInteger(scene.imageIndex) || scene.imageIndex < 0 || scene.imageIndex > 49)) blocked("INVALID_PHOTO_SELECTION");
    if (scene.type === "text" && (!Array.isArray(scene.fields) || !scene.fields.length
      || scene.fields.length > 4 || scene.fields.some(f => !["displayName", "profession", "city", "publicProfileUrl"].includes(f)))) blocked("INVALID_PUBLIC_FIELDS");
    if (!/^#[a-fA-F0-9]{6}$/.test(scene.background || "#172544")) blocked("INVALID_SCENE_COLOR");
    total += scene.durationSeconds;
  }
  if (Math.abs(total - 25) > 0.001) blocked("SCENES_MUST_TOTAL_25_SECONDS");
}
async function ownedFile(root, filename) {
  if (typeof filename !== "string" || !filename || filename.includes("\0") || path.isAbsolute(filename)) blocked("INVALID_ASSET");
  const base = await fs.realpath(root), candidate = await fs.realpath(path.resolve(base, filename));
  if (!candidate.startsWith(base + path.sep) || !(await fs.stat(candidate)).isFile()) blocked("ASSET_OUTSIDE_PRIVATE_STORE");
  return candidate;
}
function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-nostdin", ...args], { stdio: ["ignore", "ignore", "pipe"] });
    let message = "";
    const timeout = setTimeout(() => { child.kill("SIGKILL"); }, 180000);
    child.stderr.on("data", chunk => { message = (message + chunk.toString()).slice(-2000); });
    child.once("error", error => { clearTimeout(timeout); reject(error); });
    child.once("close", code => { clearTimeout(timeout); code === 0 ? resolve() : reject(new Error("Video rendering failed: " + message)); });
  });
}
async function renderVideo({ profile, preference, config, assetDirectory, outputDirectory }) {
  // These gates run before any file or process is created.
  eligible(profile, preference); validateConfig(config);
  const music = preference.musicId == null ? null : config.music?.find(track => track.id === preference.musicId);
  if (preference.musicId != null && (!music || music.commercialUse !== true
    || music.downloadAllowed !== true || !preference.platforms.every(p => music.allowedPlatforms?.includes(p)))) blocked("MUSIC_LICENSE_REQUIRED");
  const musicFile = music ? await ownedFile(assetDirectory, music.file) : null;
  const inputs = [];
  for (const scene of config.scenes) {
    if (scene.type === "photo") {
      const file = await ownedFile(assetDirectory, profile.images?.[scene.imageIndex]);
      if (!/\.(png|jpe?g|webp)$/i.test(file)) blocked("INVALID_IMAGE_TYPE");
      inputs.push(file);
    } else {
      const text = scene.fields.map(field => {
        const value = profile[field];
        if (typeof value !== "string" || !value.trim() || value.length > 180 || /[\x00-\x08\x0b-\x1f]/.test(value)) blocked("MISSING_PUBLIC_PROFILE_FIELD");
        if (field === "publicProfileUrl" && !/^https:\/\/[^/\s]+\/\S+$/.test(value)) blocked("INVALID_PUBLIC_PROFILE_URL");
        return value;
      }).join("\n");
      inputs.push(text);
    }
  }
  await fs.mkdir(outputDirectory, { recursive: true, mode: 0o700 });
  const work = await fs.mkdtemp(path.join(outputDirectory, ".video-work-"));
  await fs.chmod(work, 0o700);
  const destination = path.join(outputDirectory, crypto.randomUUID() + ".mp4");
  const manifest = destination.replace(/\.mp4$/, ".json");
  try {
    for (let i = 0; i < 3; i++) {
      const scene = config.scenes[i], output = path.join(work, `${i}.mp4`);
      const args = scene.type === "photo"
        ? ["-loop", "1", "-i", inputs[i]]
        : ["-f", "lavfi", "-i", `color=c=${scene.background || "#172544"}:s=${config.width}x${config.height}:r=${config.fps}`];
      const filters = [`scale=${config.width}:${config.height}:force_original_aspect_ratio=decrease`,
        `pad=${config.width}:${config.height}:(ow-iw)/2:(oh-ih)/2:color=${scene.background || "#172544"}`, "setsar=1"];
      if (scene.type === "text") {
        const textFile = path.join(work, `text-${i}.txt`);
        await fs.writeFile(textFile, inputs[i], { mode: 0o600 });
        // textfile plus expansion=none prevents profile strings becoming filter instructions.
        const safeTextFile = textFile.replace(/\\/g, "\\\\").replace(/:/g, "\\:").replace(/'/g, "'\\''");
        filters.push(`drawtext=textfile='${safeTextFile}':expansion=none:fontcolor=white:fontsize=${Math.round(config.width / 18)}:x=(w-tw)/2:y=(h-th)/2`);
      }
      await run([...args, "-vf", filters.join(","), "-t", String(scene.durationSeconds), "-r", String(config.fps),
        "-an", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-threads", "2", "-y", output]);
    }
    const list = path.join(work, "segments.txt");
    await fs.writeFile(list, "file '0.mp4'\nfile '1.mp4'\nfile '2.mp4'\n", { mode: 0o600 });
    const args = ["-f", "concat", "-safe", "1", "-i", list];
    if (musicFile) args.push("-stream_loop", "-1", "-i", musicFile, "-map", "0:v:0", "-map", "1:a:0", "-c:a", "aac", "-af", "afade=t=out:st=23:d=2");
    args.push("-c:v", "copy", "-t", "25", "-movflags", "+faststart", "-y", destination);
    await run(args);
    await fs.chmod(destination, 0o600);
    if (typeof profile.accountId === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(profile.accountId)) {
      await fs.writeFile(manifest, JSON.stringify({schemaVersion:1,ownerAccountId:profile.accountId,
        videoId:path.basename(destination,".mp4"),musicId:preference.musicId,mime:"video/mp4",status:"awaiting_master_video_approval"}), {mode:0o600,flag:"wx"});
    }
    return { path: destination, ownerAccountId:profile.accountId || null,musicId:preference.musicId,
      mime: "video/mp4", durationSeconds: 25, width: config.width, height: config.height, status: "awaiting_master_video_approval" };
  } catch (error) {
    await fs.rm(destination, { force: true }); await fs.rm(manifest,{force:true}); throw error;
  } finally { await fs.rm(work, { recursive: true, force: true }); }
}
async function publishVideo({ profile, preference, config, video, platform, adapters }) {
  eligible(profile, preference);
  if (config.autoPublishEnabled !== true) blocked("SOCIAL_PUBLICATION_DISABLED");
  if (video?.approvedByMaster !== true) blocked("VIDEO_APPROVAL_REQUIRED");
  if (!["youtube", "tiktok", "instagram", "facebook"].includes(platform) || !preference.platforms?.includes(platform)) blocked("PLATFORM_PERMISSION_REQUIRED");
  if (!profile.accountId || video.ownerAccountId !== profile.accountId) blocked("VIDEO_OWNER_REQUIRED");
  if (video.musicId != null) {
    const track = config.music?.find(item => item.id === video.musicId);
    if (!track || track.commercialUse !== true || !track.allowedPlatforms?.includes(platform)) blocked("MUSIC_LICENSE_REQUIRED");
  }
  if (!config.socialAccounts?.[platform] || typeof adapters?.[platform]?.publish !== "function") blocked("SOCIAL_ACCOUNT_NOT_CONNECTED");
  return adapters[platform].publish({ video, account: config.socialAccounts[platform], profile });
}
module.exports = { renderVideo, publishVideo, validateConfig, eligible };