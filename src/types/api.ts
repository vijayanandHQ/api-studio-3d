export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "PATCH"
  | "DELETE"
  | "HEAD"
  | "OPTIONS";

export const HTTP_METHODS: HttpMethod[] = [
  "GET",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "HEAD",
  "OPTIONS",
];

export type BodyMode =
  | "none"
  | "json"
  | "raw"
  | "form-urlencoded"
  | "multipart";

export type AuthType = "none" | "bearer" | "basic" | "apikey";

export type ApiKeyLocation = "header" | "query";

export interface KeyValueRow {
  id: string;
  key: string;
  value: string;
  description?: string;
  enabled: boolean;
}

export interface MultipartRow {
  id: string;
  key: string;
  value: string;
  fieldType: "text" | "file";
  fileName?: string;
  fileContent?: string;
  enabled: boolean;
}

export interface AuthConfig {
  type: AuthType;
  bearerToken: string;
  basicUsername: string;
  basicPassword: string;
  apiKeyName: string;
  apiKeyValue: string;
  apiKeyLocation: ApiKeyLocation;
}

export interface RequestDraft {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  params: KeyValueRow[];
  headers: KeyValueRow[];
  bodyMode: BodyMode;
  jsonBody: string;
  rawBody: string;
  formUrlEncoded: KeyValueRow[];
  multipartRows: MultipartRow[];
  auth: AuthConfig;
}

export interface ResponseHeader {
  key: string;
  value: string;
}

export interface ApiResponseData {
  status: number;
  statusText: string;
  ok: boolean;
  durationMs: number;
  sizeBytes: number;
  headers: ResponseHeader[];
  bodyText: string;
  contentType: string;
  isJson: boolean;
  parsedJson: unknown | null;
  jsonError: string | null;
  errorMessage: string | null;
  errorKind: "none" | "network" | "cors" | "timeout" | "aborted" | "validation";
  timestamp: string;
}

export interface SafePersistedRequest {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  params: KeyValueRow[];
  headers: KeyValueRow[];
  bodyMode: BodyMode;
  jsonBody: string;
  rawBody: string;
  formUrlEncoded: KeyValueRow[];
  multipartRows: Omit<MultipartRow, "fileContent">[];
  authType: AuthType;
  apiKeyName?: string;
  apiKeyLocation?: ApiKeyLocation;
}

export interface HistoryEntry {
  id: string;
  method: HttpMethod;
  url: string;
  timestamp: string;
  status: number | null;
  statusText: string;
  durationMs: number;
  sizeBytes: number;
  errorKind: ApiResponseData["errorKind"];
  snapshot: SafePersistedRequest;
}

export interface SavedRequestItem {
  id: string;
  collectionId: string | null;
  createdAt: string;
  updatedAt: string;
  request: SafePersistedRequest;
}

export interface CollectionItem {
  id: string;
  name: string;
  description: string;
  workspaceId: string;
  isBuiltIn?: boolean;
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  baseUrlHint: string;
}

export type SidebarTab = "collections" | "history" | "saved" | "settings";
export type RequestConfigTab = "params" | "headers" | "body" | "auth";
export type ResponseTab = "pretty" | "raw" | "preview" | "headers";
export type ThemeMode = "cosmic" | "midnight" | "arctic";
export type TelemetryPhase = "idle" | "sending" | "success" | "error";

export interface AppSettings {
  timeoutMs: number;
  show3DHero: boolean;
  showAmbient3D: boolean;
  lowPowerMode: boolean;
  maskSecretsInCurl: boolean;
  warnOnExternalCredentials: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "info" | "success" | "warning" | "error";
}
