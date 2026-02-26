const { test, expect }  = require('@playwright/test');
const path              = require('path');
const PdfTextValidator  = require('../utils/PdfTextValidator');

/**
 * Test: Validate that the eligibility text is present in the PDF file.
 *
 * Target text : "CANDIDATES TO ENSURE THEIR ELIGIBILITY FOR THE EXAMINATION:"
 * Target file : Notif-ESEP-25-Engl-18092024.pdf  (workspace root)
 */

const TARGET_TEXT = 'CANDIDATES TO ENSURE THEIR ELIGIBILITY FOR THE EXAMINATION:';
const PDF_PATH    = path.resolve(__dirname, '..', 'Notif-ESEP-25-Engl-18092024.pdf');

test.describe('PDF Text Validation – Eligibility', () => {

  let validator;

  // ── Parse the PDF once before all tests ────────────────────────────────
  test.beforeAll(async () => {
    validator = new PdfTextValidator(PDF_PATH);
    await validator.load();

    console.log(`\n📄 PDF loaded : ${PDF_PATH}`);
    console.log(`   Characters  : ${validator.getText().length}`);
    console.log(`   Pages       : ${validator.getPageCount()}\n`);
  });

  // ── Test 1: Exact text present (case-sensitive) ─────────────────────────
  test('should contain eligibility text (exact, case-sensitive)', () => {
    const isPresent = validator.containsExact(TARGET_TEXT);

    console.log(`🔍 Searching for : "${TARGET_TEXT}"`);
    console.log(`   Found         : ${isPresent}`);
    if (isPresent) {
      console.log(`   Snippet       : "${validator.snippet(TARGET_TEXT, 60)}"`);
    }

    expect(
      isPresent,
      `Expected to find "${TARGET_TEXT}" inside the PDF`
    ).toBe(true);
  });

  // ── Test 2: Case-insensitive check ──────────────────────────────────────
  test('should contain eligibility text (case-insensitive)', () => {
    const isPresent = validator.containsIgnoreCase(TARGET_TEXT);

    console.log(`🔍 Case-insensitive search for : "${TARGET_TEXT}"`);
    console.log(`   Found                       : ${isPresent}`);

    expect(
      isPresent,
      `Expected to find "${TARGET_TEXT}" (case-insensitive) inside the PDF`
    ).toBe(true);
  });

  // ── Test 3: Regex pattern check ──────────────────────────────────────────
  test('should match eligibility pattern (regex)', () => {
    const isPresent = validator.containsPattern(/ELIGIBILITY\s+FOR\s+THE\s+EXAMINATION/i);

    console.log(`🔍 Regex pattern match for ELIGIBILITY…EXAMINATION`);
    console.log(`   Found : ${isPresent}`);

    expect(isPresent, 'Expected regex pattern to match inside the PDF').toBe(true);
  });

});
