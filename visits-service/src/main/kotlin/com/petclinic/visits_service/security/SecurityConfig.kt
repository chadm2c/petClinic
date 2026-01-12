package com.petclinic.visits_service.security

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.web.SecurityFilterChain

@Configuration
class SecurityConfig {

    @Bean
    fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {

        http
            .csrf { it.disable() }

            .authorizeHttpRequests { auth ->

                // 🔓 Swagger & Health
                auth.requestMatchers(
                    "/actuator/health",
                    // Swagger (DIRECT access)
                    "/swagger-ui.html",
                    "/swagger-ui/**",
                    "/v3/api-docs/**",
                    "/v3/api-docs",
                    // Swagger (THROUGH GATEWAY)
                    "/visits/v3/api-docs",
                    "/visits/v3/api-docs/**"
                ).permitAll()

                auth.anyRequest().authenticated()
            }

            .oauth2ResourceServer {
                it.jwt { jwt ->
                    jwt.jwtAuthenticationConverter(jwtAuthConverter())
                }
            }

        return http.build()
    }

    @Bean
    fun jwtAuthConverter(): JwtAuthenticationConverter {
        val scopesConverter = JwtGrantedAuthoritiesConverter()
        scopesConverter.setAuthorityPrefix("SCOPE_")
        scopesConverter.setAuthoritiesClaimName("scope")

        val rolesConverter = JwtGrantedAuthoritiesConverter()
        rolesConverter.setAuthorityPrefix("ROLE_")
        rolesConverter.setAuthoritiesClaimName("roles")

        val jwtConverter = JwtAuthenticationConverter()
        jwtConverter.setJwtGrantedAuthoritiesConverter { jwt ->
            val scopes = scopesConverter.convert(jwt) ?: emptySet()
            val roles = rolesConverter.convert(jwt) ?: emptySet()
            (scopes + roles).toSet()
        }

        return jwtConverter
    }
}