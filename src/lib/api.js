async function parseJson(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || `Request failed with ${response.status}`);
    error.status = response.status;
    error.errors = data.errors;
    throw error;
  }
  return data;
}

function unavailable(message = 'The demo API is not available here.') {
  const error = new Error(message);
  error.status = 404;
  return error;
}

export function fetchVehicles(signal) {
  return fetch('/api/vehicles', { signal }).then(async (response) => {
    const data = await parseJson(response);
    // Static hosts may answer unknown API paths with the SPA shell.
    if (!Array.isArray(data)) throw unavailable();
    return data;
  });
}

export function fetchSummary(signal) {
  return fetch('/api/fleet/summary', { signal }).then(parseJson);
}

export function sendContact(payload) {
  return fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(async (response) => {
    const data = await parseJson(response);
    if (!data?.ok || !data.receivedAt) throw unavailable();
    return data;
  });
}
