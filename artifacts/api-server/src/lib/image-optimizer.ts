import { spawn } from "node:child_process";
import { mkdir, unlink, readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { db, platformCountriesTable, platformCitiesTable, platformRegionsTable } from "@workspace/db";
import { and, eq, sql } from "drizzle-orm";

type ImageRecord = { countryCode: string; city: string; county: string; category: string; name?: string; posterName?: string };
let active = 0;
const root = existsSync(resolve(process.cwd(), "services/image-optimizer-cli.php"))
  ? process.cwd() : resolve(process.cwd(), "../..");
const service = resolve(root, "services/image-optimizer-cli.php");
let legacyCountries: Promise<{code:string;name:string}[]> | undefined;

/** One registry read per image group, not per file. Legacy records retain their selected labels. */
export async function imageMetadata(record: ImageRecord) {
  const code = record.countryCode.toLowerCase();
  if (!/^[a-z]{2}$/.test(code)) throw new Error("IMAGE_METADATA");
  const countries = await db.select({ code:platformCountriesTable.code, nameLocal:platformCountriesTable.nameLocal })
    .from(platformCountriesTable).where(eq(platformCountriesTable.code, code)).limit(1);
  const places = await db.select({ city:platformCitiesTable.nameLocal, province:platformRegionsTable.nameLocal })
    .from(platformCitiesTable)
    .innerJoin(platformRegionsTable, and(eq(platformRegionsTable.code, platformCitiesTable.regionCode),
      eq(platformRegionsTable.countryCode, platformCitiesTable.countryCode)))
    .where(and(eq(platformCitiesTable.countryCode,code),
      sql`lower(${platformCitiesTable.nameLocal}) = lower(${record.city.trim()})`,
      eq(platformRegionsTable.isActive,true))).limit(2);
  if (places.length > 1) throw new Error("IMAGE_METADATA_AMBIGUOUS");
  // JSON-backed legacy profiles already store the owner's selected location.
  // Do not invent a city/region when an older record predates the relational registry.
  if (!countries.length) {
    legacyCountries ??= readFile(resolve(root,"artifacts/szakmester/public/data/work-countries.json"),"utf8").then(JSON.parse);
  }
  return {
    record: { countryCode:code, city:places[0]?.city ?? record.city,
      province:places[0]?.province ?? record.county, category:record.category, name:record.name ?? record.posterName },
    countries: countries.length ? countries : await legacyCountries!,
  };
}

/** Bounded child processing, no shell, no user metadata in arguments, no original bytes on success. */
export async function optimizeUploadedImage(
  source: string, directory: string, role: "master" | "employer" | "worker",
  metadata: Awaited<ReturnType<typeof imageMetadata>>,
): Promise<string> {
  if (active >= 2) throw new Error("IMAGE_BUSY");
  active++;
  try {
    await mkdir(directory, {recursive:true});
    const result = await new Promise<string>((resolveResult,reject) => {
      const child = spawn("php", ["-d","memory_limit=128M",service], {stdio:["pipe","pipe","pipe"]});
      let output = "";
      const timer = setTimeout(()=>{child.kill("SIGKILL");reject(new Error("IMAGE_BUSY"));},15000);
      child.stdout.on("data",(data:Buffer)=>{output+=data.toString(); if(output.length>8192)child.kill("SIGKILL");});
      child.stderr.on("data",()=>{ /* no source paths or personal metadata in application logs */ });
      child.on("error",()=>{clearTimeout(timer);reject(new Error("IMAGE_PROCESSING"));});
      child.on("close",(code)=>{
        clearTimeout(timer);
        if(code!==0){reject(new Error("IMAGE_PROCESSING"));return;}
        try{
          const filename:unknown=JSON.parse(output).filename;
          if(typeof filename!=="string" || filename.length>240 || !/^[a-z0-9_]+\.webp$/.test(filename)) throw new Error();
          resolveResult(filename);
        }catch{reject(new Error("IMAGE_PROCESSING"));}
      });
      child.stdin.on("error",()=>{});
      child.stdin.end(JSON.stringify({...metadata,source,directory,role}));
    });
    await unlink(source);
    return result;
  } finally { active--; }
}
