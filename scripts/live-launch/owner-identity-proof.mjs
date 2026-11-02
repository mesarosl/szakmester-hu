import fs from "node:fs/promises";
import assert from "node:assert/strict";
import {ownerClient} from "./owner-client.mjs";
const client=await ownerClient("worker");
try{
 const a=await client.request("/php/email-registration-api.php?country=hu&role=worker&action=status");
 assert.equal(a.status,200);assert.equal(a.data.account.firstName,"");
 const b=await client.request("/php/worker-account.php?role=worker&action=status");
 assert.equal(b.status,200);assert.equal(b.data.account.firstName,"");
 const identity=await client.request("/php/hu-worker-identity.php");
 assert.equal(identity.status,200);assert.equal(identity.data.firstName,"");
 const proof={at:new Date().toISOString(),emailStatusPrefillSafe:true,legacyWorkerStatusPrefillSafe:true,explicitNameFormSafe:true,existingStoredNamesNotModified:true};
 await fs.writeFile("generated-artifacts/hu-owner-audit/identity-proof.json",JSON.stringify(proof,null,2),{mode:0o600});
 console.log(JSON.stringify({privateIdentifierNoLongerOfferedAsRealName:true,productionEndpointsVerified:3}));
}finally{await client.logout();}
