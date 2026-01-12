package com.petclinic.api_gateway.filter

import org.slf4j.LoggerFactory
import org.springframework.cloud.gateway.filter.GlobalFilter
import org.springframework.cloud.gateway.filter.GatewayFilterChain
import org.springframework.cloud.gateway.route.Route
import org.springframework.cloud.gateway.support.ServerWebExchangeUtils
import org.springframework.core.Ordered
import org.springframework.stereotype.Component
import org.springframework.web.server.ServerWebExchange
import reactor.core.publisher.Mono

@Component
class LoggingGlobalFilter : GlobalFilter, Ordered {

    private val log = LoggerFactory.getLogger(LoggingGlobalFilter::class.java)

    override fun filter(
        exchange: ServerWebExchange,
        chain: GatewayFilterChain
    ): Mono<Void> {

        val request = exchange.request
        val startTime = System.currentTimeMillis()

        return chain.filter(exchange).then(
            Mono.fromRunnable {
                val duration = System.currentTimeMillis() - startTime
                val response = exchange.response

                val route = exchange.getAttribute<Route>(
                    ServerWebExchangeUtils.GATEWAY_ROUTE_ATTR
                )

                val routeId = route?.id ?: "UNKNOWN"

                log.info(
                    "[GATEWAY] {} {} -> {} | {} | {}ms",
                    request.method,
                    request.uri.path,
                    routeId,
                    response.statusCode,
                    duration
                )
            }
        )
    }

    override fun getOrder(): Int = Ordered.LOWEST_PRECEDENCE
}
@Component
class AuthHeaderDebugFilter : GlobalFilter {

    override fun filter(
        exchange: ServerWebExchange,
        chain: GatewayFilterChain
    ): Mono<Void> {

        val auth = exchange.request.headers.getFirst("Authorization")
        println("GATEWAY INCOMING Authorization = $auth")

        return chain.filter(exchange)
    }
}

@Component
class OutgoingAuthDebugFilter : GlobalFilter {

    override fun filter(
        exchange: ServerWebExchange,
        chain: GatewayFilterChain
    ): Mono<Void> {

        return chain.filter(exchange).doOnSubscribe {
            val auth = exchange.request.headers.getFirst("Authorization")
            println("GATEWAY OUTGOING Authorization = $auth")
        }
    }
}

