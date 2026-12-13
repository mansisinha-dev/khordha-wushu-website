const PREVIEW_NOTICE =
  "Preview only: this form doesn't send messages yet. Please call or WhatsApp the association.";

export async function submitEnquiry(payload) {
  return {
    delivered: false,
    previewOnly: true,
    payload,
    message: PREVIEW_NOTICE,
  };
}

export async function submitFaqQuestion(questionText) {
  return {
    delivered: false,
    previewOnly: true,
    questionText,
    message: PREVIEW_NOTICE,
  };
}
