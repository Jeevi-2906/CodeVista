// Comprehensive HTTP tests against local /api/review endpoint
async function runHttpTests() {
  const baseUrl = "http://localhost:3000";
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

  console.log("=== RUNNING API ENDPOINT COMPREHENSIVE TESTS ===");

  // Test 1: Landing page
  const homeRes = await fetch(`${baseUrl}/`);
  assert(homeRes.status === 200, "Landing page (/) returns HTTP 200");

  // Test 2: Reviewer workspace
  const revRes = await fetch(`${baseUrl}/reviewer`);
  assert(revRes.status === 200, "Reviewer workspace (/reviewer) returns HTTP 200");

  // Test 3: Empty code -> HTTP 400
  const emptyRes = await fetch(`${baseUrl}/api/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: "", language: "python" }),
  });
  const emptyData = await emptyRes.json();
  assert(emptyRes.status === 400 && emptyData.error.includes("empty"), "Rejects empty code with HTTP 400");

  // Test 4: Whitespace code -> HTTP 400
  const wsRes = await fetch(`${baseUrl}/api/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: "   \n\t  ", language: "javascript" }),
  });
  const wsData = await wsRes.json();
  assert(wsRes.status === 400 && wsData.error.includes("whitespace"), "Rejects whitespace-only with HTTP 400");

  // Test 5: Unsupported language -> HTTP 400
  const langRes = await fetch(`${baseUrl}/api/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: "print('hello')", language: "pascal" }),
  });
  const langData = await langRes.json();
  assert(langRes.status === 400 && langData.error.includes("Unsupported"), "Rejects unsupported language with HTTP 400");

  // Test 6: Code exceeding limit -> HTTP 400
  const hugeRes = await fetch(`${baseUrl}/api/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: "x".repeat(15001), language: "python" }),
  });
  const hugeData = await hugeRes.json();
  assert(hugeRes.status === 400 && hugeData.error.includes("exceeds maximum"), "Rejects > 15,000 chars with HTTP 400");

  // Test 7: Valid input with unconfigured API key -> HTTP 500
  const validRes = await fetch(`${baseUrl}/api/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: "def add(a, b): return a + b", language: "python" }),
  });
  const validData = await validRes.json();
  assert(validRes.status === 500 && validData.error.includes("GEMINI_API_KEY"), "Returns HTTP 500 with clear API key instructions when key is missing");

  console.log(`\nEndpoint tests completed: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exit(1);
}

runHttpTests();
