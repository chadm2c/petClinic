import { apiFetch } from "./apiClient";

export function getPets() {
  return apiFetch("/pets");
}

export function getPetById(id: number) {
  return apiFetch("/pets/" + id);
}

export function createPet(data: any) {
  return apiFetch("/pets", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updatePet(id: number, data: any) {
  return apiFetch("/pets/" + id, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deletePet(id: number) {
  return apiFetch("/pets/" + id, {
    method: "DELETE",
  });
}
