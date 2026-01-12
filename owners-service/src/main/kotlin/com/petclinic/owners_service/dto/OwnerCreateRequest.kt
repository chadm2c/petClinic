package com.petclinic.owners_service.dto

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size

data class OwnerCreateRequest(

    @field:NotBlank(message = "First name is required")
    @field:Size(min = 2, max = 50)
    val firstName: String,

    @field:NotBlank(message = "Last name is required")
    @field:Size(min = 2, max = 50)
    val lastName: String,

    @field:NotBlank(message = "Address is required")
    val address: String,

    @field:NotBlank(message = "City is required")
    val city: String,

    @field:Email(message = "Email must be valid")
    val email: String,

    @field:NotBlank(message = "Phone is required")
    @field:Size(min = 7, max = 20)
    val phone: String
)
