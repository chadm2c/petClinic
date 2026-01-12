package com.petclinic.owners_service.controller

import com.petclinic.owners_service.dto.OwnerCreateRequest
import com.petclinic.owners_service.dto.OwnerUpdateRequest
import com.petclinic.owners_service.service.OwnerService
import io.swagger.v3.oas.annotations.security.SecurityRequirement
import jakarta.validation.Valid
import org.springframework.web.bind.annotation.*
import org.springframework.http.HttpStatus


@RestController
@RequestMapping("/owners")
class OwnerController(
    private val ownerService: OwnerService
) {

    @GetMapping
    fun getAll() = ownerService.getAll()

    @GetMapping("/{id}")
    fun getById(@PathVariable id: Long) =
        ownerService.getById(id)

    @PostMapping
    fun create(
        @Valid @RequestBody request: OwnerCreateRequest
    ) = ownerService.create(request)

    @PutMapping("/{id}")
    fun update(
        @PathVariable id: Long,
        @Valid @RequestBody request: OwnerUpdateRequest
    ) = ownerService.update(id, request)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: Long) =
        ownerService.delete(id)

}
