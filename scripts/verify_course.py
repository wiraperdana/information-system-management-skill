#!/usr/bin/env python3
"""Verify copied sources and the current MSI exam set."""

import hashlib
import json
import re
import subprocess
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'sources/manifest.json'
SET = ROOT / '_output/uts-simulator/sets/msi-uts-topik-1-6-2026.json'


def check(condition, message):
    if not condition:
        raise SystemExit(message)


def pdf_pages(path):
    info = subprocess.check_output(['pdfinfo', str(path)], text=True)
    return int(re.search(r'^Pages:\s+(\d+)', info, re.MULTILINE).group(1))


manifest = json.loads(MANIFEST.read_text())
sources = manifest['sources']
check(len(sources) == len({s['id'] for s in sources}), 'Duplicate source ID')
check(len(sources) == len({s['sha256'] for s in sources}), 'Duplicate source hash')
by_id = {s['id']: s for s in sources}
for item in sources:
    path = ROOT / item['path']
    check(path.is_file(), f'Missing source: {path}')
    check(path.stat().st_size == item['bytes'], f'Wrong source size: {path}')
    check(hashlib.sha256(path.read_bytes()).hexdigest() == item['sha256'], f'Wrong source hash: {path}')

exam = json.loads(SET.read_text())
questions = exam['questions']
essays = exam['essays']
check(len(questions) == 80, 'MSI set must have 80 MCQs')
check(len(essays) == 5, 'MSI set must have 5 essays')
check(80 * exam['points_per_mcq'] + 5 * exam['points_per_essay'] == 100, 'Maximum is not 100')
all_items = questions + essays
check(len({q['id'] for q in all_items}) == 85, 'Question IDs are not unique')
check(len({q['prompt'] for q in all_items}) == 85, 'Question prompts are not unique')
page_counts = {}
for question in all_items:
    source = question['source']
    record = by_id.get(source['id'])
    check(record is not None, f'Unknown source in {question["id"]}')
    check(record['topic'] == question['topic'], f'Source topic mismatch in {question["id"]}')
    check(record['path'].lower().endswith('.pdf'), f'Primary question source is not a PDF: {question["id"]}')
    if 'note_id' in source:
        note = by_id.get(source['note_id'])
        check(note and note['topic'] == question['topic'] and note['path'].endswith('.md'), f'Invalid note source: {question["id"]}')
    if record['id'] not in page_counts:
        page_counts[record['id']] = pdf_pages(ROOT / record['path'])
    for page in map(int, re.findall(r'\d+', source['slides'])):
        check(1 <= page <= page_counts[record['id']], f'Page outside source in {question["id"]}: {page}')
for question in questions:
    check(len(question['options']) == 5, f'Wrong option count: {question["id"]}')
    check(len(set(question['options'])) == 5, f'Duplicate option: {question["id"]}')
    check(question['answer'] in range(5), f'Wrong answer key: {question["id"]}')
    check(bool(question['explanation']), f'Missing explanation: {question["id"]}')
for essay in essays:
    check(len(essay['rubric']) == 4, f'Wrong rubric count: {essay["id"]}')
print(f'OK: {len(sources)} source files, {len(questions)} MCQs, {len(essays)} essays, 100 points')
print('MCQ topics:', dict(sorted(Counter(q['topic'] for q in questions).items())))
print('Answer positions:', dict(sorted(Counter('ABCDE'[q['answer']] for q in questions).items())))
