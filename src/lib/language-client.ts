import {
  LOCALE_EXPLICIT_KEY,
  LOCALE_IDB_NAME,
  LOCALE_IDB_STORE,
  LOCALE_STORAGE_KEY,
  type AppLocale,
  normalizeLocale,
} from "@/i18n/config";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(LOCALE_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(LOCALE_IDB_STORE)) {
        db.createObjectStore(LOCALE_IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function persistClientLocale(locale: AppLocale) {
  const value = normalizeLocale(locale);
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, value);
  } catch {
    /* ignore */
  }
  try {
    document.cookie = `tb_biz_lang=${value}; path=/; max-age=31536000; samesite=lax`;
  } catch {
    /* ignore */
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(LOCALE_IDB_STORE, "readwrite");
      tx.objectStore(LOCALE_IDB_STORE).put(value, "language");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    /* ignore */
  }
}

export function markLocaleExplicit() {
  try {
    localStorage.setItem(LOCALE_EXPLICIT_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function hasExplicitLocale() {
  try {
    return localStorage.getItem(LOCALE_EXPLICIT_KEY) === "1";
  } catch {
    return false;
  }
}

export async function saveLocale(locale: AppLocale) {
  await persistClientLocale(locale);
  markLocaleExplicit();
  const res = await fetch("/api/auth/language", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ language: locale }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(
      typeof data.error === "string" ? data.error : "Could not save language",
    );
  }
}
