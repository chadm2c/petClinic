package com.petclinic.auth_service.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.core.userdetails.User
import org.springframework.security.core.userdetails.UserDetailsService
import org.springframework.security.provisioning.InMemoryUserDetailsManager

@Configuration
class UserConfig {

    @Bean
    fun users(): UserDetailsService {
        val admin = User.withUsername("admin")
            .password("{noop}adminpw")
            .roles("ADMIN")
            .build()

        val vet = User.withUsername("vet")
            .password("{noop}vetpw")
            .roles("VET")
            .build()

        val receptionist = User.withUsername("reception")
            .password("{noop}receppw")
            .roles("RECEPTIONIST")
            .build()

        return InMemoryUserDetailsManager(admin, vet, receptionist)
    }

}
