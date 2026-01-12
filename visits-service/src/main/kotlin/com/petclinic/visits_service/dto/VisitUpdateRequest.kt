package com.petclinic.visits_service.dto

import jakarta.validation.constraints.Size
import java.time.LocalDate

data class VisitUpdateRequest(
    val visitDate: LocalDate?,

    @field:Size(min = 3, max = 255)
    val description: String?
)
