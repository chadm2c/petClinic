package com.petclinic.pets_service.service

import com.petclinic.pets_service.dto.PetCreateRequest
import com.petclinic.pets_service.dto.PetUpdateRequest
import com.petclinic.pets_service.model.Pet
import com.petclinic.pets_service.repository.PetRepository
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.stereotype.Service
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestParam


@Service
class PetService(
    private val petRepository: PetRepository
) {

    @PreAuthorize("hasAuthority('SCOPE_write') and hasAnyRole('ADMIN','RECEPTIONIST')")
    fun create(request: PetCreateRequest): Pet {
        val pet = Pet(
            name = request.name,
            type = request.type,
            birthDate = request.birthDate,
            ownerId = request.ownerId
        )
        return petRepository.save(pet)
    }

    @PreAuthorize("hasAuthority('SCOPE_read') and hasAnyRole('ADMIN','RECEPTIONIST','VET')")
    fun getAll(): List<Pet> =
        petRepository.findAll()

    @PreAuthorize("hasAuthority('SCOPE_read') and hasAnyRole('ADMIN','RECEPTIONIST','VET')")
    fun getById(id: Long): Pet =
        petRepository.findById(id)
            .orElseThrow { IllegalArgumentException("Pet not found with id $id") }

    // ✅ REQUIRED FOR AGGREGATION
    @PreAuthorize("hasAuthority('SCOPE_read') and hasAnyRole('ADMIN','RECEPTIONIST','VET')")
    fun getByOwnerId(ownerId: Long): List<Pet> =
        petRepository.findByOwnerId(ownerId)

    @PreAuthorize("hasAuthority('SCOPE_write') and hasAnyRole('ADMIN','RECEPTIONIST')")
    fun update(id: Long, request: PetUpdateRequest): Pet {
        val pet = petRepository.findById(id)
            .orElseThrow { IllegalArgumentException("Pet not found with id $id") }

        val updatedPet = pet.copy(
            name = request.name ?: pet.name,
            type = request.type ?: pet.type
        )

        return petRepository.save(updatedPet)
    }

    @PreAuthorize("hasAuthority('SCOPE_write') and hasAnyRole('ADMIN')")
    fun delete(id: Long) {
        if (!petRepository.existsById(id)) {
            throw IllegalArgumentException("Pet not found with id $id")
        }
        petRepository.deleteById(id)
    }


}
