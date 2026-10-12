import { validateSet, scoreMultipleChoice, createAttempt, validateEssayReport } from './core.mjs';

const $ = id => document.getElementById(id);
let set;
let state;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function storageKey() { return `exam-simulation:v2:${set.id}`; }
function save() { localStorage.setItem(storageKey(), JSON.stringify(state)); }

function loadState() {
  try { state = JSON.parse(localStorage.getItem(storageKey()) || 'null'); } catch { state = null; }
  if (!state || typeof state !== 'object') {
    state = { answers: {}, essayAnswers: {}, currentIndex: 0, startedAt: new Date().toISOString(), submitted: false, attempt: null, report: null };
  }
  if (!state.answers) state.answers = {};
  if (!state.essayAnswers) state.essayAnswers = {};
  if (!Number.isInteger(state.currentIndex)) state.currentIndex = 0;
  state.currentIndex = Math.min(Math.max(state.currentIndex, 0), set.questions.length + set.essays.length - 1);
  save();
}

function allItems() { return [...set.questions.map(q => ({ ...q, kind: 'mcq' })), ...set.essays.map(q => ({ ...q, kind: 'essay' }))]; }
function answeredCount() {
  return set.questions.filter(q => Number.isInteger(state.answers[q.id])).length +
    set.essays.filter(q => (state.essayAnswers[q.id] || '').trim().length > 0).length;
}

function renderTimer() {
  const timer = $('timer');
  if (state.submitted) { timer.textContent = 'Selesai'; timer.classList.remove('expired'); return; }
  const elapsed = Math.floor((Date.now() - new Date(state.startedAt).getTime()) / 1000);
  const remaining = Math.max(0, set.duration_minutes * 60 - elapsed);
  timer.textContent = `${String(Math.floor(remaining / 60)).padStart(2,'0')}:${String(remaining % 60).padStart(2,'0')}`;
  timer.classList.toggle('expired', remaining === 0);
}

function renderNav() {
  const nav = $('question-nav');
  nav.replaceChildren();
  const items = allItems();
  const groups = new Map();
  items.forEach((item, index) => {
    const label = item.kind === 'essay' ? 'Esai' : `Topik ${item.topic}`;
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push({ item, index });
  });
  for (const [label, entries] of groups) {
    const group = element('section', 'nav-group');
    const title = element('div', 'nav-group-title');
    title.append(element('span', '', label));
    title.append(element('span', '', `${entries.filter(({item}) => item.kind === 'mcq' ? Number.isInteger(state.answers[item.id]) : (state.essayAnswers[item.id] || '').trim().length > 0).length}/${entries.length}`));
    const grid = element('div', 'number-grid');
    for (const { item, index } of entries) {
      const done = item.kind === 'mcq' ? Number.isInteger(state.answers[item.id]) : (state.essayAnswers[item.id] || '').trim().length > 0;
      const button = element('button', `number-button${done ? ' answered' : ''}${index === state.currentIndex ? ' active' : ''}`, String(index + 1));
      button.type = 'button';
      button.setAttribute('aria-label', `Soal ${index + 1}${done ? ', terjawab' : ', belum dijawab'}`);
      button.onclick = () => { state.currentIndex = index; save(); render(); };
      grid.append(button);
    }
    group.append(title, grid);
    nav.append(group);
  }
  const answered = answeredCount();
  $('progress-text').textContent = `${answered} / ${items.length}`;
  $('progress-fill').style.width = `${100 * answered / items.length}%`;
}

function renderFeedback(item) {
  const area = $('answer-feedback');
  area.replaceChildren();
  area.hidden = !state.submitted;
  if (!state.submitted) return;
  if (item.kind === 'mcq') {
    const selected = state.answers[item.id];
    const correct = selected === item.answer;
    area.append(element('strong', '', correct ? 'Jawaban benar' : `Jawaban benar: ${'ABCDE'[item.answer]}. ${item.options[item.answer]}`));
    area.append(element('div', '', item.explanation));
  } else {
    area.append(element('strong', '', `Rubrik penilaian esai, maksimum ${set.points_per_essay} poin`));
    const list = element('ol', 'rubric-list');
    for (const part of item.rubric) list.append(element('li', '', `${part.criterion}: ${part.expected}`));
    area.append(list);
    const reportItem = state.report?.essay_scores?.find(x => x.id === item.id);
    if (reportItem) {
      area.append(element('strong', '', `Nilai: ${reportItem.criterion_scores.reduce((a,b) => a+b,0)} / ${set.points_per_essay}`));
      area.append(element('div', '', reportItem.feedback));
    }
  }
}

function renderQuestion() {
  const items = allItems();
  const item = items[state.currentIndex];
  $('question-kind').textContent = item.kind === 'essay' ? `Esai · ${set.points_per_essay} poin` : `Pilihan ganda · ${set.points_per_mcq} poin`;
  $('question-number').textContent = `${state.currentIndex + 1} / ${items.length}`;
  $('topic-name').textContent = `TOPIK ${item.topic} · ${set.topic_labels?.[item.topic] || set.course}`;
  $('source-locator').textContent = item.source?.slides ? `Rujukan slide ${item.source.slides}` : 'Rujukan tersedia di set soal';
  $('question-prompt').textContent = item.prompt;
  const answerArea = $('answer-area');
  answerArea.replaceChildren();
  if (item.kind === 'mcq') {
    const options = element('div', 'option-list');
    item.options.forEach((option, index) => {
      const selected = state.answers[item.id] === index;
      const classes = ['option'];
      if (selected) classes.push('selected');
      if (state.submitted && item.answer === index) classes.push('correct');
      if (state.submitted && selected && item.answer !== index) classes.push('incorrect');
      const button = element('button', classes.join(' '));
      button.type = 'button';
      button.disabled = state.submitted;
      button.setAttribute('aria-pressed', selected ? 'true' : 'false');
      button.append(element('span', 'option-letter', 'ABCDE'[index]));
      button.append(element('span', '', option));
      button.onclick = () => { state.answers[item.id] = index; save(); render(); };
      options.append(button);
    });
    answerArea.append(options);
  } else {
    const input = element('textarea', 'essay-input');
    input.placeholder = 'Tulis analisis Anda di sini. Jelaskan alasan, langkah, dan kaitannya dengan materi.';
    input.setAttribute('aria-label', `Jawaban esai ${item.id}`);
    input.value = state.essayAnswers[item.id] || '';
    input.disabled = state.submitted;
    input.oninput = () => { state.essayAnswers[item.id] = input.value; save(); renderNav(); };
    answerArea.append(input);
    answerArea.append(element('p', 'essay-note', 'Jawaban tersimpan otomatis di browser ini. Esai akan dinilai berdasarkan analisis materi setelah hasil dikirim ke percakapan.'));
  }
  renderFeedback(item);
  $('previous-button').disabled = state.currentIndex === 0;
  $('next-button').disabled = state.currentIndex === items.length - 1;
}

function downloadJson(filename, content) {
  const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function importGrade(file) {
  try {
    const report = JSON.parse(await file.text());
    validateEssayReport(set, state.attempt, report);
    state.report = report;
    save(); render();
  } catch (error) {
    alert(`Laporan nilai belum dapat dibaca: ${error.message}`);
  }
}

function renderResult() {
  const panel = $('result-panel');
  panel.replaceChildren();
  panel.hidden = !state.submitted;
  if (!state.submitted) return;
  const mcq = scoreMultipleChoice(set, state.answers);
  const final = state.report ? validateEssayReport(set, state.attempt, state.report) : null;
  panel.append(element('h2', '', final ? 'Nilai akhir simulasi' : 'Pilihan ganda selesai, esai menunggu penilaian'));
  const score = element('div', 'score-line');
  score.append(element('strong', '', final ? `${final.finalScore} / ${final.maximum}` : `${mcq.score} / ${mcq.maximum}`));
  score.append(element('span', '', final ? 'total pilihan ganda dan esai' : 'poin pilihan ganda'));
  panel.append(score);
  panel.append(element('p', '', final
    ? `Esai: ${final.essayScore} / ${final.essayMaximum}. Pilihan ganda: ${mcq.score} / ${mcq.maximum}. Tinjau tiap soal untuk melihat umpan balik.`
    : `Esai: menunggu analisis, maksimum ${set.essays.length * set.points_per_essay} poin. Unduh jawaban, lalu unggah berkas JSON ke percakapan ini. Setelah menerima laporan nilai, impor di sini untuk melihat total.`));
  const actions = element('div', 'result-actions');
  const exportButton = element('button', 'small-button', 'Unduh jawaban JSON');
  exportButton.type = 'button';
  exportButton.onclick = () => downloadJson(`jawaban-${set.id}-${state.attempt.attempt_id}.json`, state.attempt);
  actions.append(exportButton);
  const importButton = element('button', 'small-button', 'Impor nilai esai');
  importButton.type = 'button';
  const fileInput = element('input');
  fileInput.type = 'file'; fileInput.accept = 'application/json,.json'; fileInput.hidden = true;
  fileInput.onchange = () => { if (fileInput.files[0]) importGrade(fileInput.files[0]); };
  importButton.onclick = () => fileInput.click();
  actions.append(importButton, fileInput);
  panel.append(actions);
}

function render() {
  $('course-label').textContent = set.course;
  $('set-title').textContent = set.title;
  $('set-description').textContent = set.description || '';
  renderNav(); renderQuestion(); renderResult(); renderTimer();
  $('submit-button').disabled = state.submitted;
  $('submit-button').textContent = state.submitted ? 'Sudah dikumpulkan' : 'Submit jawaban';
  $('exam').hidden = false;
}

function submit() {
  if (state.submitted) return;
  const remaining = allItems().length - answeredCount();
  if (remaining && !confirm(`${remaining} soal belum dijawab. Kumpulkan sekarang?`)) return;
  state.attempt = createAttempt(set, state.answers, state.essayAnswers, crypto.randomUUID(), new Date().toISOString());
  state.submitted = true;
  save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function start(newSet) {
  set = validateSet(newSet);
  loadState();
  $('load-error').hidden = true;
  render();
}

async function boot() {
  try {
    const params = new URLSearchParams(location.search);
    const requested = params.get('set') || 'msi-uts-topik-1-6-2026';
    if (!/^[a-z0-9-]+$/.test(requested)) throw new Error('Nama set pada URL tidak valid.');
    const response = await fetch(`sets/${requested}.json`);
    if (!response.ok) throw new Error(`Berkas set tidak ditemukan: ${requested}.json`);
    await start(await response.json());
  } catch (error) {
    $('load-error').hidden = false;
    $('load-error').textContent = `Set soal belum terbuka. Jalankan aplikasi lewat server lokal (python3 -m http.server 8765 dari folder ini), lalu buka http://localhost:8765. Anda juga dapat memilih berkas JSON melalui “Ganti set soal”. Detail: ${error.message}`;
  }
}

$('previous-button').onclick = () => { state.currentIndex--; save(); render(); };
$('next-button').onclick = () => { state.currentIndex++; save(); render(); };
$('submit-button').onclick = submit;
$('reset-button').onclick = () => {
  if (!set || !confirm('Hapus jawaban simulasi ini dan mulai dari awal?')) return;
  localStorage.removeItem(storageKey()); loadState(); render();
};
$('set-file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  try { await start(JSON.parse(await file.text())); }
  catch (error) { alert(`Set soal tidak valid: ${error.message}`); }
  event.target.value = '';
};
document.addEventListener('keydown', event => {
  if (!set || state?.submitted || event.altKey || event.ctrlKey || event.metaKey) return;
  if (['TEXTAREA','INPUT'].includes(document.activeElement?.tagName)) return;
  const index = 'abcde'.indexOf(event.key.toLowerCase());
  const item = allItems()[state.currentIndex];
  if (item?.kind === 'mcq' && index >= 0) {
    state.answers[item.id] = index; save(); render();
  }
});
setInterval(() => { if (set && state) renderTimer(); }, 1000);
boot();
