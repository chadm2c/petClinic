package com.petclinic.visits_service.dto

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import java.time.LocalDate

data class VisitCreateRequest(

    @field:NotNull(message = "Pet ID is required")
    val petId: Long,

    @field:NotNull(message = "Visit date is required")
    val visitDate: LocalDate,

    @field:NotBlank(message = "Description is required")
    @field:Size(min = 3, max = 255)
    val description: String
)
