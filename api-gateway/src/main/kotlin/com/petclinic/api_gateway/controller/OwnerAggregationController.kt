package com.petclinic.api_gateway.controller

import com.petclinic.api_gateway.dto.*
import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import org.springframework.web.reactive.function.client.WebClient
import org.springframework.web.server.ResponseStatusException
import reactor.core.publisher.Mono

@RestController
@RequestMapping("/api/owners")
class OwnerAggregationController(
    private val webClient: WebClient
) {

    @GetMapping("/{ownerId}/details")
    fun getOwnerDetails(@PathVariable ownerId: Long): Mono<OwnerDetailsDto> {

        // Get owner information
        val ownerMono = webClient
            .get()
            .uri("http://localhost:8081/owners/{id}", ownerId)
            .retrieve()
            .onStatus({ it.is4xxClientError || it.is5xxServerError }) { response ->
                when (response.statusCode()) {
                    HttpStatus.NOT_FOUND -> Mono.error(ResponseStatusException(HttpStatus.NOT_FOUND, "Owner not found with id: $ownerId"))
                    else -> Mono.error(ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to fetch owner"))
                }
            }
            .bodyToMono(OwnerDto::class.java)
            .onErrorMap { throwable ->
                if (throwable is ResponseStatusException) throwable
                else ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to fetch owner: ${throwable.message}", throwable)
            }

        // Get pets for this owner
        val petsMono = webClient
            .get()
            .uri("http://localhost:8082/pets?ownerId={ownerId}", ownerId)
            .retrieve()
            .onStatus({ it.is4xxClientError || it.is5xxServerError }) { response ->
                // If pets service fails, just log and continue with empty list
                Mono.empty()
            }
            .bodyToFlux(PetDto::class.java)
            .collectList()
            .onErrorReturn(emptyList()) // Return empty list if pets service fails

        return Mono.zip(ownerMono, petsMono)
            .map { tuple ->
                val owner = tuple.t1
                val pets = tuple.t2

                OwnerDetailsDto(
                    id = owner.id,
                    firstName = owner.firstName,
                    lastName = owner.lastName,
                    address = owner.address,
                    city = owner.city,
                    email = owner.email,
                    phone = owner.phone,
                    pets = pets
                )
            }
            .onErrorMap { throwable ->
                if (throwable is ResponseStatusException) throwable
                else ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to aggregate owner details: ${throwable.message}", throwable)
            }
    }
}
