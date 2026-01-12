package com.petclinic.owners_service.repository

import com.petclinic.owners_service.model.Owner
import org.springframework.data.jpa.repository.JpaRepository

interface OwnerRepository : JpaRepository<Owner, Long>
