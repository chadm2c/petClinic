package com.petclinic.owners_service.dto

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.Size

data class OwnerUpdateRequest(

    @field:Size(min = 2, max = 50)
    val firstName: String?,

    @field:Size(min = 2, max = 50)
    val lastName: String?,

    val address: String?,
    val city: String?,
    val email: String?,
    val phone: String?
)
