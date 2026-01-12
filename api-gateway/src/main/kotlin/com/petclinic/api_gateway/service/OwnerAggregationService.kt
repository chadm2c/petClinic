package com.petclinic.api_gateway.service


import com.petclinic.api_gateway.dto.*
import org.springframework.stereotype.Service
import org.springframework.web.reactive.function.client.WebClient
import reactor.core.publisher.Mono

@Service
class OwnerAggregationService(
    private val webClient: WebClient
) {

    fun getOwnerFull(ownerId: Long): Mono<OwnerWithPetsAndVisits> {

        val ownerMono = webClient.get()
            .uri("http://owners-service/owners/{id}", ownerId)
            .retrieve()
            .bodyToMono(OwnerDto::class.java)

        val petsMono = webClient.get()
            .uri("http://pets-service/pets/owner/{ownerId}", ownerId)
            .retrieve()
            .bodyToMono(Array<PetDto>::class.java)
            .map { it.toList() }

        return ownerMono.zipWith(petsMono)
            .flatMap { tuple ->
                val owner = tuple.t1
                val pets = tuple.t2

                val visitsMono = Mono.zip(
                    pets.map { pet ->
                        webClient.get()
                            .uri("http://visits-service/visits/pet/{petId}", pet.id)
                            .retrieve()
                            .bodyToMono(Array<VisitDto>::class.java)
                            .map { pet.id to it.toList() }
                    }
                ) {
                    it.associate { pair -> pair as Pair<Long, List<VisitDto>> }
                }

                visitsMono.map { visits ->
                    OwnerWithPetsAndVisits(owner, pets, visits)
                }
            }
    }
}
