const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000"
).replace(/\/+$/, "");

async function request(path) {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url);
  const payload = await response.json().catch(() => ({}));

  return {
    ok: response.ok,
    status: response.status,
    url,
    payload,
  };
}

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export function checkHealth() {
  return request("/health");
}

export function getCenterInfo() {
  return request("/api/center");
}

export function getCourses(statusFilter = "all") {
  if (statusFilter === "open") {
    return request("/api/courses?status=true");
  }
  if (statusFilter === "closed") {
    return request("/api/courses?status=false");
  }
  return request("/api/courses");
}

export function searchCourses(name) {
  const encoded = encodeURIComponent(name.trim());
  return request(`/api/courses/search?name=${encoded}`);
}

export function getCourseById(id) {
  return request(`/api/courses/${encodeURIComponent(String(id).trim())}`);
}
