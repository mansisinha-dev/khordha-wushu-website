export const PREVIEW_NOTICE =
  "Submits your inquiry directly to the Khurda District Wushu Association desk (offline preview does not send if the server is unavailable).";

async function postMessage(url, body) {
  if (typeof window === "undefined" || typeof fetch !== "function") {
    return { delivered: false, previewOnly: true, message: PREVIEW_NOTICE };
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        delivered: false,
        error: true,
        message:
          data?.error || "Could not send your message. Please try again.",
      };
    }
    return {
      delivered: true,
      previewOnly: false,
      message: data?.message || "Message submitted successfully.",
    };
  } catch {
    return { delivered: false, previewOnly: true, message: PREVIEW_NOTICE };
  }
}

export async function submitEnquiry(payload) {
  return postMessage("/api/messages/contact", payload);
}

export async function submitFaqQuestion(questionText) {
  return postMessage("/api/messages/faq", { question: questionText });
}
