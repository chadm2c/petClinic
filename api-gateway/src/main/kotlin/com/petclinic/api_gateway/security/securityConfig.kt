package com.petclinic.api_gateway.security

import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity
import org.springframework.security.config.web.server.ServerHttpSecurity
import org.springframework.security.web.server.SecurityWebFilterChain
import org.springframework.web.cors.CorsConfiguration
import org.springframework.web.cors.reactive.CorsConfigurationSource
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource

@Configuration
@EnableWebFluxSecurity
class SecurityConfig {

    @Value("\${spring.security.oauth2.resourceserver.jwt.jwk-set-uri}")
    private lateinit var jwkSetUri: String

    @Bean
    fun corsConfigurationSource(): CorsConfigurationSource {
        val configuration = CorsConfiguration()
        configuration.allowedOrigins = listOf(
            "http://localhost:3000", // Frontend React App
            "http://localhost:8080", // Gateway itself
            "http://localhost:8081", // Owners Service
            "http://localhost:8082", // Pets Service
            "http://localhost:8083", // Visits Service
            "http://localhost:8084"  // Auth Service
        )
        configuration.allowedMethods = listOf("GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD", "PATCH")
        configuration.allowedHeaders = listOf("*")
        configuration.allowCredentials = true
        configuration.maxAge = 3600L

        val source = UrlBasedCorsConfigurationSource()
        source.registerCorsConfiguration("/**", configuration)
        return source
    }

    @Bean
    fun securityWebFilterChain(http: ServerHttpSecurity): SecurityWebFilterChain {
        return http
            .csrf { it.disable() }
            .cors { cors ->
                cors.configurationSource(corsConfigurationSource())
            }
            .authorizeExchange { exchanges ->
                exchanges
                    // Public endpoints - no authentication required
                    .pathMatchers(
                        "/auth/**",
                        "/health/**",
                        "/swagger-ui.html",
                        "/swagger-ui/**",
                        "/v3/api-docs/**",
                        "/webjars/**",
                        "/owners/v3/api-docs/**",
                        "/pets/v3/api-docs/**",
                        "/visits/v3/api-docs/**",
                        "/actuator/**"
                    ).permitAll()

                    // API endpoints - require JWT authentication
                    .pathMatchers(
                        "/api/**",
                        "/owners/**",
                        "/pets/**",
                        "/visits/**"
                    ).authenticated()

                    // All other requests - require authentication
                    .anyExchange().authenticated()
            }
            // Remove OAuth2 login - we only want JWT resource server
            .oauth2ResourceServer { oauth2 ->
                oauth2.jwt { jwt ->
                    jwt.jwkSetUri(jwkSetUri)
                }
            }
            // Remove redirect-based authentication
            .exceptionHandling { exceptions ->
                exceptions.authenticationEntryPoint { exchange, _ ->
                    val response = exchange.response
                    response.statusCode = org.springframework.http.HttpStatus.UNAUTHORIZED
                    response.setComplete()
                }
            }
            .build()
    }
}
