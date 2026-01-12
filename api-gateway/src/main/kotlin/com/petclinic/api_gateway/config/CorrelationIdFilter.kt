package com.petclinic.api_gateway.config

import org.springframework.cloud.gateway.filter.GlobalFilter
import org.springframework.cloud.gateway.filter.GatewayFilterChain
import org.springframework.core.Ordered
import org.springframework.stereotype.Component
import org.springframework.web.server.ServerWebExchange
import reactor.core.publisher.Mono
import java.util.UUID

@Component
class  CorrelationIdFilter : GlobalFilter, Ordered {

    companion object {
        const val CORRELATION_ID_HEADER = "X-Correlation-Id"
    }

    override fun filter(
        exchange: ServerWebExchange,
        chain: GatewayFilterChain
    ): Mono<Void> {

        val request = exchange.request
        val existingCorrelationId = request.headers.getFirst(CORRELATION_ID_HEADER)

        val correlationId = existingCorrelationId ?: UUID.randomUUID().toString()

        val mutatedExchange = exchange.mutate()
            .request(
                request.mutate()
                    .header(CORRELATION_ID_HEADER, correlationId)
                    .build()
            )
            .response(
                exchange.response.also {
                    it.headers.add(CORRELATION_ID_HEADER, correlationId)
                }
            )
            .build()

        return chain.filter(mutatedExchange)
    }

    override fun getOrder(): Int = Ordered.HIGHEST_PRECEDENCE
}
