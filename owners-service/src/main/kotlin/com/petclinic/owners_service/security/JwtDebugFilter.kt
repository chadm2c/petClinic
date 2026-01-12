package com.petclinic.owners_service.security

import jakarta.servlet.FilterChain
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.slf4j.LoggerFactory
import org.springframework.stereotype.Component
import org.springframework.web.filter.OncePerRequestFilter

@Component
class JwtDebugFilter : OncePerRequestFilter() {

    private val log = LoggerFactory.getLogger(JwtDebugFilter::class.java)

    override fun doFilterInternal(
        request: HttpServletRequest,
        response: HttpServletResponse,
        filterChain: FilterChain
    ) {
        val auth = request.getHeader("Authorization")
        log.info("Authorization header received: {}", auth)
        filterChain.doFilter(request, response)
    }
}