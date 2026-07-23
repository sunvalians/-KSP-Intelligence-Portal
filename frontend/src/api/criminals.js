export async function searchCriminals(params = {}) {
  const query = new URLSearchParams();
  if (params.q) query.append('q', params.q);
  if (params.district) query.append('district', params.district);
  if (params.status) query.append('status', params.status);

  const response = await fetch(`/api/criminals/search?${query.toString()}`);
  if (!response.ok) throw new Error('Suspect search query failed');
  return response.json();
}

export async function getLinks(suspectName) {
  const response = await fetch(`/api/criminals/links?name=${encodeURIComponent(suspectName)}`);
  if (!response.ok) throw new Error(`Failed to load relations graph for ${suspectName}`);
  return response.json();
}
