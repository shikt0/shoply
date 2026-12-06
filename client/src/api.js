export const money = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format((value || 0) / 100);
export async function api(path, options = {}) {
  const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}${path}`, {
    credentials: 'include',
    ...options,
    headers: { 'Content-Type': 'application/json', 'X-Shoply-Client': 'web', ...options.headers },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('The store is waking up or unavailable. Please try again shortly.');
  }
  if (!response.ok)
    throw Object.assign(new Error(data.message || 'Request failed'), { status: response.status });
  return data;
}
