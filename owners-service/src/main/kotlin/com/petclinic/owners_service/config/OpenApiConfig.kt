package com.petclinic.owners_service.config


import io.swagger.v3.oas.models.OpenAPI
import io.swagger.v3.oas.models.Components
import io.swagger.v3.oas.models.security.SecurityRequirement
import io.swagger.v3.oas.models.security.SecurityScheme
import io.swagger.v3.oas.models.security.OAuthFlows
import io.swagger.v3.oas.models.security.OAuthFlow
import io.swagger.v3.oas.models.security.Scopes
import io.swagger.v3.oas.models.servers.Server
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration
class OpenApiConfig {

    @Bean
    fun openAPI(): OpenAPI {
        return OpenAPI()
            // ✅ THIS IS THE CRITICAL PART
            .servers(
                listOf(
                    Server().url("http://localhost:8080")
                )
            )

            // 🔐 Security
            .components(
                Components().addSecuritySchemes(
                    "oauth2",
                    SecurityScheme()
                        .type(SecurityScheme.Type.OAUTH2)
                        .flows(
                            OAuthFlows().authorizationCode(
                                OAuthFlow()
                                    .authorizationUrl("http://localhost:8084/oauth2/authorize")
                                    .tokenUrl("http://localhost:8084/oauth2/token")
                                    .scopes(
                                        Scopes()
                                            .addString("read", "read access")
                                            .addString("write", "write access")
                                    )
                            )
                        )
                )
            )
            .addSecurityItem(SecurityRequirement().addList("oauth2"))
    }

}