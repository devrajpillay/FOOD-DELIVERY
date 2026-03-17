// const WEBHOOK_URL = "https://devvvraj.app.n8n.cloud/webhook-test/meal-ai";

const WEBHOOK_URL = "https://devvvraj.app.n8n.cloud/webhook/meal-ai";
// const WEBHOOK_URL = import.meta.env.DEV
//   ? "https://devvraj.app.n8n.cloud/webhook-test/meal-ai"
//   : "https://devvraj.app.n8n.cloud/webhook/meal-ai";

/**
 * Send an image to n8n webhook as multipart/form-data.
 * Field name must be: "image".
 *
 * @param {File|Blob} file
 * @returns {Promise<any>} raw JSON response
 */
export async function analyzeFoodImage(file) {
  const formData = new FormData();
  // If caller passes a Blob, give it a filename for multipart
  const filename =
    file && typeof file.name === "string" && file.name
      ? file.name
      : `meal-${Date.now()}.jpg`;

  formData.append("image", file, filename);

  let res;
  try {
    res = await fetch(WEBHOOK_URL, {
      method: "POST",
      body: formData,
    });
  } catch (_e) {
    // Network/DNS/CORS failures
    const err = new Error("NETWORK_ERROR");
    err.code = "NETWORK_ERROR";
    throw err;
  }

  if (!res.ok) {
    const err = new Error("SERVER_ERROR");
    err.code = "SERVER_ERROR";
    throw err;
  }

  try {
    return await res.json();
  } catch (_e) {
    const err = new Error("INVALID_RESPONSE");
    err.code = "INVALID_RESPONSE";
    throw err;
  }
}
