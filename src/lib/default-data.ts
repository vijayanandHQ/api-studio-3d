import type {
  CollectionItem,
  RequestDraft,
  SavedRequestItem,
  Workspace,
} from "@/types/api";

export const WORKSPACES: Workspace[] = [
  {
    id: "ws-local",
    name: "Local Mock Lab",
    description: "Built-in zero-CORS local endpoints for immediate testing",
    baseUrlHint: "/api/mock",
  },
  {
    id: "ws-public",
    name: "Public APIs",
    description: "CORS-enabled public developer endpoints",
    baseUrlHint: "https://api.github.com",
  },
  {
    id: "ws-sandbox",
    name: "Custom Sandbox",
    description: "General HTTP testing workspace",
    baseUrlHint: "https://jsonplaceholder.typicode.com",
  },
];

export const DEFAULT_COLLECTIONS: CollectionItem[] = [
  {
    id: "col-mock-core",
    name: "Mock API Suite",
    description: "Self-contained local endpoints supporting all 7 HTTP methods",
    workspaceId: "ws-local",
    isBuiltIn: true,
  },
  {
    id: "col-public-examples",
    name: "Public CORS Endpoints",
    description: "Open external APIs that allow direct browser requests",
    workspaceId: "ws-public",
    isBuiltIn: true,
  },
];

export const INITIAL_REQUEST_DRAFT: RequestDraft = {
  id: "req-initial",
  name: "List Mock Users",
  method: "GET",
  url: "/api/mock/users?role=engineer&limit=5",
  params: [
    {
      id: "p-1",
      key: "role",
      value: "engineer",
      description: "Filter users by role",
      enabled: true,
    },
    {
      id: "p-2",
      key: "limit",
      value: "5",
      description: "Maximum number of results",
      enabled: true,
    },
  ],
  headers: [
    {
      id: "h-1",
      key: "Accept",
      value: "application/json",
      description: "Expected response format",
      enabled: true,
    },
    {
      id: "h-2",
      key: "X-Client-Suite",
      value: "API-Studio-3D",
      description: "Client telemetry label",
      enabled: true,
    },
  ],
  bodyMode: "json",
  jsonBody: JSON.stringify(
    {
      name: "Nova Chen",
      role: "architect",
      clearance: "orbit-4",
      active: true,
    },
    null,
    2
  ),
  rawBody: "Ping from API Studio 3D",
  formUrlEncoded: [
    {
      id: "f-1",
      key: "channel",
      value: "telemetry",
      description: "Target stream",
      enabled: true,
    },
  ],
  multipartRows: [
    {
      id: "m-1",
      key: "metadata",
      value: "spatial-probe-v2",
      fieldType: "text",
      enabled: true,
    },
  ],
  auth: {
    type: "none",
    bearerToken: "",
    basicUsername: "",
    basicPassword: "",
    apiKeyName: "X-API-Key",
    apiKeyValue: "",
    apiKeyLocation: "header",
  },
};

export const DEFAULT_SAVED_REQUESTS: SavedRequestItem[] = [
  {
    id: "preset-get-users",
    collectionId: "col-mock-core",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    request: {
      id: "preset-get-users",
      name: "GET Mock Users",
      method: "GET",
      url: "/api/mock/users?role=engineer&limit=5",
      params: [
        {
          id: "p-u1",
          key: "role",
          value: "engineer",
          description: "Filter by role",
          enabled: true,
        },
        {
          id: "p-u2",
          key: "limit",
          value: "5",
          description: "Max items",
          enabled: true,
        },
      ],
      headers: [
        { id: "h-u1", key: "Accept", value: "application/json", enabled: true },
      ],
      bodyMode: "none",
      jsonBody: "",
      rawBody: "",
      formUrlEncoded: [],
      multipartRows: [],
      authType: "none",
    },
  },
  {
    id: "preset-post-echo",
    collectionId: "col-mock-core",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    request: {
      id: "preset-post-echo",
      name: "POST JSON Echo",
      method: "POST",
      url: "/api/mock/echo",
      params: [],
      headers: [
        {
          id: "h-e1",
          key: "Content-Type",
          value: "application/json",
          enabled: true,
        },
      ],
      bodyMode: "json",
      jsonBody: JSON.stringify(
        {
          service: "orbital-gateway",
          region: "us-east-1",
          replicas: 3,
          features: ["3d-telemetry", "zero-eval"],
        },
        null,
        2
      ),
      rawBody: "",
      formUrlEncoded: [],
      multipartRows: [],
      authType: "none",
    },
  },
  {
    id: "preset-patch-user",
    collectionId: "col-mock-core",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    request: {
      id: "preset-patch-user",
      name: "PATCH User Role",
      method: "PATCH",
      url: "/api/mock/users?id=usr-101",
      params: [
        {
          id: "p-p1",
          key: "id",
          value: "usr-101",
          description: "Target user ID",
          enabled: true,
        },
      ],
      headers: [
        {
          id: "h-p1",
          key: "Content-Type",
          value: "application/json",
          enabled: true,
        },
      ],
      bodyMode: "json",
      jsonBody: JSON.stringify({ role: "principal-architect" }, null, 2),
      rawBody: "",
      formUrlEncoded: [],
      multipartRows: [],
      authType: "none",
    },
  },
  {
    id: "preset-delete-echo",
    collectionId: "col-mock-core",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    request: {
      id: "preset-delete-echo",
      name: "DELETE Mock Resource",
      method: "DELETE",
      url: "/api/mock/users?id=usr-104",
      params: [
        { id: "p-d1", key: "id", value: "usr-104", enabled: true },
      ],
      headers: [],
      bodyMode: "none",
      jsonBody: "",
      rawBody: "",
      formUrlEncoded: [],
      multipartRows: [],
      authType: "none",
    },
  },
  {
    id: "preset-status-404",
    collectionId: "col-mock-core",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    request: {
      id: "preset-status-404",
      name: "Simulate 404 Not Found",
      method: "GET",
      url: "/api/mock/status/404",
      params: [],
      headers: [],
      bodyMode: "none",
      jsonBody: "",
      rawBody: "",
      formUrlEncoded: [],
      multipartRows: [],
      authType: "none",
    },
  },
  {
    id: "preset-github-zen",
    collectionId: "col-public-examples",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    request: {
      id: "preset-github-zen",
      name: "GitHub Repository Metadata",
      method: "GET",
      url: "https://api.github.com/repos/vercel/next.js",
      params: [],
      headers: [
        {
          id: "h-gh1",
          key: "Accept",
          value: "application/vnd.github+json",
          enabled: true,
        },
      ],
      bodyMode: "none",
      jsonBody: "",
      rawBody: "",
      formUrlEncoded: [],
      multipartRows: [],
      authType: "none",
    },
  },
];
