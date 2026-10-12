#!/usr/bin/env python3
"""Copy course PDFs and Markdown notes into this repository without deleting versions."""

import argparse
import hashlib
import json
import shutil
from datetime import date
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
MANIFEST = REPO / 'sources' / 'manifest.json'


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


def kind(path: Path) -> str:
    if path.suffix.lower() == '.md':
        return 'lecture-note'
    if path.name.startswith('AF-') or path.name.startswith('Ch5-AF') or path.name.startswith('Ch 6-AF') or path.name.startswith('Ch 7-AF'):
        return 'augmented-slide'
    return 'slide'


def sync(course_dir: Path) -> dict:
    if not course_dir.is_dir():
        raise SystemExit(f'Course directory missing: {course_dir}')
    prior = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {'schema_version': 1, 'sources': []}
    known_hashes = {item['sha256'] for item in prior['sources']}
    records = list(prior['sources'])
    folders = sorted(
        (p for p in course_dir.iterdir() if p.is_dir() and p.name.startswith('Topik ') and p.name[6:].isdigit()),
        key=lambda p: int(p.name[6:]),
    )
    for folder in folders:
        topic = int(folder.name[6:])
        for source in sorted(folder.iterdir()):
            if not source.is_file() or source.suffix.lower() not in {'.pdf', '.md'}:
                continue
            digest = sha256(source)
            if digest in known_hashes:
                continue
            target_dir = REPO / 'sources' / f'topik-{topic}'
            target_dir.mkdir(parents=True, exist_ok=True)
            target = target_dir / source.name
            if target.exists() and sha256(target) != digest:
                target = target.with_name(f'{target.stem}-{digest[:8]}{target.suffix}')
            shutil.copy2(source, target)
            record = {
                'id': f't{topic}-{digest[:12]}',
                'topic': topic,
                'kind': kind(source),
                'path': target.relative_to(REPO).as_posix(),
                'original_name': source.name,
                'sha256': digest,
                'bytes': target.stat().st_size,
                'added_on': date.today().isoformat(),
            }
            records.append(record)
            known_hashes.add(digest)
            print(f'ADDED {record["id"]} {record["path"]}')
    prior['sources'] = sorted(records, key=lambda r: (r['topic'], r['kind'], r['path']))
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.write_text(json.dumps(prior, ensure_ascii=False, indent=2) + '\n')
    return prior


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--course-dir', type=Path, required=True)
    args = parser.parse_args()
    result = sync(args.course_dir)
    print(f'TOTAL {len(result["sources"])} sources')
