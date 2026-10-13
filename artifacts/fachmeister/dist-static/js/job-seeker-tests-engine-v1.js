(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SzakmesterQuizEngine = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var COUNT = 35, SECONDS = 18, FEEDBACK_MS = 1000;
  function randomBelow(n) {
    var source = typeof globalThis !== 'undefined' && globalThis.crypto;
    if (!source || !source.getRandomValues) throw new Error('Sichere Zufallsauswahl ist in diesem Browser nicht verfügbar.');
    var values = new Uint32Array(1), limit = Math.floor(4294967296 / n) * n;
    do { source.getRandomValues(values); } while (values[0] >= limit);
    return values[0] % n;
  }
  function shuffle(items) {
    var result = items.slice();
    for (var i = result.length - 1; i > 0; i--) {
      var j = randomBelow(i + 1), tmp = result[i];
      result[i] = result[j]; result[j] = tmp;
    }
    return result;
  }
  function createSession(config) {
    config = config || {};
    var bank = config.bank;
    if (!Array.isArray(bank) || bank.length < COUNT) throw new Error('Der Fragenkatalog ist unvollständig.');
    var ids = new Set();
    bank.forEach(function (q) {
      if (!q || typeof q.id !== 'string' || ids.has(q.id) || typeof q.prompt !== 'string' ||
          !Array.isArray(q.options) || q.options.length !== 4 || new Set(q.options).size !== 4 ||
          !q.options.every(function (o) { return typeof o === 'string' && o.length > 0; }) ||
          !q.options.includes(q.answer) || typeof q.explanation !== 'string') throw new Error('Die Testfrage ist ungültig.');
      ids.add(q.id);
    });
    var picked = shuffle(bank).slice(0, COUNT).map(function (q) {
      return { id: q.id, prompt: q.prompt, options: shuffle(q.options), answer: q.answer, explanation: q.explanation };
    });
    var wall = config.nowWall || Date.now;
    var mono = config.nowMono || function () {
      return typeof performance !== 'undefined' ? performance.now() : Date.now();
    };
    var status = 'ready', index = 0, correct = 0, answered = 0, reason = null;
    var deadlineWall = 0, deadlineMono = 0, feedback = null, feedbackMono = 0;
    function remaining() {
      if (status !== 'active' && status !== 'feedback') return 0;
      return Math.max(0, Math.min(deadlineWall - wall(), deadlineMono - mono()));
    }
    function snapshot() {
      var live = status === 'active' || status === 'feedback';
      var q = live ? picked[index] : null;
      return {
        status: status, index: index, count: COUNT, remainingMs: remaining(),
        question: q ? { id: q.id, prompt: q.prompt, options: q.options.slice() } : null,
        correct: status === 'finished' ? correct : null,
        answered: status === 'finished' ? answered : null,
        percent: status === 'finished' ? Math.round(correct / COUNT * 10000) / 100 : null,
        feedback: status === 'feedback' ? Object.assign({}, feedback) : null,
        reason: reason,
        canNext: status === 'feedback' && mono() - feedbackMono >= FEEDBACK_MS
      };
    }
    function emit() {
      var value = snapshot();
      if (typeof config.onChange === 'function') config.onChange(value);
      return value;
    }
    function invalidate(why) {
      if (status !== 'active' && status !== 'feedback') return snapshot();
      status = 'invalid'; reason = why || 'left'; feedback = null;
      correct = 0; answered = 0;
      return emit();
    }
    function tick() {
      if (status === 'feedback' && answered === COUNT && mono() - feedbackMono >= FEEDBACK_MS) {
        status = 'finished';
        return emit();
      }
      // All 35 answers were submitted in time: the last one-second feedback is not an extra exam.
      if ((status === 'active' || status === 'feedback') && answered !== COUNT && remaining() <= 0) {
        return invalidate('timeout');
      }
      return emit();
    }
    function start() {
      if (status !== 'ready') return snapshot();
      status = 'active'; deadlineWall = wall() + SECONDS * 1000; deadlineMono = mono() + SECONDS * 1000;
      return emit();
    }
    function answer(option) {
      if (status !== 'active') return snapshot();
      if (remaining() <= 0) return invalidate('timeout');
      var q = picked[index];
      if (!q.options.includes(option)) return snapshot();
      var isCorrect = option === q.answer;
      if (isCorrect) correct++;
      answered++;
      feedback = { correct: isCorrect, answer: q.answer, explanation: q.explanation };
      feedbackMono = mono(); status = 'feedback';
      return emit();
    }
    function next() {
      if (status !== 'feedback') return snapshot();
      if (answered === COUNT) return tick();
      if (remaining() <= 0) return invalidate('timeout');
      if (mono() - feedbackMono < FEEDBACK_MS) return snapshot();
      index++; status = 'active'; feedback = null;
      deadlineWall = wall() + SECONDS * 1000; deadlineMono = mono() + SECONDS * 1000;
      return emit();
    }
    return { start: start, answer: answer, next: next, tick: tick, invalidate: invalidate, snapshot: snapshot };
  }
  return Object.freeze({ createSession: createSession, shuffle: shuffle, count: COUNT, secondsPerQuestion: SECONDS });
}));
