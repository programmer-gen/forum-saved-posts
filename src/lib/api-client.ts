export class ApiError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}

export async function api<T>(path: string, userId: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { ...init?.headers, "x-user-id": userId },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: "UNKNOWN" }));
    throw new ApiError(res.status, body.error);
  }
  return res.json() as Promise<T>;
}
