package com.petclinic.owners_service.model

import jakarta.persistence.*

@Entity
@Table(name = "owners")
data class Owner(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    val firstName: String,
    val lastName: String,
    val address: String,
    val city: String,
    val email: String,
    val phone: String
 )