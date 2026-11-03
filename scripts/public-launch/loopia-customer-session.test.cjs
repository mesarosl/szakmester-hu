"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const{parseHTML}=require("../node_modules/linkedom");
const{fields,trusted}=require("./loopia-customer-session.cjs");
test("Only the clicked named submitter is included in the login payload",()=>{
 const{document}=parseHTML('<form><input name="action" type="hidden" value="submit"><input name="username" value="fixture"><input name="password" type="password" value="fixture"><input name="submit" type="submit" value="Logga in"><input name="other" type="submit" value="Other"><input name="unchecked" type="checkbox" value="yes"></form>');
 const form=document.querySelector("form"),button=form.querySelector('[name="submit"]');
 const payload=fields(form,button);
 assert.equal(payload.get("action"),"submit");
 assert.equal(payload.get("submit"),"Logga in");
 assert.equal(payload.has("other"),false);
 assert.equal(payload.has("unchecked"),false);
 assert.equal(fields(form).has("submit"),false);
});
test("Customer credentials cannot be redirected to an unapproved origin",()=>{
 assert.equal(trusted("https://www.loopia.rs/prijavljivanje/").hostname,"www.loopia.rs");
 assert.throws(()=>trusted("https://www.loopia.se/loggain/"),/UNEXPECTED_PROVIDER_ORIGIN/);
 assert.throws(()=>trusted("https://loopia.se.example.org/"),/UNEXPECTED_PROVIDER_ORIGIN/);
 assert.throws(()=>trusted("http://www.loopia.se/"),/UNEXPECTED_PROVIDER_ORIGIN/);
});
