/* Content is deterministic; the browser chooses a cryptographically shuffled attempt. */
const {normalize}=require("./editorial.cjs");
const fmt = n => Number.isInteger(n) ? String(n) : String(Number(n.toFixed(4))).replace(".", ",");
function builder() {
  const groups = new Map(), prompts = new Set();
  function add(group, prompt, answer, distractors, explanation) {
    prompt = normalize(prompt);
    explanation = normalize(explanation);
    answer = normalize(answer);
    const options = [...new Set([answer, ...distractors.map(normalize)])].slice(0, 4);
    if (options.length !== 4 || prompts.has(prompt)) return;
    if (!prompt || !explanation) throw Error("Missing question text");
    prompts.add(prompt);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push({ prompt, options, answer, explanation, family: group });
  }
  function numeric(group, prompt, value, explanation, unit = "") {
    const answer = fmt(value) + unit;
    const offsets = [1, -1, 2, -2, 5, 10, 0.5, -0.5];
    add(group, prompt, answer, offsets.map(d => fmt(value + d) + unit), explanation);
  }
  function finish(id, title, count = 999) {
    const rows = [...groups.values()], result = [];
    for (let cursor = 0; result.length < count; cursor++) {
      let found = false;
      for (const group of rows) {
        if (group[cursor]) { result.push(group[cursor]); found = true; }
        if (result.length === count) break;
      }
      if (!found) throw Error(`${id}: only ${result.length} unique questions`);
    }
    return { id, title, questions: result.map((q, i) => ({ id: `${id}-${String(i + 1).padStart(4, "0")}`, ...q })) };
  }
  return { add, numeric, finish };
}
module.exports = { builder, fmt };
