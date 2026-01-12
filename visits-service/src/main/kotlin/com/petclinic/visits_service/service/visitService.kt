package com.petclinic.visits_service.service


import com.petclinic.visits_service.dto.VisitCreateRequest
import com.petclinic.visits_service.dto.VisitUpdateRequest
import com.petclinic.visits_service.model.Visit
import com.petclinic.visits_service.repository.VisitRepository
import org.springframework.security.access.prepost.PreAuthorize
import org.springframework.stereotype.Service

@Service
class VisitService(
    private val visitRepository: VisitRepository
) {

    @PreAuthorize("hasAuthority('SCOPE_write') and hasAnyRole('ADMIN','RECEPTIONIST')")
    fun create(request: VisitCreateRequest): Visit {
        val visit = Visit(
            petId = request.petId,
            visitDate = request.visitDate,
            description = request.description


        )
        return visitRepository.save(visit)
    }

    @PreAuthorize("hasAuthority('SCOPE_read') and hasAnyRole('ADMIN','RECEPTIONIST','VET')")
    fun getAll(): List<Visit> =
        visitRepository.findAll()

    @PreAuthorize("hasAuthority('SCOPE_read') and hasAnyRole('ADMIN','RECEPTIONIST','VET')")
    fun getById(id: Long): Visit =
        visitRepository.findById(id)
            .orElseThrow { IllegalArgumentException("visit not found with id $id") }

    // ✅ REQUIRED FOR AGGREGATION
    @PreAuthorize("hasAuthority('SCOPE_read') and hasAnyRole('ADMIN','RECEPTIONIST','VET')")
    fun getByPetId(petId: Long): List<Visit> =
        visitRepository.findByPetId(petId)

    @PreAuthorize("hasAuthority('SCOPE_write') and hasAnyRole('ADMIN','RECEPTIONIST')")
    fun update(id: Long, request: VisitUpdateRequest): Visit {
        val visit = visitRepository.findById(id)
            .orElseThrow { IllegalArgumentException("Visit not found with id $id") }

        val updatedVisit = visit.copy(
            visitDate = request.visitDate ?: visit.visitDate,
            description = request.description ?: visit.description
        )

        return visitRepository.save(updatedVisit)
    }

    @PreAuthorize("hasAuthority('SCOPE_write') and hasAnyRole('ADMIN')")
    fun delete(id: Long) {
        if (!visitRepository.existsById(id)) {
            throw IllegalArgumentException("Visit not found with id $id")
        }
        visitRepository.deleteById(id)
    }

}
