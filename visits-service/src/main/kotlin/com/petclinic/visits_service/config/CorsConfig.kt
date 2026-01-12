package com.petclinic.visits_service.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.cors.CorsConfiguration
import org.springframework.web.cors.CorsConfigurationSource
import org.springframework.web.cors.UrlBasedCorsConfigurationSource

@Configuration
class CorsConfig {

    @Bean
    fun corsConfigurationSource(): CorsConfigurationSource {
        val config = CorsConfiguration()

        // Allow frontend and other services
        config.allowedOrigins = listOf(
            "http://localhost:3000", // Frontend React App
            "http://localhost:8080", // API Gateway
            "http://localhost:8081", // Owners Service
            "http://localhost:8082", // Pets Service
            "http://localhost:8083", // Visits Service itself
            "http://localhost:8084"  // Auth Service
        )

        // Allow all HTTP methods
        config.allowedMethods = listOf(
            "GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD", "PATCH"
        )

        // Allow all headers
        config.allowedHeaders = listOf("*")

        // Allow credentials (cookies, authorization headers)
        config.allowCredentials = true

        // Cache preflight response for 1 hour
        config.maxAge = 3600L

        val source = UrlBasedCorsConfigurationSource()
        source.registerCorsConfiguration("/**", config)
        return source
    }
}
