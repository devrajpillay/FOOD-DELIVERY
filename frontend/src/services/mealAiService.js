const webhook = import.meta.env.VITE_MEAL_SCAN_URL || "https://devvvraj.app.n8n.cloud/webhook/meal-ai";

export async function analyzeFoodImage(file, signal) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
    throw new Error("Choose a JPEG, PNG or WebP image under 10 MB.");
  }
  const form = new FormData();
  form.append("image", file, file.name || "meal.jpg");
  let response;
  try {
    response = await fetch(webhook, { method: "POST", body: form, signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]) });
  } catch (error) {
    if (signal.aborted) throw error;
    if (error.name === "TimeoutError") throw new Error("The scanner took too long. Please try again.");
    throw new Error("Could not reach the meal scanner. Please try again later.");
  }
  if (!response.ok) throw new Error("The meal scanner is unavailable. Please try again later.");
  try {
    return await response.json();
  } catch {
    throw new Error("The scanner returned an unreadable result. Try another image.");
  }
}
