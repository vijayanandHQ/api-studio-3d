"use client";

import { create } from "zustand";
import type {
  ApiResponseData,
  AppSettings,
  AuthConfig,
  BodyMode,
  CollectionItem,
  HistoryEntry,
  HttpMethod,
  KeyValueRow,
  MultipartRow,
  RequestConfigTab,
  RequestDraft,
  ResponseHeader,
  ResponseTab,
  SavedRequestItem,
  SidebarTab,
  TelemetryPhase,
  ThemeMode,
  ToastMessage,
} from "@/types/api";
import {
  buildEffectiveHeaders,
  buildUrlWithParams,
  createId,
  extractParamsFromUrl,
} from "@/lib/http-utils";
import {
  DEFAULT_COLLECTIONS,
  DEFAULT_SAVED_REQUESTS,
  INITIAL_REQUEST_DRAFT,
  WORKSPACES,
} from "@/lib/default-data";
import {
  clearAllPersistedData,
  DEFAULT_SETTINGS,
  fromSafePersistedRequest,
  loadCollections,
  loadHistory,
  loadSavedRequests,
  loadSettings,
  saveCollections,
  saveHistory,
  saveSavedRequests,
  saveSettings,
  toSafePersistedRequest,
} from "@/lib/storage";
import {
  hasActiveCredentials,
  isExternalDomainUrl,
  sanitizeUrlForHistory,
  validateJsonString,
  validateRequestUrl,
} from "@/lib/validation";

interface PendingExternalWarning {
  targetHost: string;
  draftSnapshot: RequestDraft;
}

interface ApiStudioState {
  hydrated: boolean;
  theme: ThemeMode;
  activeWorkspaceId: string;
  sidebarTab: SidebarTab;
  requestConfigTab: RequestConfigTab;
  responseTab: ResponseTab;
  mobileSidebarOpen: boolean;
  docsModalOpen: boolean;
  shortcutsModalOpen: boolean;
  heroExpanded: boolean;

  draft: RequestDraft;
  response: ApiResponseData | null;
  isSending: boolean;
  telemetryPhase: TelemetryPhase;
  urlValidationError: string | null;
  pendingExternalWarning: PendingExternalWarning | null;

  history: HistoryEntry[];
  savedRequests: SavedRequestItem[];
  collections: CollectionItem[];
  settings: AppSettings;
  toasts: ToastMessage[];

  // Lifecycle
  hydrateFromStorage: () => void;

  // UI state
  setTheme: (theme: ThemeMode) => void;
  cycleTheme: () => void;
  setActiveWorkspaceId: (id: string) => void;
  setSidebarTab: (tab: SidebarTab) => void;
  setRequestConfigTab: (tab: RequestConfigTab) => void;
  setResponseTab: (tab: ResponseTab) => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setDocsModalOpen: (open: boolean) => void;
  setShortcutsModalOpen: (open: boolean) => void;
  setHeroExpanded: (expanded: boolean) => void;

  // Request editing
  setMethod: (method: HttpMethod) => void;
  setUrl: (url: string) => void;
  setRequestName: (name: string) => void;
  setParams: (params: KeyValueRow[]) => void;
  setHeaders: (headers: KeyValueRow[]) => void;
  setBodyMode: (mode: BodyMode) => void;
  setJsonBody: (jsonBody: string) => void;
  setRawBody: (rawBody: string) => void;
  setFormUrlEncoded: (rows: KeyValueRow[]) => void;
  setMultipartRows: (rows: MultipartRow[]) => void;
  setAuth: (auth: Partial<AuthConfig>) => void;
  clearRequest: () => void;
  formatJsonBody: () => void;

  // Execution
  sendRequest: (options?: { bypassExternalWarning?: boolean }) => Promise<void>;
  confirmExternalSend: () => Promise<void>;
  cancelExternalSend: () => void;
  cancelRequest: () => void;

  // History & collections
  loadHistoryItem: (entry: HistoryEntry, autoRun?: boolean) => Promise<void>;
  deleteHistoryItem: (id: string) => void;
  clearHistory: () => void;
  saveCurrentRequest: (collectionId?: string | null) => void;
  loadSavedRequest: (item: SavedRequestItem) => void;
  deleteSavedRequest: (id: string) => void;
  createCollection: (name: string, description: string) => void;

  // Settings & toasts
  updateSettings: (partial: Partial<AppSettings>) => void;
  resetAllLocalData: () => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

let activeAbortController: AbortController | null = null;
let activeAbortReason: "user" | "timeout" | null = null;

export const useApiStore = create<ApiStudioState>((set, get) => ({
  hydrated: false,
  theme: "cosmic",
  activeWorkspaceId: WORKSPACES[0].id,
  sidebarTab: "collections",
  requestConfigTab: "params",
  responseTab: "pretty",
  mobileSidebarOpen: false,
  docsModalOpen: false,
  shortcutsModalOpen: false,
  heroExpanded: true,

  draft: INITIAL_REQUEST_DRAFT,
  response: null,
  isSending: false,
  telemetryPhase: "idle",
  urlValidationError: null,
  pendingExternalWarning: null,

  history: [],
  savedRequests: DEFAULT_SAVED_REQUESTS,
  collections: DEFAULT_COLLECTIONS,
  settings: DEFAULT_SETTINGS,
  toasts: [],

  hydrateFromStorage: () => {
    if (get().hydrated) return;
    const history = loadHistory();
    const storedCollections = loadCollections();
    const storedSaved = loadSavedRequests();
    const settings = loadSettings();

    const mergedCollections = [
      ...DEFAULT_COLLECTIONS,
      ...storedCollections.filter(
        (c) => !DEFAULT_COLLECTIONS.some((def) => def.id === c.id)
      ),
    ];

    const mergedSaved =
      storedSaved.length > 0
        ? [
            ...DEFAULT_SAVED_REQUESTS.filter(
              (def) => !storedSaved.some((s) => s.id === def.id)
            ),
            ...storedSaved,
          ]
        : DEFAULT_SAVED_REQUESTS;

    set({
      hydrated: true,
      history,
      collections: mergedCollections,
      savedRequests: mergedSaved,
      settings,
    });
  },

  setTheme: (theme) => set({ theme }),
  cycleTheme: () => {
    const order: ThemeMode[] = ["cosmic", "midnight", "arctic"];
    const next = order[(order.indexOf(get().theme) + 1) % order.length];
    set({ theme: next });
  },
  setActiveWorkspaceId: (id) => set({ activeWorkspaceId: id }),
  setSidebarTab: (tab) => set({ sidebarTab: tab }),
  setRequestConfigTab: (tab) => set({ requestConfigTab: tab }),
  setResponseTab: (tab) => set({ responseTab: tab }),
  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),
  setDocsModalOpen: (open) => set({ docsModalOpen: open }),
  setShortcutsModalOpen: (open) => set({ shortcutsModalOpen: open }),
  setHeroExpanded: (expanded) => set({ heroExpanded: expanded }),

  setMethod: (method) =>
    set((state) => ({
      draft: { ...state.draft, method },
    })),

  setUrl: (url) =>
    set((state) => {
      const extracted = extractParamsFromUrl(url);
      const disabledRows = state.draft.params.filter((p) => !p.enabled);
      const nextParams =
        extracted.length > 0 || url.includes("?")
          ? [...extracted, ...disabledRows]
          : state.draft.params.filter((p) => !p.enabled);

      return {
        urlValidationError: null,
        draft: {
          ...state.draft,
          url,
          params: url.includes("?") ? nextParams : state.draft.params,
        },
      };
    }),

  setRequestName: (name) =>
    set((state) => ({
      draft: { ...state.draft, name },
    })),

  setParams: (params) =>
    set((state) => {
      const rebuiltUrl = buildUrlWithParams(state.draft.url, params);
      return {
        urlValidationError: null,
        draft: {
          ...state.draft,
          params,
          url: rebuiltUrl || state.draft.url,
        },
      };
    }),

  setHeaders: (headers) =>
    set((state) => ({
      draft: { ...state.draft, headers },
    })),

  setBodyMode: (bodyMode) =>
    set((state) => ({
      draft: { ...state.draft, bodyMode },
    })),

  setJsonBody: (jsonBody) =>
    set((state) => ({
      draft: { ...state.draft, jsonBody },
    })),

  setRawBody: (rawBody) =>
    set((state) => ({
      draft: { ...state.draft, rawBody },
    })),

  setFormUrlEncoded: (formUrlEncoded) =>
    set((state) => ({
      draft: { ...state.draft, formUrlEncoded },
    })),

  setMultipartRows: (multipartRows) =>
    set((state) => ({
      draft: { ...state.draft, multipartRows },
    })),

  setAuth: (partial) =>
    set((state) => ({
      draft: {
        ...state.draft,
        auth: { ...state.draft.auth, ...partial },
      },
    })),

  clearRequest: () => {
    set({
      draft: {
        id: createId(),
        name: "Untitled Request",
        method: "GET",
        url: "",
        params: [],
        headers: [],
        bodyMode: "none",
        jsonBody: "{\n  \n}",
        rawBody: "",
        formUrlEncoded: [],
        multipartRows: [],
        auth: {
          type: "none",
          bearerToken: "",
          basicUsername: "",
          basicPassword: "",
          apiKeyName: "X-API-Key",
          apiKeyValue: "",
          apiKeyLocation: "header",
        },
      },
      response: null,
      urlValidationError: null,
      telemetryPhase: "idle",
    });
    get().pushToast({
      title: "Request cleared",
      variant: "info",
    });
  },

  formatJsonBody: () => {
    const { draft, pushToast } = get();
    const res = validateJsonString(draft.jsonBody);
    if (!res.valid) {
      pushToast({
        title: "Invalid JSON",
        description: res.error ?? "Fix JSON syntax before formatting.",
        variant: "error",
      });
      return;
    }
    set((state) => ({
      draft: { ...state.draft, jsonBody: res.formatted ?? "" },
    }));
    pushToast({ title: "JSON formatted", variant: "success" });
  },

  sendRequest: async (options) => {
    const state = get();
    if (state.isSending) return;

    const { draft, settings, pushToast } = state;
    const finalUrl = buildUrlWithParams(draft.url, draft.params, draft.auth);
    const urlCheck = validateRequestUrl(finalUrl);

    if (!urlCheck.valid) {
      set({
        urlValidationError: urlCheck.error,
        telemetryPhase: "error",
      });
      pushToast({
        title: "Invalid URL",
        description: urlCheck.error ?? "Check the request URL.",
        variant: "error",
      });
      return;
    }

    if (
      draft.method !== "GET" &&
      draft.method !== "HEAD" &&
      draft.bodyMode === "json" &&
      draft.jsonBody.trim().length > 0
    ) {
      const jsonCheck = validateJsonString(draft.jsonBody);
      if (!jsonCheck.valid) {
        set({ telemetryPhase: "error", requestConfigTab: "body" });
        pushToast({
          title: "Malformed JSON body",
          description: jsonCheck.error ?? "Fix JSON syntax before sending.",
          variant: "error",
        });
        return;
      }
    }

    const external = isExternalDomainUrl(finalUrl);
    const sendsCreds = hasActiveCredentials(draft.auth, draft.headers);

    if (
      !options?.bypassExternalWarning &&
      settings.warnOnExternalCredentials &&
      external &&
      sendsCreds
    ) {
      let host = finalUrl;
      try {
        host = new URL(finalUrl).host;
      } catch {
        // fallback
      }
      set({
        pendingExternalWarning: {
          targetHost: host,
          draftSnapshot: draft,
        },
      });
      return;
    }

    // Prepare request body & headers
    const headersMap = buildEffectiveHeaders(draft);
    let requestBody: BodyInit | undefined;

    if (draft.method !== "GET" && draft.method !== "HEAD") {
      if (draft.bodyMode === "json" && draft.jsonBody.trim()) {
        requestBody = draft.jsonBody;
      } else if (draft.bodyMode === "raw") {
        requestBody = draft.rawBody;
      } else if (draft.bodyMode === "form-urlencoded") {
        const encoded = new URLSearchParams();
        draft.formUrlEncoded
          .filter((r) => r.enabled && r.key.trim())
          .forEach((r) => encoded.append(r.key.trim(), r.value));
        requestBody = encoded.toString();
      } else if (draft.bodyMode === "multipart") {
        const formData = new FormData();
        draft.multipartRows
          .filter((r) => r.enabled && r.key.trim())
          .forEach((r) => {
            if (r.fieldType === "file") {
              const blob = new Blob([r.fileContent ?? ""], {
                type: "text/plain",
              });
              formData.append(r.key.trim(), blob, r.fileName || "upload.txt");
            } else {
              formData.append(r.key.trim(), r.value);
            }
          });
        // Let the browser set multipart boundary automatically
        Object.keys(headersMap).forEach((k) => {
          if (k.toLowerCase() === "content-type") {
            delete headersMap[k];
          }
        });
        requestBody = formData;
      }
    }

    activeAbortController = new AbortController();
    activeAbortReason = null;
    const timeoutId = setTimeout(() => {
      if (activeAbortController) {
        activeAbortReason = "timeout";
        activeAbortController.abort();
      }
    }, settings.timeoutMs);

    set({
      isSending: true,
      urlValidationError: null,
      telemetryPhase: "sending",
      pendingExternalWarning: null,
    });

    const startTime = performance.now();

    try {
      const fetchRes = await fetch(finalUrl, {
        method: draft.method,
        headers: headersMap,
        body: requestBody,
        signal: activeAbortController.signal,
      });

      clearTimeout(timeoutId);
      const durationMs = Math.max(1, Math.round(performance.now() - startTime));
      const bodyText = draft.method === "HEAD" ? "" : await fetchRes.text();
      const sizeBytes = new TextEncoder().encode(bodyText).length;

      const responseHeaders: ResponseHeader[] = [];
      fetchRes.headers.forEach((value, key) => {
        responseHeaders.push({ key, value });
      });

      const contentType = fetchRes.headers.get("content-type") ?? "";
      let isJson = false;
      let parsedJson: unknown | null = null;
      let jsonError: string | null = null;

      if (bodyText.trim().length > 0) {
        const looksJson =
          contentType.toLowerCase().includes("json") ||
          bodyText.trim().startsWith("{") ||
          bodyText.trim().startsWith("[");
        if (looksJson) {
          try {
            parsedJson = JSON.parse(bodyText);
            isJson = true;
          } catch (err) {
            jsonError =
              err instanceof Error ? err.message : "Invalid JSON response";
          }
        }
      }

      const responsePayload: ApiResponseData = {
        status: fetchRes.status,
        statusText: fetchRes.statusText || (fetchRes.ok ? "OK" : "Error"),
        ok: fetchRes.ok,
        durationMs,
        sizeBytes,
        headers: responseHeaders,
        bodyText,
        contentType,
        isJson,
        parsedJson,
        jsonError,
        errorMessage: null,
        errorKind: "none",
        timestamp: new Date().toISOString(),
      };

      const historyEntry: HistoryEntry = {
        id: createId(),
        method: draft.method,
        url: sanitizeUrlForHistory(finalUrl),
        timestamp: responsePayload.timestamp,
        status: fetchRes.status,
        statusText: responsePayload.statusText,
        durationMs,
        sizeBytes,
        errorKind: "none",
        snapshot: toSafePersistedRequest(draft),
      };

      const updatedHistory = [historyEntry, ...get().history].slice(0, 100);
      saveHistory(updatedHistory);

      set({
        isSending: false,
        response: responsePayload,
        history: updatedHistory,
        telemetryPhase: fetchRes.ok ? "success" : "error",
        responseTab: isJson ? "pretty" : "raw",
      });
    } catch (err) {
      clearTimeout(timeoutId);
      const durationMs = Math.max(1, Math.round(performance.now() - startTime));

      let errorKind: ApiResponseData["errorKind"] = "network";
      let errorMessage = "Request failed before receiving an HTTP response.";

      if (err instanceof DOMException && err.name === "AbortError") {
        if (activeAbortReason === "timeout") {
          errorKind = "timeout";
          errorMessage = `Request timed out after ${settings.timeoutMs} ms.`;
        } else {
          errorKind = "aborted";
          errorMessage = "Request was cancelled by user.";
        }
      } else if (external) {
        errorKind = "cors";
        errorMessage =
          "Network or CORS policy blocked this browser request. Direct browser requests require the target server to send Access-Control-Allow-Origin headers (or test against the built-in /api/mock/* endpoints).";
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      const errorResponse: ApiResponseData = {
        status: 0,
        statusText: errorKind.toUpperCase(),
        ok: false,
        durationMs,
        sizeBytes: 0,
        headers: [],
        bodyText: "",
        contentType: "",
        isJson: false,
        parsedJson: null,
        jsonError: null,
        errorMessage,
        errorKind,
        timestamp: new Date().toISOString(),
      };

      const historyEntry: HistoryEntry = {
        id: createId(),
        method: draft.method,
        url: sanitizeUrlForHistory(finalUrl),
        timestamp: errorResponse.timestamp,
        status: null,
        statusText: errorKind.toUpperCase(),
        durationMs,
        sizeBytes: 0,
        errorKind,
        snapshot: toSafePersistedRequest(draft),
      };

      const updatedHistory = [historyEntry, ...get().history].slice(0, 100);
      saveHistory(updatedHistory);

      set({
        isSending: false,
        response: errorResponse,
        history: updatedHistory,
        telemetryPhase: "error",
      });

      pushToast({
        title:
          errorKind === "aborted"
            ? "Request cancelled"
            : errorKind === "timeout"
            ? "Request timed out"
            : "Request failed",
        description: errorMessage,
        variant: errorKind === "aborted" ? "warning" : "error",
      });
    } finally {
      activeAbortController = null;
      activeAbortReason = null;
    }
  },

  confirmExternalSend: async () => {
    await get().sendRequest({ bypassExternalWarning: true });
  },

  cancelExternalSend: () => set({ pendingExternalWarning: null }),

  cancelRequest: () => {
    if (activeAbortController) {
      activeAbortReason = "user";
      activeAbortController.abort();
    }
  },

  loadHistoryItem: async (entry, autoRun = false) => {
    const restored = fromSafePersistedRequest(entry.snapshot);
    set({
      draft: restored,
      urlValidationError: null,
      mobileSidebarOpen: false,
    });
    if (autoRun) {
      await get().sendRequest();
    }
  },

  deleteHistoryItem: (id) => {
    const next = get().history.filter((h) => h.id !== id);
    saveHistory(next);
    set({ history: next });
  },

  clearHistory: () => {
    saveHistory([]);
    set({ history: [] });
    get().pushToast({ title: "History cleared", variant: "info" });
  },

  saveCurrentRequest: (collectionId = null) => {
    const { draft, savedRequests, pushToast } = get();
    const safeReq = toSafePersistedRequest({
      ...draft,
      id: createId(),
    });
    const now = new Date().toISOString();
    const newItem: SavedRequestItem = {
      id: safeReq.id,
      collectionId,
      createdAt: now,
      updatedAt: now,
      request: safeReq,
    };
    const next = [newItem, ...savedRequests];
    saveSavedRequests(next);
    set({ savedRequests: next });
    pushToast({
      title: "Request saved",
      description:
        "Request configuration saved locally (authentication secrets excluded).",
      variant: "success",
    });
  },

  loadSavedRequest: (item) => {
    const restored = fromSafePersistedRequest(item.request);
    set({
      draft: restored,
      urlValidationError: null,
      mobileSidebarOpen: false,
    });
    get().pushToast({
      title: `Loaded "${item.request.name}"`,
      variant: "info",
    });
  },

  deleteSavedRequest: (id) => {
    const next = get().savedRequests.filter((s) => s.id !== id);
    saveSavedRequests(next);
    set({ savedRequests: next });
  },

  createCollection: (name, description) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const item: CollectionItem = {
      id: `col-${createId()}`,
      name: trimmed,
      description: description.trim() || "Custom API collection",
      workspaceId: get().activeWorkspaceId,
    };
    const next = [...get().collections, item];
    saveCollections(next);
    set({ collections: next });
    get().pushToast({
      title: `Collection "${trimmed}" created`,
      variant: "success",
    });
  },

  updateSettings: (partial) => {
    const next = { ...get().settings, ...partial };
    saveSettings(next);
    set({ settings: next });
  },

  resetAllLocalData: () => {
    clearAllPersistedData();
    set({
      history: [],
      collections: DEFAULT_COLLECTIONS,
      savedRequests: DEFAULT_SAVED_REQUESTS,
      settings: DEFAULT_SETTINGS,
    });
    get().pushToast({
      title: "Local data reset",
      description: "Cleared history and restored default collections.",
      variant: "info",
    });
  },

  pushToast: (toast) => {
    const id = createId();
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { ...toast, id }],
    }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 4200);
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
