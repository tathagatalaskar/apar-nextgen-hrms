const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

export async function submitApar(payload) {
  const res = await fetch(`${BASE_URL}/v1/apar/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    // Backend sends { error, fields? } — surface the first field error if present.
    const fieldMsg = data.fields ? Object.values(data.fields)[0] : null;
    throw new Error(fieldMsg || data.error || "Submission failed. Please try again.");
  }
  return data;
}
