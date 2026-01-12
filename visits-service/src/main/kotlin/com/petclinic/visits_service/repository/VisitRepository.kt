package com.petclinic.visits_service.repository


import com.petclinic.visits_service.model.Visit
import org.springframework.data.jpa.repository.JpaRepository

interface VisitRepository : JpaRepository<Visit, Long> {
    fun findByPetId(petId: Long): List<Visit>
}