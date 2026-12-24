export const APP = "TVK";

export const API = "http://localhost:3000";

export const CATEGORIES = ["Snacks", "Transport", "Fees", "Entertainment"];

export function call(path: string, method = "GET", body?: object) {
  return fetch(`${API}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  }).then((res) => {
    if (res.status === 401) {
      localStorage.removeItem("token");
      location.href = "/login";
    }
    if (!res.ok) throw new Error(String(res.status));
    return res;
  });
}