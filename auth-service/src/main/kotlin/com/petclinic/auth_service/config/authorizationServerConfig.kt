package com.petclinic.auth_service.config

import com.nimbusds.jose.jwk.JWKSet
import com.nimbusds.jose.jwk.RSAKey
import com.nimbusds.jose.jwk.source.JWKSource
import com.nimbusds.jose.proc.SecurityContext
import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.annotation.Order
import org.springframework.security.config.Customizer
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.core.Authentication
import org.springframework.security.core.GrantedAuthority
import org.springframework.security.oauth2.core.AuthorizationGrantType
import org.springframework.security.oauth2.core.ClientAuthenticationMethod
import org.springframework.security.oauth2.server.authorization.OAuth2TokenType
import org.springframework.security.oauth2.server.authorization.client.InMemoryRegisteredClientRepository
import org.springframework.security.oauth2.server.authorization.client.RegisteredClient
import org.springframework.security.oauth2.server.authorization.client.RegisteredClientRepository
import org.springframework.security.oauth2.server.authorization.config.annotation.web.configuration.OAuth2AuthorizationServerConfiguration
import org.springframework.security.oauth2.server.authorization.config.annotation.web.configurers.OAuth2AuthorizationServerConfigurer
import org.springframework.security.oauth2.server.authorization.settings.AuthorizationServerSettings
import org.springframework.security.oauth2.server.authorization.settings.ClientSettings
import org.springframework.security.oauth2.server.authorization.token.JwtEncodingContext
import org.springframework.security.oauth2.server.authorization.token.OAuth2TokenCustomizer
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.LoginUrlAuthenticationEntryPoint
import java.security.KeyPairGenerator
import java.security.interfaces.RSAPrivateKey
import java.security.interfaces.RSAPublicKey
import java.util.*

@Configuration
class AuthorizationServerConfig {

    @Bean
    @Order(1)
    fun authorizationServerSecurityFilterChain(http: HttpSecurity): SecurityFilterChain {
        OAuth2AuthorizationServerConfiguration.applyDefaultSecurity(http)

        http
            .exceptionHandling {
                it.authenticationEntryPoint(LoginUrlAuthenticationEntryPoint("/login"))
            }
            .cors { }
            .getConfigurer(OAuth2AuthorizationServerConfigurer::class.java)
            .oidc(Customizer.withDefaults())

        return http.build()
    }

    @Bean
    fun registeredClientRepository(): RegisteredClientRepository {

        val gatewayClient = RegisteredClient.withId(UUID.randomUUID().toString())
            .clientId("gateway-client")
            .clientSecret("{noop}gateway-secret")
            .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
            .authorizationGrantType(AuthorizationGrantType.REFRESH_TOKEN)
            .redirectUri("http://localhost:8080/login/oauth2/code/gateway")
            .scope("read")
            .scope("write")
            .clientSettings(
                ClientSettings.builder()
                    .requireAuthorizationConsent(false)
                    .requireProofKey(false)
                    .build()
            )

            .build()

        val swaggerClient = RegisteredClient.withId(UUID.randomUUID().toString())
            .clientId("swagger-client")
            .clientAuthenticationMethod(ClientAuthenticationMethod.NONE)
            .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
            .authorizationGrantType(AuthorizationGrantType.REFRESH_TOKEN)
            .redirectUri("http://localhost:8081/swagger-ui/oauth2-redirect.html")
            .redirectUri("http://localhost:8082/swagger-ui/oauth2-redirect.html")
            .redirectUri("http://localhost:8083/swagger-ui/oauth2-redirect.html")
            .redirectUri("http://localhost:8080/webjars/swagger-ui/oauth2-redirect.html")

            .scope("read")
            .scope("write")
            .clientSettings(
                ClientSettings.builder()
                    .requireProofKey(true)  // Enable PKCE
                    .build()
            )
            .build()

        val frontendClient = RegisteredClient.withId(UUID.randomUUID().toString())
            .clientId("frontend-client")
            .clientAuthenticationMethod(ClientAuthenticationMethod.NONE)
            .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
            .authorizationGrantType(AuthorizationGrantType.REFRESH_TOKEN)
            .redirectUri("http://localhost:3000/oauth/callback")
            .scope("read")
            .scope("write")
            .clientSettings(
                ClientSettings.builder()
                    .requireProofKey(true) // PKCE REQUIRED
                    .requireAuthorizationConsent(false)
                    .build()
            )
            .build()

        return InMemoryRegisteredClientRepository(gatewayClient, swaggerClient, frontendClient)
    }

    @Bean
    fun jwkSource(): JWKSource<SecurityContext> {
        val keyPair = KeyPairGenerator.getInstance("RSA").apply { initialize(2048) }.generateKeyPair()

        val rsaKey = RSAKey.Builder(keyPair.public as RSAPublicKey)
            .privateKey(keyPair.private as RSAPrivateKey)
            .keyID(UUID.randomUUID().toString())
            .build()

        return JWKSource { _, _ ->
            JWKSet(rsaKey).keys
        }
    }

    @Bean
    fun authorizationServerSettings(
        @Value("\${oauth2.issuer}") issuer: String
    ): AuthorizationServerSettings =
        AuthorizationServerSettings.builder()
            .issuer(issuer)
            .build()

    @Bean
    fun tokenCustomizer(): OAuth2TokenCustomizer<JwtEncodingContext> {
        return OAuth2TokenCustomizer<JwtEncodingContext> { context ->
            if (context.tokenType.value == OAuth2TokenType.ACCESS_TOKEN.value) {
                // Get the principal from the context's authentication
                val authentication: Authentication? = context.getPrincipal()

                if (authentication != null) {
                    val authorities = authentication.authorities
                        .map { authority: GrantedAuthority -> authority.authority }
                        .filter { authority -> authority.startsWith("ROLE_") }
                        .map { authority -> authority.removePrefix("ROLE_") }

                    context.claims.claim("roles", authorities)
                }
            }
        }
    }
}