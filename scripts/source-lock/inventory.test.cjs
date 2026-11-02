"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {guardCommands}=require("./inventory.cjs");
function fixture(){const sent=[],counts={},c={ftp:{send:command=>sent.push(command)}};guardCommands(c,counts);return{c,sent,counts};}
test("listing and retrieval remain available",()=>{const{c,sent,counts}=fixture();for(const command of ["AUTH TLS","USER example","PASS example","PROT P","CWD /scope","EPSV","MLSD","SIZE /scope/index.php","RETR /scope/index.php"])c.ftp.send(command);assert.equal(sent.length,9);assert.equal(counts.RETR,1);assert.deepEqual(Object.keys(counts),["AUTH","USER","PASS","PROT","CWD","EPSV","MLSD","SIZE","RETR"]);});
test("every FTP mutation is blocked before it reaches the connection",()=>{const{c,sent}=fixture();for(const verb of ["STOR","APPE","DELE","RMD","MKD","RNFR","RNTO","SITE","STOU","SMNT"])assert.throws(()=>c.ftp.send(verb+" /scope/file"),/WRITE_COMMAND_BLOCKED/);assert.equal(sent.length,0);});
test("line break command injection is blocked",()=>{const{c,sent}=fixture();for(const command of ["LIST /\r\nDELE /file","RETR /file\nSTOR /other","CWD /scope\0"])assert.throws(()=>c.ftp.send(command),/CONTROL_CHARACTER_BLOCKED/);assert.equal(sent.length,0);});
test("command counters never retain arguments or credentials",()=>{const{c,counts}=fixture();c.ftp.send("PASS fake-value-used-only-by-unit-test");assert.deepEqual(counts,{PASS:1});assert.ok(!JSON.stringify(counts).includes("fake-value"));});
