const rawApiUrl =
  (import.meta.env.VITE_API_URL as string | undefined) ||
  "http://localhost:3000";
export const API_URL = rawApiUrl.replace(/\/+$/, "");

const GUEST_ID_KEY = "vxr_guest_id";

export function getGuestVoterId(): string {
  let id = localStorage.getItem(GUEST_ID_KEY);
  if (!id) {
    const randomPart =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID().replace(/-/g, "")
        : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    id = `g_${randomPart.slice(0, 24)}`;
    localStorage.setItem(GUEST_ID_KEY, id);
  }
  return id;
}

export async function api<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem("token");
  const guestId = getGuestVoterId();

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "x-voter-id": guestId,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error(
      "Cannot reach the server. If it is waking up on Render free tier, wait 20-30 seconds and try again."
    );
  }

  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      if (!res.ok) {
        throw new Error(
          "Server is waking up or temporarily unavailable. Please try again in a few seconds."
        );
      }
    }
  }

  if (!res.ok) {
    const errMsg =
      (typeof data.error === "string" && data.error) ||
      `Request failed (${res.status})`;
    throw new Error(errMsg);
  }

  return data as T;
}

export async function downloadCsvExport(pollId: number, code: string) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${API_URL}/lists/${pollId}/export`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new Error("Could not export CSV");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `votexrank-${code}-results.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
