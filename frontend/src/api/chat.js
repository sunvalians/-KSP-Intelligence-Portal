export async function sendMessage(message, language, officer) {
  const response = await fetch('/api/chat/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, language, officer })
  });
  if (!response.ok) throw new Error('AI Assistant connection failed');
  return response.json();
}

export async function getHistory() {
  // Simulator history or empty list
  return [];
}
