export interface ReviewHistoryItem {
  id: string;
  language: string;
  code: string;
  review: string;
  timestamp: number;
  title?: string;
  score?: number;
  issueCount?: number;
}

export interface ReviewMetrics {
  score: number | null;
  issueCount: number | null;
}

const HISTORY_STORAGE_KEY = "codevista_review_history_v1";
const MAX_HISTORY_ITEMS = 25;

/**
 * Extracts Quality Score (0-100) and Issues Found count from streamed or completed markdown.
 */
export function extractReviewMetrics(reviewText: string): ReviewMetrics {
  if (!reviewText) return { score: null, issueCount: null };

  let score: number | null = null;
  let issueCount: number | null = null;

  const scoreMatch =
    reviewText.match(/Quality Score:\s*\*{0,2}(\d{1,3})\s*\/\s*100/i) ||
    reviewText.match(/\bScore[:\s]+\*{0,2}(\d{1,3})\b/i);
  if (scoreMatch && scoreMatch[1]) {
    const parsed = parseInt(scoreMatch[1], 10);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 100) {
      score = parsed;
    }
  }

  const issuesMatch =
    reviewText.match(/Issues Found:\s*\*{0,2}(\d{1,3})/i) ||
    reviewText.match(/\b(\d{1,2})\s+issues?\s+(?:found|identified|detected)/i);
  if (issuesMatch && issuesMatch[1]) {
    const parsed = parseInt(issuesMatch[1], 10);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      issueCount = parsed;
    }
  }

  return { score, issueCount };
}

/**
 * Derives a clean, readable title from the submitted source code.
 */
export function generateSnippetTitle(code: string, language: string): string {
  const fnMatch =
    code.match(/(?:def|function|async function)\s+([a-zA-Z_][a-zA-Z0-9_]*)/) ||
    code.match(/(?:public|private|protected)?\s*(?:class|interface)\s+([a-zA-Z_][a-zA-Z0-9_]*)/);

  if (fnMatch && fnMatch[1]) {
    const readable = fnMatch[1]
      .replace(/_/g, " ")
      .replace(/([a-z])([A-Z])/g, "$1 $2");
    return readable.charAt(0).toUpperCase() + readable.slice(1);
  }

  return `${language.toUpperCase()} review snippet`;
}

/**
 * Returns a single-line compact preview of the source code.
 */
export function getCodePreviewLine(code: string): string {
  const firstMeaningful = code
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.length > 0 && !line.startsWith("//") && !line.startsWith("#") && !line.startsWith("--"));

  return firstMeaningful || code.trim().split("\n")[0] || "";
}

function normalizeHistoryItem(item: ReviewHistoryItem): ReviewHistoryItem {
  const metrics = extractReviewMetrics(item.review);
  return {
    ...item,
    title: item.title || generateSnippetTitle(item.code, item.language),
    score: typeof item.score === "number" ? item.score : metrics.score ?? undefined,
    issueCount: typeof item.issueCount === "number" ? item.issueCount : metrics.issueCount ?? undefined,
  };
}

export function getHistory(): ReviewHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map(normalizeHistoryItem);
    }
    return [];
  } catch (err) {
    console.error("Failed to read review history from localStorage:", err);
    return [];
  }
}

export function getHistoryItemById(id: string): ReviewHistoryItem | null {
  const history = getHistory();
  return history.find((item) => item.id === id) || null;
}

export function saveHistoryItem(item: {
  language: string;
  code: string;
  review: string;
}): ReviewHistoryItem | null {
  if (typeof window === "undefined") return null;
  try {
    const history = getHistory();
    const metrics = extractReviewMetrics(item.review);
    const newItem: ReviewHistoryItem = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `rev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      language: item.language,
      code: item.code,
      review: item.review,
      timestamp: Date.now(),
      title: generateSnippetTitle(item.code, item.language),
      score: metrics.score ?? undefined,
      issueCount: metrics.issueCount ?? undefined,
    };

    const updated = [newItem, ...history.filter((h) => h.id !== newItem.id)].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    return newItem;
  } catch (err) {
    console.error("Failed to save review item to localStorage:", err);
    return null;
  }
}

export function deleteHistoryItem(id: string): ReviewHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const history = getHistory();
    const updated = history.filter((item) => item.id !== id);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error("Failed to delete history item:", err);
    return [];
  }
}

export function clearAllHistory(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch (err) {
    console.error("Failed to clear history:", err);
  }
}
