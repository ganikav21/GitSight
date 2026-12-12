const API_BASE = "http://localhost:5000/api";

export async function getRepository(
  owner: string,
  repo: string
) {
  const response = await fetch(
    `${API_BASE}/repository/${owner}/${repo}`
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to fetch repository");
  }

  return data;
}