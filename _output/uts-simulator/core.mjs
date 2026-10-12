export function validateSet(set) {
  if (!set || typeof set !== 'object') throw new Error('Set soal tidak valid.');
  if (!set.id || !Array.isArray(set.questions) || !Array.isArray(set.essays) ||
      set.questions.length + set.essays.length === 0) {
    throw new Error('Set perlu id, questions, dan essays.');
  }
  if (!Number.isInteger(set.points_per_essay) || set.points_per_essay < 1 ||
      typeof set.points_per_mcq !== 'number' || !Number.isFinite(set.points_per_mcq) || set.points_per_mcq <= 0 ||
      !Number.isInteger(set.duration_minutes) || set.duration_minutes < 1) {
    throw new Error('Bobot soal dan durasi perlu berupa angka positif.');
  }
  const ids = new Set();
  for (const question of set.questions) {
    if (!question.id || ids.has(question.id)) throw new Error(`ID soal ganda: ${question.id}`);
    ids.add(question.id);
    if (!Array.isArray(question.options) || question.options.length !== 5) {
      throw new Error(`Soal ${question.id} harus memiliki lima opsi.`);
    }
    if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer > 4) {
      throw new Error(`Kunci soal ${question.id} harus 0 sampai 4.`);
    }
    if (!question.prompt || !question.source) throw new Error(`Soal ${question.id} belum lengkap.`);
  }
  for (const essay of set.essays) {
    if (!essay.id || ids.has(essay.id)) throw new Error(`ID esai ganda: ${essay.id}`);
    ids.add(essay.id);
    if (!essay.prompt || !essay.source || !Array.isArray(essay.rubric) || essay.rubric.length !== set.points_per_essay ||
        essay.rubric.some(item => !item.criterion || !item.expected)) {
      throw new Error(`Esai ${essay.id} perlu pertanyaan dan ${set.points_per_essay} kriteria.`);
    }
  }
  return set;
}

export function scoreMultipleChoice(set, answers) {
  const perQuestion = {};
  let score = 0;
  for (const question of set.questions) {
    const correct = answers[question.id] === question.answer;
    perQuestion[question.id] = correct;
    if (correct) score += set.points_per_mcq;
  }
  return { score, maximum: set.questions.length * set.points_per_mcq, perQuestion };
}

export function createAttempt(set, answers, essayAnswers, attemptId, submittedAt) {
  const mcq = scoreMultipleChoice(set, answers);
  return {
    schema_version: 1,
    set_id: set.id,
    attempt_id: attemptId,
    submitted_at: submittedAt,
    mcq_answers: Object.fromEntries(set.questions.map(q => [q.id, answers[q.id] ?? null])),
    essay_answers: Object.fromEntries(set.essays.map(q => [q.id, essayAnswers[q.id] ?? ''])),
    mcq_score: mcq.score,
    mcq_maximum: mcq.maximum,
  };
}

export function validateEssayReport(set, attempt, report) {
  if (!report || report.set_id !== set.id || report.attempt_id !== attempt.attempt_id) {
    throw new Error('Laporan nilai tidak cocok dengan set atau percobaan ini.');
  }
  if (!Array.isArray(report.essay_scores) || report.essay_scores.length !== set.essays.length) {
    throw new Error('Jumlah esai dalam laporan tidak sesuai.');
  }
  const ids = new Set();
  let total = 0;
  for (const item of report.essay_scores) {
    if (!set.essays.some(e => e.id === item.id) || ids.has(item.id)) {
      throw new Error(`ID esai tidak dikenal atau ganda: ${item.id}`);
    }
    ids.add(item.id);
    const essay = set.essays.find(e => e.id === item.id);
    if (!Array.isArray(item.criterion_scores) || item.criterion_scores.length !== essay.rubric.length ||
        item.criterion_scores.some(value => ![0, 0.5, 1].includes(value))) {
      throw new Error(`Nilai kriteria ${item.id} harus ${essay.rubric.length} angka 0, 0.5, atau 1.`);
    }
    if (typeof item.feedback !== 'string') throw new Error(`Umpan balik ${item.id} belum ada.`);
    total += item.criterion_scores.reduce((a, b) => a + b, 0);
  }
  if (Math.abs(total - report.total_essay_score) > 0.001) {
    throw new Error('Jumlah nilai esai tidak sesuai rincian kriteria.');
  }
  return { essayScore: total, essayMaximum: set.essays.length * set.points_per_essay,
    finalScore: attempt.mcq_score + total,
    maximum: set.questions.length * set.points_per_mcq + set.essays.length * set.points_per_essay };
}
