package com.petclinic.pets_service.dto


import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.NotNull
import jakarta.validation.constraints.Size
import java.time.LocalDate

data class PetCreateRequest(

    @field:NotBlank(message = "Pet name is required")
    @field:Size(min = 2, max = 50)
    val name: String,

    @field:NotBlank(message = "Pet type is required")
    val type: String,

    @field:NotNull(message = "Pet birthDate is required")
    val birthDate: LocalDate,

    @field:NotNull(message = "Owner ID is required")
    val ownerId: Long
)
