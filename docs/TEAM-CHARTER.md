# Team Charter — Group 5
## Bani Hostel Management System (BHMS)

**Course:** DCIT 321 — Software Evolution (Option A1)
**Repository:** https://github.com/Vanessasvk/University-Hostel-Booking-System
**Version governed by this charter:** v1.0.0

---

## 1. Members and Roles

| Role | Count | Member(s) | Primary Responsibility |
|---|---|---|---|
| Product Leader | 1 | Epaphras Asiedu | Monorepo scaffolding, API contracts, PR merges, v1.0.0 tag. |
| Configuration Managers | 2 | Vanessa Van-Kpikpi; Jason Fritz Andoh | Repo governance (templates, `CONTRIBUTING.md`, `CHANGELOG.md`, branch protection); root scripts + `db.js` + CI workflow. |
| Modernisation Leads | 2 | Enock Nii Korley Tetteh; Solomon Agyabeng | Auth API + Student model; Room model, booking + receipt service. |
| Quality & Debt Leads | 2 | Franklin Nii Aryeetey; Nana Akosua Nimfah-Essuma | Student UI + ESLint/madge; Admin Ledger UI + `receiptService.js` baseline coupling. |
| Test Leads | 2 | Michelle Nana Abena Asantewaa Sarfo; Erica Ama Abakah | Jest + Supertest harness, PR endpoint verification; v1.0.1 patch (JCR rounding + double-booking). |
| Data & Documentation Lead | 1 | **Aham Adomah Elienam Tsorblewu** | `scripts/seed.js`; `docs/SRS-bani-hostel.md`; this Team Charter. |

---

## 2. Branching Policy

- `main` is protected. No direct pushes.
- All work happens on a feature branch named `<type>/<scope>` per the allocation table, e.g.:
  - `feat/base-student-auth`
  - `feat/base-rooms-booking`
  - `chore/repo-governance`
  - `docs/srs-and-seed-data`
  - `fix/jcr-rounding-bug`
- Feature branches merge into `main` only via reviewed Pull Requests.

---

## 3. Commit Convention

Conventional Commits:

| Type | Use for |
|---|---|
| `feat` | New feature |
| `fix` | Bug fix (incl. v1.0.1 patch) |
| `chore` | Tooling, config, CI |
| `docs` | Documentation |
| `test` | Test harness and cases |
| `refactor` | Code change without behavior change |

Example: `docs(seed): add seed script and v1.0.0 SRS + team charter`

---

## 4. Pull Request Workflow

1. Open a PR against `main` using the repository's PR template.
2. Link the PR to the corresponding task/issue.
3. At least **one reviewer** must approve; QA Lead (Michelle) verifies every endpoint touched.
4. Product Leader (Epaphras) performs the final merge.
5. Squash-merge to keep `main` history linear.

---

## 5. Communication

| Channel | Purpose | Expectation |
|---|---|---|
| Group chat (WhatsApp/Discord) | Daily coordination | Reply within 24 hours |
| GitHub Issues | Task tracking | One issue per feature branch |
| PR comments | Technical review | Reviewer responds within 24 hours |

---

## 6. Definition of Done (per PR)

- [ ] Endpoint or deliverable matches the API Contract or this repo's schema.
- [ ] Local test passes (Jest + Supertest for backend; build for client).
- [ ] Code passes ESLint (complexity threshold enforced).
- [ ] PR approved by at least one reviewer.
- [ ] Relevant docs updated (`docs/` and/or `CHANGELOG.md`).

---

## 7. Release and Versioning Policy

- The project follows **Semantic Versioning**.
- **v1.0.0** is tagged by Epaphras once all v1.0.0 branches are merged.
- **v1.0.1** is a PATCH release owned by Erica, fixing:
  - JCR dues rounding error.
  - Double-booking bug.
- **v2.0.0** is the modernisation release (instalments, penalties, room change, analytics).

---

## 8. Escalation

| Situation | Escalate to |
|---|---|
| Blocked on backend merge | Epaphras Asiedu |
| Test failure on `main` | Michelle Sarfo |
| Merge conflict | Vanessa Van-Kpikpi |
| Schema drift between model and API Contract | Epaphras Asiedu |

---

## 9. Agreement

By working in this repository, all group members agree to this charter for the duration of v1.0.0 and v1.0.1.

**Signed:**
- Epaphras Asiedu — Product Leader
- Vanessa Van-Kpikpi — Configuration Manager
- Jason Fritz Andoh — Configuration Manager
- Enock Nii Korley Tetteh — Modernisation Lead
- Solomon Agyabeng — Modernisation Lead
- Franklin Nii Aryeetey — Quality & Debt Lead
- Nana Akosua Nimfah-Essuma — Quality & Debt Lead
- Michelle Nana Abena Asantewaa Sarfo — Test Lead
- Erica Ama Abakah — Test Lead
- **Aham Adomah Elienam Tsorblewu** — Data & Documentation Lead
