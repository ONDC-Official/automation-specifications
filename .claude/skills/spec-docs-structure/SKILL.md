---
name: spec-docs-structure
description: Create or update the `config/docs` folder of an ONDC automation-specifications spec version (any domain, e.g. FIS12 2.2.1, NTS10 1.0.0 / 2.1.0). Use when asked to set up, replicate, or add docs (overview, changelogs, release notes, references, resources, per-flow sequence diagrams) for a domain/version, modelled on the FIS12 2.2.1 Purchase Finance layout.
---

# Spec docs structure (`config/docs`)

Reference implementation: FIS12 2.2.1 (branch `draft-FIS12-PF-2.2.1`), `config/docs/`.
`config/index.yaml` pulls the folder in via `x-docs: {$ref: ./docs}`, so everything in `docs/` is rendered by the Developer Guide frontend. Docs are **flat markdown** (no subfolders except `images/`).

## Layout

```
config/docs/
├── overview.md                                   # Use Case Brief tab
├── changelogs.md                                 # Changelog tab
├── release-notes.md                              # stub: "# ONDC:<DOMAIN> <ver> — Release Notes"
├── references.md                                 # stub: "# ONDC:<DOMAIN> <ver> — References"
├── <usecase>-resources-01-<name>.md              # Additional Resources tab (numbered, ordered)
├── <usecase>-resources-02-<name>.md
├── <flow-slug>-sequence-diagrams.md              # one per flow YAML (internal data file)
└── images/<usecase>.png                          # assets referenced by resources
```

`<usecase>` = kebab-case use case name (`purchase-finance`). One use case = one set; for domains with several use cases, repeat per use case (and use a use-case heading per section in overview/changelog).

## File contracts

### overview.md
`# <Use Case Name>` · `---` · then sections in this order:
1. `## Overview` – what the product is, market analogy, who runs what.
2. `## Participants` – table `| Participant | What This Means |`.
3. `## The User Journey` – numbered `### 1. Stage` subsections. Each: prose, then a `Network interaction:` table `| API | Description |` using backticked actions (`/search`, `/on_search` …).
4. `## Additional Scenarios` – numbered `###` (cancellation, returns, prepayment, etc.), same API table pattern.
5. `## Loan States` (or domain equivalent state table `| # | State | Description |`).
6. `## Issue and Grievance Management` – IGM note (reuse across the domain).
7. `---` then `## Figma` link (if any).

### changelogs.md
```
### Change Logs: <DOMAIN>-<ver> API specs

| Version | <DOMAIN>_<ver>_<DDMMYY> |
| :--- | :--- |

##### <Use Case>:

****<Nth Month YYYY>****
- bullet per change (nested bullets for lists of fields/tags)
```
Newest entries appended at the bottom. Version cell = release tag (`FIS12_2.2.1_221024` style). First entry = initial release date.

### release-notes.md / references.md
Stubs with H1 `# ONDC:<DOMAIN> <ver> — Release Notes|References` + one placeholder line. Fill when known.

### <usecase>-resources-NN-<name>.md
Zero-padded `NN` controls order. Each starts with `# <Title>`. Seen in FIS12: `01-kfsdoc` (KFS field↔key-name table), `02-flow-diagram` (image link to `images/<usecase>.png`, raw GitHub URL on the spec branch), `03-xinput-form-response` (XInput schema explanation). Pick resources relevant to the domain; keep names kebab-case.

### <flow-slug>-sequence-diagrams.md
**Flow slug rule:** flow `id` in `flows/index.yaml` → lowercase, every non-alphanumeric run → `-`, trim, append `-sequence-diagrams.md`.
`Purchase_Finance_With_AA_With_IGM(v-1.0.0)` → `purchase-finance-with-aa-with-igm-v-1-0-0-sequence-diagrams.md`.
Every flow YAML in `config/flows/**` needs exactly one file.

Body:
1. `# <Flow Name> — Sequence Diagrams`
2. Fixed boilerplate paragraph: internal data file for the "Sequence Diagram" tab; frontend filters it from other tabs and looks up the section by `action_id`; "One `## <action_id>` heading per step of `<flow>.yaml`, in that flow's own step order, each followed by its Mermaid `sequenceDiagram`."
3. Optional notes paragraph for steps with no source diagram (which diagram was reused, e.g. unsolicited on_status; IGM generic diagrams).
4. For each step, in flow order: `## <action_id>` (**exactly** the `action_id` in the flow YAML, incl. form steps like `product_details_form`, `*_unsolicited`) + a fenced ```` ```mermaid ```` `sequenceDiagram` with `title`, with the current step highlighted via `rect rgb(191, 223, 255) … end`. Form steps use a `Lender Form Service` participant (Get Form / Form Submission / Submission ID). API steps show BAP→Gateway→Registry→BPP with ACKs for discovery, direct BAP↔BPP for later calls.

Flow variants (secondary flows: cancellation, foreclosure, missed EMI, pre-part payment, multiple offer, IGM `(v-1.0.0)`, single-redirection) copy the primary flow's file and then add/remove steps to match their own YAML. IGM variants add `issue / on_issue / issue_status / on_issue_status` with generic diagrams.

## Procedure for a new domain/version (e.g. NTS10 1.0.0, 2.1.0)

1. Read `config/index.yaml` (domain, version, `x-usecases`, `x-branch-name`) and `config/flows/index.yaml` (flow ids, `action_id`s per section) of the target spec. Do not assume FIS12 names.
2. Create `config/docs/` with the four fixed files (`overview`, `changelogs`, `release-notes`, `references`) – substitute domain, version, use-case names. Draft overview from the spec’s flows/attributes; mark unknown facts `TODO`, never invent.
3. Add resource files `<usecase>-resources-NN-*.md` and `images/` only where source material exists.
4. For every flow in `flows/index.yaml` + each YAML under `flows/**`, generate the sequence-diagram file using the slug rule; headings must equal the YAML `action_id`s, in order. Verify with:
   ```bash
   # action_ids in flow YAML vs headings in doc
   diff <(grep -oE 'action_id: *\S+' flow.yaml | awk '{print $2}' | awk '!s[$0]++') \
        <(grep '^## ' doc.md | sed 's/^## //')
   ```
5. Seed changelog with the initial release entry for that version; keep each version in its own branch/folder (versions 1.0.0 and 2.1.0 do not share docs).
6. Final check: every flow has a sequence file, no orphan sequence file, `index.yaml` still has `x-docs: {$ref: ./docs}`, image paths resolve.

## Pitfalls seen in FIS12 2.2.1
- Raw GitHub image URL embeds the user/branch (`draft-FIS12-PF-2.2.1`) – update for the new repo/branch.
- Sequence files were copy-pasted per variant; stale headings drift from the YAML – always re-diff.
- Typos in changelog (`22st`, `MERCHANT_AND_PRDOUCT_DEATILS`) mirror real field names/dates; don't copy them blindly into a new domain.
