package com.petclinic.owners_service.service

import com.petclinic.owners_service.dto.OwnerCreateRequest
import com.petclinic.owners_service.dto.OwnerUpdateRequest
import com.petclinic.owners_service.model.Owner
import com.petclinic.owners_service.repository.OwnerRepository
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.stereotype.Service

@Service
class OwnerService(
    private val ownerRepository: OwnerRepository
) {

    @PreAuthorize("hasAuthority('SCOPE_write') and hasAnyRole('ADMIN','RECEPTIONIST')")
    fun create(request: OwnerCreateRequest): Owner {
        val owner = Owner(
            firstName = request.firstName,
            lastName = request.lastName,
            address = request.address,
            city = request.city,
            email = request.email,
            phone = request.phone,


            )
        return ownerRepository.save(owner)
    }

    @PreAuthorize("hasAuthority('SCOPE_read') and hasAnyRole('ADMIN','RECEPTIONIST','VET')")
    fun getAll(): List<Owner> =
        ownerRepository.findAll()

    @PreAuthorize("hasAuthority('SCOPE_read') and hasAnyRole('ADMIN','RECEPTIONIST','VET')")
    fun getById(id: Long): Owner =
        ownerRepository.findById(id)
            .orElseThrow { IllegalArgumentException("Owner not found with id $id") }

    @PreAuthorize("hasAuthority('SCOPE_write') and hasAnyRole('ADMIN','RECEPTIONIST')")
    fun update(id: Long, request: OwnerUpdateRequest): Owner {
        val owner = ownerRepository.findById(id)
            .orElseThrow { IllegalArgumentException("Owner not found with id $id") }

        val updatedOwner = owner.copy(
            firstName = request.firstName ?: owner.firstName,
            lastName = request.lastName ?: owner.lastName,
            address = request.address ?: owner.address,
            city = request.city ?: owner.city,
            email = request.email ?: owner.email,
            phone = request.phone ?: owner.phone
        )

        return ownerRepository.save(updatedOwner)
    }

    @PreAuthorize("hasAuthority('SCOPE_write') and hasAnyRole('ADMIN')")
    fun delete(id: Long) {
        if (!ownerRepository.existsById(id)) {
            throw IllegalArgumentException("Owner not found with id $id")
        }
        ownerRepository.deleteById(id)
    }

}
