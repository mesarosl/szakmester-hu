const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

class Node {
  constructor(tag) {
    this.tagName = tag; this.children = []; this.dataset = {}; this.style = {};
    this.handlers = {}; this.isConnected = true; this.hidden = false;
  }
  append(...nodes) { this.children.push(...nodes); }
  appendChild(node) { this.append(node); return node; }
  replaceChildren(...nodes) { this.children = nodes; }
  setAttribute(name, value) { this[name] = value; }
  addEventListener(name, callback) { this.handlers[name] = callback; }
  querySelector(selector) {
    for (const node of this.children) {
      if (selector[0] === "." ? (node.className || "").split(" ").includes(selector.slice(1)) : node.tagName === selector) return node;
      const nested = node.querySelector(selector);
      if (nested) return nested;
    }
    return null;
  }
}
let now = 0;
const timers = new Set();
const window = {
  location: { href: "https://www.szakmester.hu/?adslide=2", search: "?adslide=2" },
  setInterval(callback) { timers.add(callback); return callback; },
  clearInterval(callback) { timers.delete(callback); }
};
const document = {
  currentScript: { src: "https://www.szakmester.hu/js/ad-slider-trial.js" },
  createElement: tag => new Node(tag),
  createTextNode: value => Object.assign(new Node("#text"), { textContent: value }),
  documentElement: {}
};
vm.runInNewContext(fs.readFileSync("artifacts/szakmester/public/js/ad-slider-trial.js", "utf8"), {
  window, document, URL, Set, Date: { now: () => now }, Number
});
const engine = window.SzakmesterAdTrial;
const slide = kind => ({kind, title:"Test", caption:"Test", imageUrl:"/images/hero-3.png", youtubeUrl:"https://youtu.be/HtTHf3ZGrgo"});
const record = {prototype:false, slides:[slide("image"),slide("video"),slide("image")]};
assert.equal(engine.durationMilliseconds(record,0),9000);
assert.equal(engine.durationMilliseconds(record,1),15000);
for (const value of [null,"",undefined,0,-2,1.5,"wrong",86401]) {
  record.slides[1].durationSeconds = value;
  assert.equal(engine.durationMilliseconds(record,1),15000);
}
record.slides[1].durationSeconds = "25";
assert.equal(engine.durationMilliseconds(record,1),25000);
assert.equal(engine.durationMilliseconds({},1),15000);

function tick(milliseconds) { now += milliseconds; for(const callback of [...timers]) callback(); }
function active(root) {
  return root.querySelector(".sza-trial__frame").children.findIndex(node => !node.hidden);
}
record.slides[1].durationSeconds = "";
let root = engine.build(record,1);
assert.equal(new URL(root.querySelector(".sza-trial__video").querySelector("iframe").src).searchParams.get("end"),"15");
assert.equal(active(root),1);
tick(14999); assert.equal(active(root),1);
tick(1); assert.equal(active(root),2);
assert.equal(root.querySelector(".sza-trial__video").querySelector("iframe"),null);
tick(8999); assert.equal(active(root),2);
tick(1); assert.equal(active(root),0);
root.isConnected = false; tick(1200);

record.slides[1].durationSeconds = 25;
root = engine.build(record,1);
assert.equal(new URL(root.querySelector(".sza-trial__video").querySelector("iframe").src).searchParams.get("end"),"25");
tick(15000); assert.equal(active(root),1);
tick(9999); assert.equal(active(root),1);
tick(1); assert.equal(active(root),2);
// Changing slides resets the countdown to that slide's own duration.
const controls = root.querySelector(".sza-trial__controls");
controls.children[1].children[1].handlers.click();
tick(5000);
controls.children[2].handlers.click(); // pause with 20 seconds remaining
tick(30000); assert.equal(active(root),1);
controls.children[2].handlers.click();
tick(19999); assert.equal(active(root),1);
tick(1); assert.equal(active(root),2);
console.log("Duration defaults, custom length, image timing, stop-on-switch, manual navigation and pause/resume passed.");