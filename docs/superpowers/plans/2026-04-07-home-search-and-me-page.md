# Home Search And Me Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move search entry into the home page, remove the search tab, and add a dedicated Me tab with a Settings page.

**Architecture:** Keep the existing `pages/search/search` page as a non-tab destination and expose it from a home-page search entry. Add lightweight `pages/me` and `pages/settings` pages, then update `app.json` tab/page registration and icons.

**Tech Stack:** Native WeChat Mini Program, WXML, WXSS, JavaScript, Vitest

---

### Task 1: Lock Navigation Requirements With A Failing Test

**Files:**
- Create: `tests/app-config.test.js`
- Test: `app.json`

- [ ] **Step 1: Write the failing test**
- [ ] **Step 2: Run `npm test -- tests/app-config.test.js` and verify it fails**
- [ ] **Step 3: Update `app.json` and related files minimally**
- [ ] **Step 4: Re-run the test and verify it passes**

### Task 2: Add Home Search Entry

**Files:**
- Modify: `pages/home/home.js`
- Modify: `pages/home/home.wxml`
- Modify: `pages/home/home.wxss`

- [ ] **Step 1: Keep search as a visual search box on the home page**
- [ ] **Step 2: Route taps to `pages/search/search`**
- [ ] **Step 3: Preserve existing reminder content layout**

### Task 3: Add Me Tab And Settings Page

**Files:**
- Create: `pages/me/me.js`
- Create: `pages/me/me.wxml`
- Create: `pages/me/me.wxss`
- Create: `pages/me/me.json`
- Create: `pages/settings/settings.js`
- Create: `pages/settings/settings.wxml`
- Create: `pages/settings/settings.wxss`
- Create: `pages/settings/settings.json`
- Modify: `assets/icons/generate_icons.py`

- [ ] **Step 1: Add a light Me page with a Settings entry**
- [ ] **Step 2: Add a simple Settings page shell**
- [ ] **Step 3: Add Me tab icons and register the new tab**

### Task 4: Verify End To End

**Files:**
- Test: `tests/app-config.test.js`

- [ ] **Step 1: Run `npm test`**
- [ ] **Step 2: Check that `app.json` tabs are `首页 / 联系人 / 关系图 / 我的`**
