---
name: information-system-management
description: Analyze management information systems, business processes, organizational strategy, IT infrastructure, data/BI, and telecommunications using Wira's MSI lecture corpus. Use for MSI case analysis, exam preparation, and grading answers against the supplied course material.
metadata:
  short-description: MSI course theory and case analysis
---

# MSI | Information System Management

Use this skill when Wira calls `$information-system-management` or asks for an MSI analysis based on his course. It covers the six topics currently held in this repo. The course will continue, so treat the corpus and topic map as extendable.

## Grounding

1. Read [course-map.md](references/course-map.md) for the relevant topic and its canonical distinctions.
2. Locate the exact source in `../../sources/manifest.json`. Open the pertinent slide pages and lecture note section before making a course-specific claim. Cite the topic, filename, and PDF slide number or note heading in the answer when the claim matters.
3. Use the augmented lecture slide as the primary source for a topic when present. Use the base slide for context and the Markdown class notes for lecturer emphasis, examples, and discussion. Label an idea from a note as such. If the slide and note conflict, report the discrepancy and ask Wira which interpretation the course expects before using it in a graded answer.
4. The slides list Laudon & Laudon (2020), *Management Information Systems: Managing the Digital Firm*, 16th global edition. The full textbook is absent from this repo. Attribute directly to the lecture slides unless the book itself is supplied and read. Do not invent book page citations.
5. The notes include inferred exam predictions, reconstructed formulas, and “Extra tip” sections. Keep these separate from directly taught slide content. Do not turn them into answer keys without corroboration from a slide or a clear class explanation.

## How to apply the theory

- Identify the business decision, organizational level, actors, process, information flow, and boundary to customers or partners.
- Select the relevant model from the topic map. Define it at first use. Map each model element to case evidence, then state the operational or strategic implication and its limitation.
- For architecture or data cases, trace the process in order: business objective → process → information need → system/technology → governance and adoption → outcome measure.
- Keep close distinctions explicit with a compact comparison table whenever two or more models or mechanisms are contrasted, especially IS vs. IT, TPS/MIS/DSS/ESS, automation/rationalization/BPR/paradigm shift, architecture/infrastructure, IaaS/PaaS/SaaS, OLAP/data mining, and LAN/MAN/WAN.
- Pair abstract frameworks and system flows with a clean concept visualization (inline SVG in HTML outputs or a Mermaid diagram in Markdown) before diving into case steps or calculations.
- Distinguish a slide's example from a verified real-world claim. Flag dated or uncertain examples rather than silently updating them.

## Exam simulator and answer review

The static simulator lives at `../../_output/uts-simulator/`. Its question set is JSON under `sets/`. The UI and grader are course-agnostic, so a new course needs a new set file, not a code rewrite. Read [exam-set-schema.md](references/exam-set-schema.md) before editing a set. Make every question explanation self-contained from first principles: define every concept named in the stem first, include a compact comparison table when contrasting models, include a concept visualization (SVG or diagram) when structural flow matters, break down all distractors (including separating fact and cause clauses in True/False traps), and strip any third-party PII when importing LMS exam printouts after SHA-256 deduplication and visual PNG inspection.

For MSI attempts, score each of 80 multiple-choice questions as 1 for the keyed option and 0 otherwise. Analyze each of five essays against its four rubric criteria. Award each criterion 0, 0.5, or 1 point based on the reasoning and evidence in the answer, allowing accurate equivalent wording. Explain missing or incorrect reasoning briefly. The essay maximum is 20, so the combined maximum is 100. Do not grade essays by keyword occurrence alone.

The browser exports an attempt JSON. After Wira supplies that file or its contents, inspect the answers, produce a grade report matching the schema, and return the total. The browser can import the grade report to display the final score. Keep answer keys and rubric out of the submitted attempt.

## Adding future lectures

Run `python3 scripts/sync_sources.py --course-dir <course-folder>` from the repository root. It copies only new PDF/Markdown content by SHA-256, preserves an older version if a filename changes, and updates `sources/manifest.json`. Then read the new material, update the topic map and source hierarchy, and revise or add question sets only when requested. Keep each question's `source` locator current.
