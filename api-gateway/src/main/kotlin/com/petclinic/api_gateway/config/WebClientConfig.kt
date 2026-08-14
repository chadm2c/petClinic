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
    fun webClientBuilder(): WebClient.Builder {
        return WebClient.builder()
    }

    @Bean
    fun webClient(webClientBuilder: WebClient.Builder): WebClient {
        val oauth = ServerBearerExchangeFilterFunction()

        return webClientBuilder
            .filter(oauth) // forwards JWT automatically
            .build()
    }
}
