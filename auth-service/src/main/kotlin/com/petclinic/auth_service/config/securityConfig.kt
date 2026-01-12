package com.petclinic.auth_service.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.annotation.Order
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.web.SecurityFilterChain

@Configuration
class SecurityConfig {

    @Bean
    @Order(2)
    fun defaultSecurityFilterChain(http: HttpSecurity): SecurityFilterChain {

        http
            .cors {  }
            .authorizeHttpRequests { auth ->
                auth
                    // Allow public access to OAuth2 metadata endpoints
                    .requestMatchers(
                        "/.well-known/openid-configuration",
                        "/.well-known/oauth-authorization-server",
                        "/oauth2/jwks"
                    ).permitAll()
                    // All other requests require authentication
                    .anyRequest().authenticated()
            }
            .formLogin {}
            .csrf { it.disable() }

        return http.build()
    }

}