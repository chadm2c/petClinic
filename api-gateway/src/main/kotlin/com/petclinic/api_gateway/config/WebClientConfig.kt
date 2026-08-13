package com.petclinic.api_gateway.config

import org.springframework.cloud.client.loadbalancer.LoadBalanced
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.oauth2.server.resource.web.reactive.function.client.ServerBearerExchangeFilterFunction
import org.springframework.web.reactive.function.client.WebClient

@Configuration
class WebClientConfig {

    @Bean
    @LoadBalanced
    fun webClient(): WebClient {
        val oauth = ServerBearerExchangeFilterFunction()

        return WebClient.builder()
            .filter(oauth) // 🔑 forwards JWT automatically
            .build()
    }
}
