import { apiUrl } from "./apiBase.js";

export const PREVIEW_NOTICE =
  "Submits your inquiry directly to the Khurda District Wushu Association desk.";

export const PRIVACY_RETENTION_NOTE =
  "Only the association's admins read submissions here. Messages are automatically deleted after 12 months.";

async function postMessage(url, body) {
  if (typeof window === "undefined" || typeof fetch !== "function") {
    return {
      delivered: false,
      error: true,
      message: "Not sent. Please try again.",
    };
  }
  try {
    const res = await fetch(apiUrl(url), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        delivered: false,
        error: true,
        message: data?.error || "Not sent. Please try again.",
      };
    }
    return {
      delivered: true,
      error: false,
      message: data?.message || "Message submitted successfully.",
    };
  } catch {
    return {
      delivered: false,
      error: true,
      message: "Not sent. Please try again.",
    };
  }
}

export async function submitEnquiry(payload) {
  return postMessage("/api/messages/contact", payload);
}

export async function submitFaqQuestion(questionText) {
  return postMessage("/api/messages/faq", { question: questionText });
}
