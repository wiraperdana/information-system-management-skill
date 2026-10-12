import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateSet, scoreMultipleChoice, createAttempt, validateEssayReport } from '../_output/uts-simulator/core.mjs';

const set = validateSet(JSON.parse(readFileSync(new URL('../_output/uts-simulator/sets/msi-uts-topik-1-6-2026.json', import.meta.url))));
const answers = Object.fromEntries(set.questions.map((q, index) => [q.id, index < 60 ? q.answer : (q.answer + 1) % 5]));
const mcq = scoreMultipleChoice(set, answers);
assert.deepEqual([mcq.score, mcq.maximum], [60, 80]);
const attempt = createAttempt(set, answers, Object.fromEntries(set.essays.map(q => [q.id, 'Contoh jawaban'])), 'local-test', '2026-10-11T00:00:00Z');
assert.equal(attempt.mcq_score, 60);
assert.equal(JSON.stringify(attempt).includes('rubric'), false);
assert.equal(JSON.stringify(attempt).includes('expected'), false);
const report = {
  set_id: set.id, attempt_id: attempt.attempt_id,
  essay_scores: set.essays.map((q, index) => ({ id: q.id, criterion_scores: index === 0 ? [1, 1, 1, 1] : [0.5, 0.5, 0.5, 0.5], feedback: 'Ditinjau per kriteria.' })),
  total_essay_score: 12,
};
assert.deepEqual(validateEssayReport(set, attempt, report), { essayScore: 12, essayMaximum: 20, finalScore: 72, maximum: 100 });
assert.throws(() => validateEssayReport(set, attempt, { ...report, attempt_id: 'other' }));
assert.throws(() => validateEssayReport(set, attempt, { ...report, total_essay_score: 13 }));
const otherSet = structuredClone(set);
otherSet.id = 'course-two';
otherSet.topic_labels = { 1: 'Topik baru' };
otherSet.questions = otherSet.questions.slice(0, 1);
otherSet.essays = otherSet.essays.slice(0, 1);
assert.equal(validateSet(otherSet).id, 'course-two');
console.log('OK: MCQ scoring, essay review import, report rejection, reusable set');
