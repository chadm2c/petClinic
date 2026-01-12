import { apiFetch } from "./apiClient";

export function getOwners() {
  return apiFetch("/owners");
}

export function getOwnerById(id: number) {
  return apiFetch("/owners/" + id);
}

export function createOwner(data: any) {
  return apiFetch("/owners", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateOwner(id: number, data: any) {
  return apiFetch("/owners/" + id, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteOwner(id: number) {
  return apiFetch("/owners/" + id, {
    method: "DELETE",
  });
}
