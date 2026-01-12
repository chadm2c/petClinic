package com.petclinic.api_gateway.dto

import java.time.LocalDate


data class PetDto(
    val id: Long,
    val name: String,
    val type: String,
    val birthDate: LocalDate,
    val ownerId: Long
)
data class PetDetailsDto(
    val id: Long,
    val name: String,
    val type: String,
    val birthDate: LocalDate,
    val owner: OwnerDto,
    val visits: List<VisitDto>
)