export interface SampleCode {
  language: string;
  name: string;
  description: string;
  code: string;
}

export const SUPPORTED_LANGUAGES = [
  { id: "python", name: "Python", monacoLang: "python", extension: ".py" },
  { id: "javascript", name: "JavaScript", monacoLang: "javascript", extension: ".js" },
  { id: "typescript", name: "TypeScript", monacoLang: "typescript", extension: ".ts" },
  { id: "java", name: "Java", monacoLang: "java", extension: ".java" },
  { id: "c", name: "C", monacoLang: "c", extension: ".c" },
  { id: "cpp", name: "C++", monacoLang: "cpp", extension: ".cpp" },
  { id: "sql", name: "SQL", monacoLang: "sql", extension: ".sql" },
  { id: "html", name: "HTML", monacoLang: "html", extension: ".html" },
  { id: "css", name: "CSS", monacoLang: "css", extension: ".css" },
] as const;

export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number]["id"];

export const SAMPLE_CODES: Record<SupportedLanguage, SampleCode> = {
  python: {
    language: "python",
    name: "Python (Bug & Performance)",
    description: "Contains mutable default argument bug and inefficient list search",
    code: `def process_user_data(user_id, data=[], cache={}):
    # Bug 1: Mutable default argument data=[] and cache={}
    if user_id in cache:
        return cache[user_id]

    # Inefficient search: O(n) lookups inside loop
    active_users = [101, 102, 105, 203, 305, 401]
    results = []
    
    for item in data:
        if item.get("id") in active_users: # O(n) check
            results.append(item)
            
    # Unhandled potential KeyError or TypeError
    score = sum([x["score"] for x in results]) / len(results)
    
    cache[user_id] = score
    return score
`,
  },
  javascript: {
    language: "javascript",
    name: "JavaScript (Async & Scope Bug)",
    description: "Contains async race conditions, loose equality, and missing try-catch",
    code: `// Process user cart and apply promo discount
async function checkout(cart, couponCode) {
  let total = 0;

  // Bug 1: Using forEach with async callback causes unhandled promises
  cart.forEach(async (item) => {
    const price = await fetchItemPrice(item.id);
    total += price * item.qty;
  });

  // Bug 2: Loose equality bug and unvalidated promo string
  if (couponCode == "SAVE50") {
    total = total - (total * 0.50);
  } else if (couponCode == false) {
    console.log("No coupon applied");
  }

  // Security issue: eval used for dynamic fee computation
  const finalWithTax = eval("total * 1.08");

  return { total: finalWithTax };
}
`,
  },
  typescript: {
    language: "typescript",
    name: "TypeScript (Type Safety & Null Pointer)",
    description: "Shows 'any' abuse, non-null assertions, and unsafe object property access",
    code: `interface UserProfile {
  id: string;
  name?: string;
  contact?: {
    email: string;
    phone?: string;
  };
}

// Issue: Abusing 'any', risky non-null assertion, missing error boundaries
export function formatUserSummary(rawPayload: any): string {
  const user = rawPayload as UserProfile;

  // Bug: Runtime crash if contact is undefined
  const emailDomain = user.contact!.email.split("@")[1].toLowerCase();

  // Inefficient string concatenation in loop
  let auditLog = "";
  for (let i = 0; i < 1000; i++) {
    auditLog += \`Check \${i} - \${user.name}\\n\`;
  }

  return \`User: \${user.name ?? "Anonymous"} (Domain: \${emailDomain})\`;
}
`,
  },
  java: {
    language: "java",
    name: "Java (Resource Leak & Null Safety)",
    description: "Unclosed FileReader stream, potential NullPointerException, and inefficient String concatenation",
    code: `import java.io.*;

public class ReportGenerator {
    // Bug 1: Resource leak (FileReader and BufferedReader never closed)
    // Bug 2: Potential NullPointerException if path is invalid
    public String generateSummary(String filePath) throws Exception {
        BufferedReader reader = new BufferedReader(new FileReader(filePath));
        String result = "";
        String line;
        
        // Inefficient string concatenation in loop instead of StringBuilder
        while ((line = reader.readLine()) != null) {
            result += line.toUpperCase() + "\\n";
        }
        
        return result;
    }
}
`,
  },
  c: {
    language: "c",
    name: "C (Buffer Overflow & Memory Leak)",
    description: "Unsafe strcpy buffer overflow, missing free, and dangling pointer",
    code: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

char* create_greeting(const char* name) {
    // Bug 1: Fixed buffer can overflow with long inputs (CVE risk)
    char buffer[32];
    strcpy(buffer, "Hello, ");
    strcat(buffer, name);

    // Bug 2: Returning pointer to local stack variable or improper malloc
    char* output = (char*)malloc(64);
    strcpy(output, buffer);
    return output;
    // Caller may forget to free(output) -> memory leak
}

int main() {
    char* msg = create_greeting("Alice");
    printf("%s\\n", msg);
    return 0;
}
`,
  },
  cpp: {
    language: "cpp",
    name: "C++ (Modern C++ & Memory Safety)",
    description: "Raw pointers instead of smart pointers, vector reallocation in loop",
    code: `#include <iostream>
#include <vector>
#include <string>

class DataProcessor {
public:
    // Bug: Raw pointer ownership without destructor (memory leak)
    int* rawBuffer;
    
    DataProcessor(int size) {
        rawBuffer = new int[size];
    }
    
    // Inefficient: Vector copying and missing reserve()
    std::vector<std::string> filterTokens(std::vector<std::string> tokens) {
        std::vector<std::string> filtered;
        for (auto t : tokens) { // unnecessary copy
            if (t.length() > 3) {
                filtered.push_back(t);
            }
        }
        return filtered;
    }
};
`,
  },
  sql: {
    language: "sql",
    name: "SQL (SQL Injection & Missing Index)",
    description: "Dangerous SQL injection vulnerability and non-SARGable WHERE clause",
    code: `-- Dangerous: Dynamic string interpolation leads to critical SQL Injection
SELECT id, username, email, hashed_password, role 
FROM users 
WHERE username = '' + @userInput + '' 
  AND password = '' + @userPassword + '';

-- Inefficient query: Non-SARGable function on indexed column prevents index usage
SELECT order_id, order_date, total_amount
FROM orders
WHERE YEAR(order_date) = 2024
  AND total_amount > (SELECT AVG(total_amount) FROM orders);
`,
  },
  html: {
    language: "html",
    name: "HTML (Accessibility & Security)",
    description: "Missing alt tags, insecure script inclusion, and accessibility issues",
    code: `<!DOCTYPE html>
<html>
<head>
  <title>User Dashboard</title>
  <!-- Security flaw: Insecure HTTP script loading -->
  <script src="http://cdn.example.com/untrusted-tracker.js"></script>
</head>
<body>
  <!-- Accessibility flaw: Missing landmark elements -->
  <div onclick="navigate()">Click Here</div>

  <!-- Missing alt attribute and unlabeled form fields -->
  <img src="profile.png">
  
  <form action="/login" method="GET">
    <!-- Sending credentials in GET query string! -->
    <input type="text" name="user">
    <input type="password" name="pass">
    <button>Submit</button>
  </form>
</body>
</html>
`,
  },
  css: {
    language: "css",
    name: "CSS (Performance & Layout Anti-patterns)",
    description: "Excessive !important usage, layout thrashing, and lack of responsive units",
    code: `/* Anti-pattern: Overuse of !important and deep specificity */
body > div#container .main-content ul.item-list > li.active span.title {
  color: #ff0000 !important;
  font-size: 14px;
  width: 980px; /* Fixed width breaks on mobile devices */
}

/* Performance issue: Universal selector inside animation causing heavy layout recalculations */
* {
  transition: all 0.5s ease-in-out;
}

.modal-popup {
  position: absolute;
  top: 50%;
  left: 50%;
  /* Layout thrashing via left/top instead of transform translate */
}
`,
  },
};
