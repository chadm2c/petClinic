package com.petclinic.pets_service.dto

import jakarta.validation.constraints.Size

data class PetUpdateRequest(

    @field:Size(min = 2, max = 50)
    val name: String?,

    @field:Size(min = 2, max = 50)
    val type: String?
)
