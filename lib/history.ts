export interface ReviewHistoryItem {
  id: string;
  language: string;
  code: string;
  review: string;
  timestamp: number;
}

const HISTORY_STORAGE_KEY = "codevista_review_history_v1";
const MAX_HISTORY_ITEMS = 25;

export function getHistory(): ReviewHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    return [];
  } catch (err) {
    console.error("Failed to read review history from localStorage:", err);
    return [];
  }
}

export function saveHistoryItem(item: {
  language: string;
  code: string;
  review: string;
}): ReviewHistoryItem | null {
  if (typeof window === "undefined") return null;
  try {
    const history = getHistory();
    const newItem: ReviewHistoryItem = {
      id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `rev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      language: item.language,
      code: item.code,
      review: item.review,
      timestamp: Date.now(),
    };

    // Prepend new item and keep up to MAX_HISTORY_ITEMS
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
