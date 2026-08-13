package com.petclinic.api_gateway.dto

import java.time.LocalDate

data class VisitDto(
    val id: Long,
    val petId: Long,
    val visitDate: LocalDate,
    val description: String
)
