package com.petclinic.pets_service.controller

import com.petclinic.pets_service.dto.PetCreateRequest
import com.petclinic.pets_service.dto.PetUpdateRequest
import com.petclinic.pets_service.service.PetService
import io.swagger.v3.oas.annotations.security.SecurityRequirement
import jakarta.validation.Valid
import org.springframework.web.bind.annotation.*
import org.springframework.http.HttpStatus


@RestController
@RequestMapping("/pets")
class PetController(
    private val petService: PetService
) {

    @GetMapping
    fun getAll(@RequestParam(required = false) ownerId: Long?) =
        if (ownerId != null) petService.getByOwnerId(ownerId) else petService.getAll()

    @GetMapping("/{id}")
    fun getById(@PathVariable id: Long) =
        petService.getById(id)

    @PostMapping
    fun create(
        @Valid @RequestBody request: PetCreateRequest
    ) = petService.create(request)

    @PutMapping("/{id}")
    fun update(
        @PathVariable id: Long,
        @Valid @RequestBody request: PetUpdateRequest
    ) = petService.update(id, request)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: Long) =
        petService.delete(id)
}
