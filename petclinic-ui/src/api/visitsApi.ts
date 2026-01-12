import { apiFetch } from "./apiClient";

export function getVisits() {
  return apiFetch("/visits");
}

export function getVisitById(id: number) {
  return apiFetch("/visits/" + id);
}

export function createVisit(data: any) {
  return apiFetch("/visits", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateVisit(id: number, data: any) {
  return apiFetch("/visits/" + id, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteVisit(id: number) {
  return apiFetch("/visits/" + id, {
    method: "DELETE",
  });
}
