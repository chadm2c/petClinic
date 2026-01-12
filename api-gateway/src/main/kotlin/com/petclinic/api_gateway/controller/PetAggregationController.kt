package com.petclinic.api_gateway.controller

import com.petclinic.api_gateway.dto.*
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import org.springframework.web.reactive.function.client.WebClient
import org.springframework.web.server.ResponseStatusException
import reactor.core.publisher.Mono

@RestController
@RequestMapping("/api/pets")
class PetAggregationController(
    private val webClient: WebClient
) {

    @GetMapping("/{petId}/details")
    fun getPetDetails(@PathVariable petId: Long): Mono<PetDetailsDto> {

        // Get pet information
        val petMono = webClient
            .get()
            .uri("http://localhost:8082/pets/{id}", petId)
            .retrieve()
            .onStatus({ it.is4xxClientError || it.is5xxServerError }) { response ->
                when (response.statusCode()) {
                    HttpStatus.NOT_FOUND -> Mono.error(ResponseStatusException(HttpStatus.NOT_FOUND, "Pet not found with id: $petId"))
                    else -> Mono.error(ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to fetch pet"))
                }
            }
            .bodyToMono(PetDto::class.java)
            .onErrorMap { throwable ->
                if (throwable is ResponseStatusException) throwable
                else ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to fetch pet: ${throwable.message}", throwable)
            }

        return petMono.flatMap { pet ->

            // Get owner information
            val ownerMono = webClient
                .get()
                .uri("http://localhost:8081/owners/{id}", pet.ownerId)
                .retrieve()
                .onStatus({ it.is4xxClientError || it.is5xxServerError }) { response ->
                    // If owner service fails, return a default owner
                    Mono.empty()
                }
                .bodyToMono(OwnerDto::class.java)
                .onErrorReturn(
                    OwnerDto(
                        id = pet.ownerId,
                        firstName = "Unknown",
                        lastName = "Owner",
                        address = "",
                        city = "",
                        email = "",
                        phone = ""
                    )
                )

            // Get visits for this pet
            val visitsMono = webClient
                .get()
                .uri("http://localhost:8083/visits?petId={petId}", pet.id)
                .retrieve()
                .onStatus({ it.is4xxClientError || it.is5xxServerError }) { response ->
                    // If visits service fails, just return empty list
                    Mono.empty()
                }
                .bodyToFlux(VisitDto::class.java)
                .collectList()
                .onErrorReturn(emptyList()) // Return empty list if visits service fails

            Mono.zip(ownerMono, visitsMono)
                .map { tuple ->
                    val owner = tuple.t1
                    val visits = tuple.t2

                    PetDetailsDto(
                        id = pet.id,
                        name = pet.name,
                        type = pet.type,
                        birthDate = pet.birthDate,
                        owner = owner,
                        visits = visits
                    )
                }
                .onErrorMap { throwable ->
                    if (throwable is ResponseStatusException) throwable
                    else ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to aggregate pet details: ${throwable.message}", throwable)
                }
        }
    }
}
