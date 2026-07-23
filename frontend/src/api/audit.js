export async function getAuditLog() {
  const response = await fetch('/api/audit/log');
  if (!response.ok) throw new Error('Failed to load audit ledger logs');
  return response.json();
}

export async function verifyChain(officerName) {
  const response = await fetch('/api/audit/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ officer: officerName })
  });
  if (!response.ok) throw new Error('Audit verification failed');
  return response.json();
}
