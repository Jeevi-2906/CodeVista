// Automated tests for CodeVista input validation and rules
import { validateReviewInput, MAX_CODE_LENGTH } from "../lib/validation.js";

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`✗ FAIL: ${message}`);
    failed++;
  }
}

console.log("=== RUNNING CODEVISTA VALIDATION TESTS ===");

// 1. Empty code test
const emptyRes = validateReviewInput("", "python");
assert(!emptyRes.isValid && emptyRes.error?.includes("cannot be empty"), "Rejects empty code input");

// 2. Whitespace-only code test
const wsRes = validateReviewInput("    \n\t   ", "javascript");
assert(!wsRes.isValid && wsRes.error?.includes("whitespace"), "Rejects whitespace-only code");

// 3. Exceeding max characters test
const hugeCode = "a".repeat(MAX_CODE_LENGTH + 1);
const limitRes = validateReviewInput(hugeCode, "python");
assert(!limitRes.isValid && limitRes.error?.includes("exceeds maximum allowed length"), "Rejects code > 15,000 characters");

// 4. Valid within character limit test
const validCode = "def add(a, b):\n    return a + b";
const validLimitRes = validateReviewInput(validCode, "python");
assert(validLimitRes.isValid, "Accepts code within 15,000 characters");

// 5. Unsupported language test
const badLangRes = validateReviewInput("console.log('hi')", "ruby");
assert(!badLangRes.isValid && badLangRes.error?.includes("Unsupported programming language"), "Rejects unsupported language (e.g. ruby)");

// 6. Supported languages test
const supported = ["python", "javascript", "typescript", "java", "c", "cpp", "sql", "html", "css"];
for (const lang of supported) {
  const res = validateReviewInput("/* test code */", lang);
  assert(res.isValid, `Validates supported language: ${lang}`);
}

console.log(`\nTests completed: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
