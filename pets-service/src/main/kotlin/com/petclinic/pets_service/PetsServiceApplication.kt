package com.petclinic.pets_service

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class PetsServiceApplication

fun main(args: Array<String>) {
	runApplication<PetsServiceApplication>(*args)
}
