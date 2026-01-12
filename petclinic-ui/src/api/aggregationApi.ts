import { apiFetch } from "./apiClient";
import { OwnerDetailsDto, PetDetailsDto } from "../types/aggregation";

/* ===== OWNER AGGREGATION ===== */

export function fetchOwnerDetails(ownerId: number): Promise<OwnerDetailsDto> {
  return apiFetch(`/api/owners/${ownerId}/details`);
}

/* ===== PET AGGREGATION ===== */

export function fetchPetDetails(petId: number): Promise<PetDetailsDto> {
  return apiFetch(`/api/pets/${petId}/details`);
}
