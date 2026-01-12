package com.petclinic.pets_service.repository

import com.petclinic.pets_service.model.Pet
import org.springframework.data.jpa.repository.JpaRepository


interface PetRepository : JpaRepository<Pet, Long> {
    fun findByOwnerId(ownerId: Long): List<Pet>
}