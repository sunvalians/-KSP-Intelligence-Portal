export async function login(badgeId, password, role) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ badge_id: badgeId, password, role })
  });
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.detail || 'Authentication failed');
  }
  return response.json();
}

export async function logout() {
  const response = await fetch('/api/auth/logout', { method: 'POST' });
  return response.json();
}

export async function getProfile(token) {
  const response = await fetch('/api/auth/me', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!response.ok) throw new Error('Session expired');
  return response.json();
}
