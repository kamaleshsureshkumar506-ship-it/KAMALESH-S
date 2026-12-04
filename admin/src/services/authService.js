export async function checkAdminAuth() {
  const res = await fetch('/api/admin/auth-check');
  if (!res.ok) {
    return { authenticated: false, user: null, csrfToken: '' };
  }
  const data = await res.json();
  return {
    authenticated: Boolean(data.authenticated),
    user: data.user || null,
    csrfToken: data.csrfToken || ''
  };
}

export async function loginAdmin({ username, password }) {
  const response = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: username?.trim(),
      password
    })
  });
  const data = await response.json();
  return { ok: response.ok, status: response.status, data };
}

export async function logoutAdmin() {
  return fetch('/api/admin/logout', { method: 'POST' });
}

export async function saveAdminPoem(poemData, isEdit, csrfToken) {
  const res = await fetch('/api/admin/poems', {
    method: isEdit ? 'PUT' : 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken
    },
    body: JSON.stringify(poemData)
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export async function deleteAdminPoem(poemId, csrfToken) {
  const res = await fetch(`/api/admin/poems?id=${poemId}`, {
    method: 'DELETE',
    headers: {
      'X-CSRF-Token': csrfToken
    }
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export async function saveAdminCategory(categoryData, csrfToken) {
  const res = await fetch('/api/admin/categories', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken
    },
    body: JSON.stringify(categoryData)
  });
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}
