package com.petclinic.api_gateway.dto

data class OwnerWithPetsAndVisits(
    val owner: OwnerDto,
    val pets: List<PetDto>,
    val visits: Map<Long, List<VisitDto>>
)
