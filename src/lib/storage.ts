import type {
  AppSettings,
  CollectionItem,
  HistoryEntry,
  RequestDraft,
  SafePersistedRequest,
  SavedRequestItem,
} from "@/types/api";
import {
  sanitizeHeadersForStorage,
  sanitizeParamsForStorage,
  sanitizeUrlForHistory,
} from "@/lib/validation";

const STORAGE_KEYS = {
  HISTORY: "api-studio-3d:history:v1",
  SAVED: "api-studio-3d:saved:v1",
  COLLECTIONS: "api-studio-3d:collections:v1",
  SETTINGS: "api-studio-3d:settings:v1",
} as const;

export function toSafePersistedRequest(draft: RequestDraft): SafePersistedRequest {
  return {
    id: draft.id,
    name: draft.name,
    method: draft.method,
    url: sanitizeUrlForHistory(draft.url),
    params: sanitizeParamsForStorage(draft.params),
    headers: sanitizeHeadersForStorage(draft.headers),
    bodyMode: draft.bodyMode,
    jsonBody: draft.jsonBody,
    rawBody: draft.rawBody,
    formUrlEncoded: draft.formUrlEncoded,
    multipartRows: draft.multipartRows.map(
      ({ fileContent: _omit, ...rest }) => {
        void _omit;
        return rest;
      }
    ),
    authType: draft.auth.type,
    apiKeyName: draft.auth.apiKeyName,
    apiKeyLocation: draft.auth.apiKeyLocation,
  };
}

export function fromSafePersistedRequest(safe: SafePersistedRequest): RequestDraft {
  return {
    id: safe.id,
    name: safe.name,
    method: safe.method,
    url: safe.url,
    params: safe.params,
    headers: safe.headers,
    bodyMode: safe.bodyMode,
    jsonBody: safe.jsonBody,
    rawBody: safe.rawBody,
    formUrlEncoded: safe.formUrlEncoded,
    multipartRows: safe.multipartRows.map((row) => ({ ...row })),
    auth: {
      type: safe.authType ?? "none",
      bearerToken: "",
      basicUsername: "",
      basicPassword: "",
      apiKeyName: safe.apiKeyName ?? "X-API-Key",
      apiKeyValue: "",
      apiKeyLocation: safe.apiKeyLocation ?? "header",
    },
  };
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadHistory(): HistoryEntry[] {
  const data = safeReadJson<HistoryEntry[]>(STORAGE_KEYS.HISTORY, []);
  return Array.isArray(data) ? data : [];
}

export function saveHistory(entries: HistoryEntry[]): void {
  safeWriteJson(STORAGE_KEYS.HISTORY, entries.slice(0, 100));
}

export function loadSavedRequests(): SavedRequestItem[] {
  const data = safeReadJson<SavedRequestItem[]>(STORAGE_KEYS.SAVED, []);
  return Array.isArray(data) ? data : [];
}

export function saveSavedRequests(items: SavedRequestItem[]): void {
  safeWriteJson(STORAGE_KEYS.SAVED, items);
}

export function loadCollections(): CollectionItem[] {
  const data = safeReadJson<CollectionItem[]>(STORAGE_KEYS.COLLECTIONS, []);
  return Array.isArray(data) ? data : [];
}

export function saveCollections(items: CollectionItem[]): void {
  safeWriteJson(STORAGE_KEYS.COLLECTIONS, items);
}

export const DEFAULT_SETTINGS: AppSettings = {
  timeoutMs: 15000,
  show3DHero: true,
  showAmbient3D: true,
  lowPowerMode: false,
  maskSecretsInCurl: true,
  warnOnExternalCredentials: true,
};

export function loadSettings(): AppSettings {
  const saved = safeReadJson<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS, {});
  return { ...DEFAULT_SETTINGS, ...saved };
}

export function saveSettings(settings: AppSettings): void {
  safeWriteJson(STORAGE_KEYS.SETTINGS, settings);
}

export function clearAllPersistedData(): void {
  if (typeof window === "undefined") return;
  try {
    Object.values(STORAGE_KEYS).forEach((key) =>
      window.localStorage.removeItem(key)
    );
  } catch {
    // Ignore
  }
}
