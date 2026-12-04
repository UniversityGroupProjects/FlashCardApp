// Calls to the backend auth endpoints (/api/auth/*).
// In development Vite forwards /api to http://localhost:8000 (see vite.config.ts).

export type User = {
  id: number;
  name: string;
  email: string;
  created_at: string;
};

type TokenResponse = {
  access_token: string;
  token_type: string;
  user: User;
};

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// FastAPI returns either {"detail": "text"} or, for validation errors,
// {"detail": [{"loc": [...], "msg": "..."}]}. Turn both into one readable message.
async function readError(response: Response): Promise<string> {
  try {
    const data: { detail?: unknown } = await response.json();
    if (typeof data.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data.detail)) {
      return data.detail
        .map((item: { loc?: unknown[]; msg?: string }) => {
          const field = item.loc?.[item.loc.length - 1];
          return field ? `${String(field)}: ${item.msg}` : item.msg;
        })
        .join("; ");
    }
  } catch {
    // Response body was not JSON.
  }
  return "Something went wrong. Please try again.";
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError(0, "Cannot connect to the server.");
  }
  if (!response.ok) {
    throw new ApiError(response.status, await readError(response));
  }
  return (await response.json()) as T;
}

export function registerUser(name: string, email: string, password: string) {
  return request<TokenResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

export function loginUser(email: string, password: string) {
  return request<TokenResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function fetchCurrentUser(token: string) {
  return request<User>("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
}
