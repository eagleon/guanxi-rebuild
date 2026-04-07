# Test Foundation And Contact Edit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a minimal root-level automated test setup that covers both pure utility code and contact-edit education logic.

**Architecture:** Use a root `vitest` setup so tests run in plain Node without trying to boot a full mini program runtime. Keep page-specific logic testable by extracting the education normalization and payload shaping into a focused helper module that the page imports.

**Tech Stack:** Node.js, Vitest, CommonJS

---

### Task 1: Add Root Test Foundation

**Files:**
- Create: `package.json`
- Create: `vitest.config.js`

- [ ] **Step 1: Write the failing test command expectation**

Root scripts should expose a `test` command that runs `vitest run`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: fail because root `package.json` does not exist yet.

- [ ] **Step 3: Write minimal implementation**

Add a root `package.json` with `vitest` as a dev dependency and a `test` script.
Add a minimal `vitest.config.js` that uses the Node environment and includes `tests/**/*.test.js`.

- [ ] **Step 4: Run test to verify it passes far enough to discover test files**

Run: `npm test`
Expected: `vitest` starts and reports no tests found or failing tests from later tasks.

### Task 2: Add Utility Tests For `utils/date.js`

**Files:**
- Test: `tests/utils/date.test.js`

- [ ] **Step 1: Write the failing tests**

Cover:
- `parseFuzzyDate('0000-05-12')` returns `{ year: null, month: 5, day: 12 }`
- `isReminderEligible('0000-05-00')` returns `false`
- `formatFuzzyDate('2020-05-12', false)` returns `2020年5月12日`
- `formatFuzzyDate('0000-05-12', true)` returns `5月12日（农历）`

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/utils/date.test.js`
Expected: fail because test foundation is not installed yet or because the test file does not exist yet.

- [ ] **Step 3: Write minimal implementation**

Add the test file and keep `utils/date.js` unchanged unless a test reveals a real behavior bug.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/utils/date.test.js`
Expected: pass.

### Task 3: Extract And Test Contact Edit Education Helpers

**Files:**
- Create: `pages/contact-edit/education.js`
- Modify: `pages/contact-edit/contact-edit.js`
- Test: `tests/pages/contact-edit/education.test.js`

- [ ] **Step 1: Write the failing tests**

Cover:
- `normalizeEducationItem({ degree: '硕士' })` assigns the correct picker index
- `normalizeEducationItem({ degree: '自定义学历' })` preserves the degree and sets `degreeIndex` to `null`
- `normalizeEducationList` maps arrays consistently
- `buildEducationPayload` strips `degreeIndex` and keeps `school`, `degree`, `year_start`, `year_end`

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/pages/contact-edit/education.test.js`
Expected: fail because helper module does not exist yet.

- [ ] **Step 3: Write minimal implementation**

Create `pages/contact-edit/education.js` exporting:
- `DEGREE_OPTIONS`
- `normalizeEducationItem`
- `normalizeEducationList`
- `buildEducationPayload`

Update `pages/contact-edit/contact-edit.js` to import and use those helpers.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/pages/contact-edit/education.test.js`
Expected: pass.

### Task 4: Verify Full Test Suite

**Files:**
- Test: `tests/utils/date.test.js`
- Test: `tests/pages/contact-edit/education.test.js`

- [ ] **Step 1: Run the full suite**

Run: `npm test`
Expected: all tests pass.
