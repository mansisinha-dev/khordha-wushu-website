async function requestJson(url, options = {}) {
  const res = await fetch(url, {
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
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export function getSession() {
  return requestJson("/api/auth/me");
}

export function loginAdmin(email, password) {
  return requestJson("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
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
