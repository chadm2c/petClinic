package com.petclinic.api_gateway.dto

data class OwnerDto(
    val id: Long,
    val firstName: String,
    val lastName: String,
    val address: String,
    val city: String,
    val email: String,
    val phone: String
)

data class OwnerDetailsDto(
    val id: Long,
    val firstName: String,
    val lastName: String,
    val address: String,
    val city: String,
    val email: String,
    val phone: String,
    val pets: List<PetDto>
)
