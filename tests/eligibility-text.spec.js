const { test, expect } = require('@playwright/test');
const pdfParseModule = require('pdf-parse');
const pdfParse = pdfParseModule.default || pdfParseModule;
const { PDFParse } = require('pdf-parse');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

/**
 * Test: Validate that the eligibility text is present in the PDF file.
 *
 * Target text : "CANDIDATES TO ENSURE THEIR ELIGIBILITY FOR THE EXAMINATION:"
 * Target file : Notif-ESEP-25-Engl-18092024.pdf  (workspace root)
 */

const TARGET_TEXT = 'CANDIDATES TO ENSURE THEIR ELIGIBILITY FOR THE EXAMINATION:';
const PDF_PATH    = path.resolve(__dirname, '..', 'Notif-ESEP-25-Engl-18092024.pdf');
const PDF_URL     = pathToFileURL(PDF_PATH).href;  // file:// URL for local file

test.describe('PDF Text Validation – Eligibility', () => {

  let pdfText = '';

  // ── Parse the PDF once before all tests ────────────────────────────────
  test.beforeAll(async () => {
    const parser = new PDFParse({ url: PDF_URL });
    const result = await parser.getText();
    pdfText = result.text;
    console.log(`\n📄 PDF loaded : ${PDF_PATH}`);
    console.log(`   Characters  : ${pdfText.length}\n`);
  });

  // ── Test 1: Exact text present (case-sensitive) ─────────────────────────
  test('should contain eligibility text (exact, case-sensitive)', () => {
    const isPresent = pdfText.includes(TARGET_TEXT);

    console.log(`🔍 Searching for : "${TARGET_TEXT}"`);
    console.log(`   Found         : ${isPresent}`);

    expect(
      isPresent,
      `Expected to find "${TARGET_TEXT}" inside the PDF`
    ).toBe(true);
  });

  // ── Test 2: Case-insensitive check ──────────────────────────────────────
  test('should contain eligibility text (case-insensitive)', () => {
    const isPresent = pdfText.toLowerCase().includes(TARGET_TEXT.toLowerCase());

    console.log(`🔍 Case-insensitive search for : "${TARGET_TEXT}"`);
    console.log(`   Found                       : ${isPresent}`);

    expect(
      isPresent,
      `Expected to find "${TARGET_TEXT}" (case-insensitive) inside the PDF`
    ).toBe(true);
  });

});
