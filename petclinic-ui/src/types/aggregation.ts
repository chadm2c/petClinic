/* ===== BASIC DTOS ===== */

export interface OwnerDto {
  id: number;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  email: string;
  phone: string;
}

export interface PetDto {
  id: number;
  name: string;
  type: string;
  birthDate: string;
  ownerId: number;
}

export interface VisitDto {
  id: number;
  visitDate: string;
  description: string;
}

/* ===== AGGREGATION DTOS ===== */

export interface OwnerDetailsDto {
  id: number;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  email: string;
  phone: string;
  pets: PetDto[];
}

export interface PetDetailsDto {
  id: number;
  name: string;
  type: string;
  birthDate: string;
  owner: OwnerDto;
  visits: VisitDto[];
}
