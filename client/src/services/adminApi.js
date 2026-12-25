import { apiUrl } from "./apiBase.js";

async function requestJson(url, options = {}) {
  const res = await fetch(apiUrl(url), {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    if (
      res.status === 401 &&
      typeof window !== "undefined" &&
      !url.startsWith("/api/auth/login") &&
      !url.startsWith("/api/auth/forgot-password") &&
      !url.startsWith("/api/auth/reset-password-otp")
    ) {
      window.dispatchEvent(new CustomEvent("kdwa:unauthorized"));
    }
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export function getSession() {
  return requestJson("/api/auth/me");
}

export function loginAdmin(email, password, rememberMe = false) {
  return requestJson("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password, rememberMe }),
  });
}

export function logoutAdmin() {
  return requestJson("/api/auth/logout", { method: "POST" });
}

export function updateOwnPassword(currentPassword, newPassword) {
  return requestJson("/api/auth/password", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export function requestPasswordReset(email) {
  return requestJson("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function resetPasswordWithOtp(email, otp, newPassword) {
  return requestJson("/api/auth/reset-password-otp", {
    method: "POST",
    body: JSON.stringify({ email, otp, newPassword }),
  });
}

export function requestEmailOtp(newEmail) {
  return requestJson("/api/auth/email-otp", {
    method: "POST",
    body: JSON.stringify({ newEmail }),
  });
}

export function verifyEmailOtp(newEmail, otp) {
  return requestJson("/api/auth/verify-email-otp", {
    method: "POST",
    body: JSON.stringify({ newEmail, otp }),
  });
}

export function listAuditLogs({ section = "all", search = "" } = {}) {
  const qs = new URLSearchParams();
  if (section && section !== "all") qs.set("section", section);
  if (search.trim()) qs.set("search", search.trim());
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return requestJson(`/api/audit${suffix}`);
}

export function listRoles() {
  return requestJson("/api/roles");
}

export function createRole(payload) {
  return requestJson("/api/roles", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateRole(id, payload) {
  return requestJson(`/api/roles/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function toggleRole(id) {
  return requestJson(`/api/roles/${encodeURIComponent(id)}/toggle`, {
    method: "PATCH",
  });
}

export function deleteRole(id) {
  return requestJson(`/api/roles/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function listUsers() {
  return requestJson("/api/users");
}

export function createUser(payload) {
  return requestJson("/api/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateUser(id, payload) {
  return requestJson(`/api/users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function toggleUser(id) {
  return requestJson(`/api/users/${encodeURIComponent(id)}/toggle`, {
    method: "PATCH",
  });
}

export function deleteUser(id) {
  return requestJson(`/api/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
export function listCmsItems(moduleKey) {
  return requestJson(`/api/cms/${encodeURIComponent(moduleKey)}`);
}

export function createCmsItem(moduleKey, payload) {
  return requestJson(`/api/cms/${encodeURIComponent(moduleKey)}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCmsItem(moduleKey, id, payload) {
  return requestJson(
    `/api/cms/${encodeURIComponent(moduleKey)}/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export function toggleCmsItem(moduleKey, id) {
  return requestJson(
    `/api/cms/${encodeURIComponent(moduleKey)}/${encodeURIComponent(id)}/toggle`,
    { method: "PATCH" },
  );
}

export function deleteCmsItem(moduleKey, id) {
  return requestJson(
    `/api/cms/${encodeURIComponent(moduleKey)}/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}

export function listVisitorMessages() {
  return requestJson("/api/messages");
}

export function deleteVisitorMessage(id) {
  return requestJson(`/api/messages/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function uploadMediaToCloudinary(file, resourceType = "image") {
  const sig = await requestJson("/api/media/signature", {
    method: "POST",
    body: JSON.stringify({ resourceType }),
  });
  if (!sig.configured) {
    throw new Error(
      sig.message || "Cloudinary is not configured in server/.env yet.",
    );
  }
  if (sig.maxFileSize && file.size > sig.maxFileSize) {
    const mb = Math.round(sig.maxFileSize / (1024 * 1024));
    throw new Error(`File exceeds ${mb} MB upload limit.`);
  }
  const type = sig.resourceType || resourceType;
  const form = new FormData();
  form.append("file", file);
  if (sig.folder) form.append("folder", sig.folder);
  if (sig.allowedFormats) form.append("allowed_formats", sig.allowedFormats);
  if (sig.uploadPreset) form.append("upload_preset", sig.uploadPreset);
  if (sig.mode === "signed") {
    form.append("api_key", sig.apiKey);
    form.append("timestamp", String(sig.timestamp));
    form.append("signature", sig.signature);
  }
  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(sig.cloudName)}/${encodeURIComponent(type)}/upload`,
    { method: "POST", body: form },
  );
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.secure_url) {
    throw new Error(
      body?.error?.message || "Cloudinary upload failed. Check preset/keys.",
    );
  }
  return body.secure_url;
}
