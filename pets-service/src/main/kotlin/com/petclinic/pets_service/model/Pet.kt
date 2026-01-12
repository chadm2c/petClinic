package com.petclinic.pets_service.model


import jakarta.persistence.*
import java.time.LocalDate

@Entity
@Table(name = "pets")
data class Pet(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    val name: String,
    val type: String,
    val birthDate: LocalDate,
    val ownerId:Long
 )