export async function searchFIR(params = {}) {
  const query = new URLSearchParams();
  if (params.q) query.append('q', params.q);
  if (params.district) query.append('district', params.district);
  if (params.crime_type) query.append('crime_type', params.crime_type);
  if (params.status) query.append('status', params.status);
  if (params.page) query.append('page', params.page);
  if (params.limit) query.append('limit', params.limit);

  const response = await fetch(`/api/fir/search?${query.toString()}`);
  if (!response.ok) throw new Error('FIR database query failed');
  return response.json();
}

export async function getFIRById(id) {
  const response = await fetch(`/api/fir/${id}`);
  if (!response.ok) throw new Error(`Failed to load FIR ${id}`);
  return response.json();
}

export async function exportFIR(firIds) {
  const response = await fetch('/api/fir/export', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(firIds)
  });
  if (!response.ok) throw new Error('FIR export failed');
  return response.json();
}
