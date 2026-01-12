package com.petclinic.visits_service.model

import jakarta.persistence.*
import java.time.LocalDate

@Entity
@Table(name = "visits")
data class Visit(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long = 0,

    val petId: Long,
    val visitDate: LocalDate,
    val description: String
 )
