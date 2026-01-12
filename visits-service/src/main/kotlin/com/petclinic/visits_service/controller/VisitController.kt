package com.petclinic.visits_service.controller

import org.springframework.web.bind.annotation.*
import com.petclinic.visits_service.dto.VisitUpdateRequest
import com.petclinic.visits_service.dto.VisitCreateRequest
import com.petclinic.visits_service.service.VisitService
import io.swagger.v3.oas.annotations.security.SecurityRequirement
import jakarta.validation.Valid
import org.springframework.http.HttpStatus

@RestController
@RequestMapping("/visits")
class VisitController(
    private val visitService: VisitService
) {

    @GetMapping
    fun getAll(@RequestParam(required = false) petId: Long?) =
        if (petId != null) visitService.getByPetId(petId) else visitService.getAll()

    @GetMapping("/{id}")
    fun getById(@PathVariable id: Long) =
        visitService.getById(id)

    @PostMapping
    fun create(
        @Valid @RequestBody request: VisitCreateRequest
    ) = visitService.create(request)

    @PutMapping("/{id}")
    fun update(
        @PathVariable id: Long,
        @Valid @RequestBody request: VisitUpdateRequest
    ) = visitService.update(id, request)

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun delete(@PathVariable id: Long) =
        visitService.delete(id)

}
