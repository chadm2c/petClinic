package com.petclinic.owners_service

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class OwnersServiceApplication

fun main(args: Array<String>) {
	runApplication<OwnersServiceApplication>(*args)
}
