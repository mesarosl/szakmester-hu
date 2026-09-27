import assert from "node:assert/strict";
import test from "node:test";
import { buildPublicWorkerExport } from "./public-worker-export.js";

test("legacy approved DB and Loopia worker records never enter public jobs.json", () => {
  const legacyDatabaseWorkers = [
    {
      id: 47,
      name: "Legacy Worker",
      isApproved: true,
      email: "worker@example.test",
      phone: "+36 30 000 0000",
      whatsapp: "+36 30 000 0000",
      city: "Private home town",
      contactPreference: "phone",
    },
  ];
  const approvedLoopiaWorkers = [
    {
      id: 12,
      isApproved: true,
      publicSearchConsent: true,
      publicProfileVersion: 2,
      displayName: "Opted-in worker",
      email: "worker@example.test",
      phone: "+36 30 111 1111",
    },
  ];

  const exported = buildPublicWorkerExport(
    legacyDatabaseWorkers,
    approvedLoopiaWorkers,
  );

  assert.deepEqual(exported, []);
  assert.equal(JSON.stringify(exported).includes("worker@example.test"), false);
  assert.equal(JSON.stringify(exported).includes("Private home town"), false);
});