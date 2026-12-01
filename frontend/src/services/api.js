const base = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const imageUrl = (image) => `${base}/images/${encodeURIComponent(image)}`;
export const money = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

export async function api(path, { method = "GET", token, body, signal, headers: extra } = {}) {
  const headers = new Headers(extra);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (body && !(body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(body);
  }
  let response;
  try {
    response = await fetch(`${base}/api${path}`, { method, headers, body, signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("Could not reach Hiccups. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) {
    throw Object.assign(new Error(data?.message || "Could not complete the request. Please try again."), { status: response.status });
  }
  return data;
}
