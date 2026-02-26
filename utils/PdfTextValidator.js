/**
 * PdfTextValidator
 * ──────────────────────────────────────────────────────────────────────────
 * Utility class that loads a local PDF and exposes convenient text-search
 * helpers for use in Playwright (or any node) tests.
 *
 * Usage:
 *   const validator = new PdfTextValidator(PDF_PATH);
 *   await validator.load();
 *   validator.containsExact('Some Text');          // → boolean
 *   validator.containsIgnoreCase('some text');     // → boolean
 *   validator.containsPattern(/some\s+text/i);    // → boolean
 *   validator.allPresent(['Text A', 'Text B']);    // → boolean
 *   validator.occurrences('text');                 // → number
 *   validator.extract(/Pattern:\s*(.+)/);          // → string[]  (capture groups)
 *   validator.getText();                            // → full raw string
 *   validator.getMetadata();                        // → pdf metadata object
 */

'use strict';

const fs           = require('fs');
const path         = require('path');
const pdfParseModule = require('pdf-parse');
const pdfParse       = pdfParseModule.default || pdfParseModule;

class PdfTextValidator {
  /**
   * @param {string} pdfPath – Absolute or relative path to the PDF file.
   */
  constructor(pdfPath) {
    if (!pdfPath) throw new Error('PdfTextValidator: pdfPath is required.');
    this._pdfPath = path.resolve(pdfPath);
    this._text    = '';
    this._meta    = {};
    this._loaded  = false;
  }

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  /**
   * Parse the PDF.  Must be called (and awaited) before any search helper.
   * Safe to call multiple times – re-parses only on first call.
   * @returns {Promise<PdfTextValidator>} – returns `this` for chaining.
   */
  async load() {
    if (this._loaded) return this;

    if (!fs.existsSync(this._pdfPath)) {
      throw new Error(`PdfTextValidator: file not found → ${this._pdfPath}`);
    }

    const buffer    = fs.readFileSync(this._pdfPath);
    const parsed    = await pdfParse(buffer);
    this._text      = parsed.text  || '';
    this._meta      = parsed.info  || {};
    this._numpages  = parsed.numpages || 0;
    this._loaded    = true;

    return this;
  }

  /** Force a fresh re-parse on the next load() call. */
  reset() {
    this._loaded = false;
    this._text   = '';
    this._meta   = {};
    return this;
  }

  // ── Accessors ─────────────────────────────────────────────────────────────

  /** @returns {string} Full extracted text of the PDF. */
  getText() {
    this._assertLoaded();
    return this._text;
  }

  /** @returns {object} PDF metadata (author, title, creation date, …). */
  getMetadata() {
    this._assertLoaded();
    return this._meta;
  }

  /** @returns {number} Total number of pages. */
  getPageCount() {
    this._assertLoaded();
    return this._numpages;
  }

  // ── Search helpers ────────────────────────────────────────────────────────

  /**
   * Exact (case-sensitive) substring check.
   * @param {string} text
   * @returns {boolean}
   */
  containsExact(text) {
    this._assertLoaded();
    return this._text.includes(text);
  }

  /**
   * Case-insensitive substring check.
   * @param {string} text
   * @returns {boolean}
   */
  containsIgnoreCase(text) {
    this._assertLoaded();
    return this._text.toLowerCase().includes(text.toLowerCase());
  }

  /**
   * Regex-based check.
   * @param {RegExp} pattern
   * @returns {boolean}
   */
  containsPattern(pattern) {
    this._assertLoaded();
    if (!(pattern instanceof RegExp)) {
      throw new TypeError('PdfTextValidator.containsPattern: argument must be a RegExp.');
    }
    return pattern.test(this._text);
  }

  /**
   * Returns true only when ALL strings in the array are present (case-sensitive).
   * @param {string[]} texts
   * @returns {boolean}
   */
  allPresent(texts) {
    this._assertLoaded();
    return texts.every(t => this._text.includes(t));
  }

  /**
   * Returns true when ANY string in the array is present (case-sensitive).
   * @param {string[]} texts
   * @returns {boolean}
   */
  anyPresent(texts) {
    this._assertLoaded();
    return texts.some(t => this._text.includes(t));
  }

  /**
   * Count how many times a substring appears (non-overlapping, case-sensitive).
   * @param {string} text
   * @returns {number}
   */
  occurrences(text) {
    this._assertLoaded();
    if (!text) return 0;
    return (this._text.split(text).length - 1);
  }

  /**
   * Extract all regex capture groups (group 1) from the PDF text.
   * Useful for pulling specific values, e.g. dates or IDs.
   *
   * @param {RegExp} pattern – must have at least one capture group.
   * @returns {string[]}     – flat array of first-group captures.
   *
   * @example
   *   validator.extract(/Candidate:\s*([A-Z ]+)/g)
   *   // → ['JOHN DOE', 'JANE SMITH']
   */
  extract(pattern) {
    this._assertLoaded();
    if (!(pattern instanceof RegExp)) {
      throw new TypeError('PdfTextValidator.extract: argument must be a RegExp.');
    }
    const results = [];
    const flags   = pattern.flags.includes('g') ? pattern : new RegExp(pattern.source, pattern.flags + 'g');
    let match;
    while ((match = flags.exec(this._text)) !== null) {
      if (match[1] !== undefined) results.push(match[1]);
    }
    return results;
  }

  /**
   * Returns a trimmed snippet around the first occurrence of a search term.
   * @param {string} text       – term to find.
   * @param {number} [padding]  – characters of context on each side (default 80).
   * @returns {string|null}     – snippet string, or null if not found.
   */
  snippet(text, padding = 80) {
    this._assertLoaded();
    const idx = this._text.indexOf(text);
    if (idx === -1) return null;
    const start = Math.max(0, idx - padding);
    const end   = Math.min(this._text.length, idx + text.length + padding);
    return this._text.slice(start, end).replace(/\s+/g, ' ').trim();
  }

  // ── Internal ──────────────────────────────────────────────────────────────

  _assertLoaded() {
    if (!this._loaded) {
      throw new Error('PdfTextValidator: call and await load() before using this method.');
    }
  }
}

module.exports = PdfTextValidator;
