# PetClinic Docker Infrastructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Containerize the PetClinic stack with a single Postgres container (3 databases), Eureka service discovery, Spring Cloud Config (config files in a `config/` folder served via native profile), and nginx reverse proxy — plus fix the blocking bugs (VisitDto mismatch, aggregation service names, token-logging leaks, secrets in git).

**Architecture:** 9 containers on one Docker network. Browser reaches everything through nginx (`:3000`) which proxies to gateway/auth internally; gateway (`:8080` also host-exposed for swagger/curl) discovers `owners`/`pets`/`visits` via Eureka using `lb://` routes; all services pull config from Config Server and register with Eureka; one Postgres holds `ownersdb`/`petsdb`/`visitsdb`.

**Tech Stack:** Spring Boot 3.2.5, Kotlin 1.9.x, Java 21, Spring Cloud 2023.0.0 (Eureka, Config, Gateway, LoadBalancer), PostgreSQL 16, nginx alpine, React 19 / CRA, docker-compose.

## Global Constraints

- Spring Boot parent `3.2.5`, `java.version=21`, Kotlin `1.9.x` everywhere; Spring Cloud BOM `2023.0.0`.
- Kotlin source layout: `src/main/kotlin`, `src/test/kotlin`; maven build via wrapper (`./mvnw`) locally, plain `mvn` inside Docker.
- DB password must NOT appear in committed files → `.env` (gitignored) + `${DB_PASSWORD}` in config/compose.
- No committed secrets, `.idea/`, `target/`, `node_modules/`, `.env`.
- Services keep `spring.sql.init.mode=always`; `schema.sql`/`data.sql` unchanged.
- Token validation switches from `issuer-uri` to `jwk-set-uri` (no `iss` claim enforcement).

---

### Task 1: Repo hygiene (`.gitignore`, `.env`, config folder)

**Files:**
- Create: `.gitignore` (repo root)
- Create: `.env`
- Create: `config/` folder (empty placeholder to be filled in Task 3)

**Interfaces:**
- Produces: `.env` with `DB_PASSWORD` used by Task 9 compose; `config/` consumed by Task 3.

- [ ] **Step 1: Create root `.gitignore`**

```gitignore
.idea/
*.iml
**/target/
node_modules/
.env
*.log
```

- [ ] **Step 2: Create `.env`**

```dotenv
POSTGRES_USER=postgres
DB_PASSWORD=chadmany20
```

- [ ] **Step 3: Create `config/` dir**

```bash
mkdir config
```

- [ ] **Step 4: Verify tracked IDE files are ignored**

Run: `git check-ignore .idea/compiler.xml .env`
Expected: both paths listed.

- [ ] **Step 5: Commit**

```bash
git add .gitignore .env config
git commit -m "chore: add root gitignore, env template, config dir"
```

---

### Task 2: Eureka Server module

**Files:**
- Create: `eureka-server/pom.xml`
- Create: `eureka-server/src/main/kotlin/com/petclinic/eureka_server/EurekaServerApplication.kt`
- Create: `eureka-server/src/main/resources/application.properties`
- Create: `eureka-server/Dockerfile`

**Interfaces:**
- Produces: container `eureka-server` on port 8761; services register at `http://eureka-server:8761/eureka`.

- [ ] **Step 1: Write `pom.xml`** (copy owners-service pattern; swap deps)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.5</version>
        <relativePath/>
    </parent>
    <groupId>com.petclinic</groupId>
    <artifactId>eureka-server</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <properties>
        <java.version>21</java.version>
        <kotlin.version>1.9.23</kotlin.version>
        <spring-cloud.version>2023.0.0</spring-cloud.version>
    </properties>
    <dependencies>
        <dependency>
            <groupId>org.springframework.cloud</groupId>
            <artifactId>spring-cloud-starter-netflix-eureka-server</artifactId>
        </dependency>
        <dependency>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-reflect</artifactId>
        </dependency>
        <dependency>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-stdlib</artifactId>
        </dependency>
        <dependency>
            <groupId>com.fasterxml.jackson.module</groupId>
            <artifactId>jackson-module-kotlin</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>
    <dependencyManagement>
        <dependencies>
            <dependency>
                <groupId>org.springframework.cloud</groupId>
                <artifactId>spring-cloud-dependencies</artifactId>
                <version>${spring-cloud.version}</version>
                <type>pom</type>
                <scope>import</scope>
            </dependency>
        </dependencies>
    </dependencyManagement>
    <build>
        <sourceDirectory>${project.basedir}/src/main/kotlin</sourceDirectory>
        <plugins>
            <plugin><groupId>org.springframework.boot</groupId><artifactId>spring-boot-maven-plugin</artifactId></plugin>
            <plugin>
                <groupId>org.jetbrains.kotlin</groupId>
                <artifactId>kotlin-maven-plugin</artifactId>
                <version>${kotlin.version}</version>
                <configuration><compilerPlugins><plugin>spring</plugin></compilerPlugins></configuration>
                <dependencies>
                    <dependency><groupId>org.jetbrains.kotlin</groupId><artifactId>kotlin-maven-allopen</artifactId><version>${kotlin.version}</version></dependency>
                </dependencies>
            </plugin>
        </plugins>
    </build>
</project>
```

- [ ] **Step 2: Write the app class**

```kotlin
package com.petclinic.eureka_server

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer

@SpringBootApplication
@EnableEurekaServer
class EurekaServerApplication

fun main(args: Array<String>) {
    runApplication<EurekaServerApplication>(*args)
}
```

- [ ] **Step 3: Write `application.properties`**

```properties
spring.application.name=eureka-server
server.port=8761
eureka.client.register-with-eureka=false
eureka.client.fetch-registry=false
eureka.server.wait-time-in-ms-when-sync-empty=0
spring.config.import=optional:configserver:http://config-server:8888
```

- [ ] **Step 4: Write `Dockerfile`**

```dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -q -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8761
ENTRYPOINT ["java", "-jar", "app.jar"]
```

- [ ] **Step 5: Verify it builds**

Run: `cd eureka-server && ./mvnw -q -DskipTests package`
Expected: BUILD SUCCESS, `target/eureka-server-0.0.1-SNAPSHOT.jar` exists.

- [ ] **Step 6: Commit**

```bash
git add eureka-server
git commit -m "feat: add eureka server"
```

---

### Task 3: Config Server module + `config/` git files

**Files:**
- Create: `config-server/pom.xml`, `config-server/src/main/kotlin/com/petclinic/config_server/ConfigServerApplication.kt`, `config-server/src/main/resources/application.properties`, `config-server/Dockerfile`
- Create: `config/application.yml`, `config/owners-service.yml`, `config/pets-service.yml`, `config/visits-service.yml`, `config/auth-service.yml`, `config/api-gateway.yml`, `config/eureka-server.yml`

**Interfaces:**
- Consumes: `config/` from Task 1; DB env `DB_PASSWORD`.
- Produces: per-service config consumed by all services via `spring.config.import=optional:configserver:http://config-server:8888`.

- [ ] **Step 1: Write `config-server/pom.xml`** (same as Task 2 but dependency `org.springframework.cloud:spring-cloud-config-server`; port 8888)

- [ ] **Step 2: Write app class**

```kotlin
package com.petclinic.config_server

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.cloud.config.server.EnableConfigServer

@SpringBootApplication
@EnableConfigServer
class ConfigServerApplication

fun main(args: Array<String>) {
    runApplication<ConfigServerApplication>(*args)
}
```

- [ ] **Step 3: Write `config-server/src/main/resources/application.properties`**

```properties
spring.application.name=config-server
server.port=8888
spring.profiles.active=native
spring.cloud.config.server.native.search-locations=file:///config
```

> Decision (2026-08-13): use the **native profile** instead of the git backend. A `file:` git URI requires the folder to be a real git repo (JGit clones/checks out), but we mount a plain `config/` folder. Native profile reads the yml files directly from the mounted folder; the config files remain committed in the main repo, so they are still versioned in git.

- [ ] **Step 4: Write `config-server/Dockerfile`** (same multi-stage as Task 2, `EXPOSE 8888`, mounts handled in compose)

- [ ] **Step 5: Write `config/application.yml`** (shared defaults)

```yaml
spring:
  sql:
    init:
      mode: always
  jpa:
    hibernate:
      ddl-auto: none
    show-sql: true

eureka:
  instance:
    prefer-ip-address: true
  client:
    service-url:
      defaultZone: http://eureka-server:8761/eureka
```

- [ ] **Step 6: Write the three DB-service configs**

`config/owners-service.yml`:
```yaml
spring:
  application:
    name: owners-service
  datasource:
    url: jdbc:postgresql://postgres:5432/ownersdb
    username: ${POSTGRES_USER}
    password: ${DB_PASSWORD}
  security:
    oauth2:
      resourceserver:
        jwt:
          jwk-set-uri: http://auth-service:8084/oauth2/jwks
server:
  port: 8081
```

`config/pets-service.yml` (same but `petsdb`, port 8082) and `config/visits-service.yml` (same but `visitsdb`, port 8083).

- [ ] **Step 7: Write `config/auth-service.yml`**

```yaml
spring:
  application:
    name: auth-service
server:
  port: 8084
oauth2:
  issuer: http://localhost:3000
```

- [ ] **Step 8: Write `config/api-gateway.yml`** (Eureka-based routes replace the hardcoded `application.properties`)

```yaml
spring:
  application:
    name: api-gateway
  cloud:
    gateway:
      routes:
        - id: owners-docs
          uri: http://owners-service:8081
          predicates: [ "Path=/owners/v3/api-docs/**" ]
          filters: [ "RewritePath=/owners/v3/api-docs/(?<segment>/?.*), /v3/api-docs/${segment}" ]
        - id: owners-service
          uri: lb://owners-service
          predicates: [ "Path=/owners/**" ]
          filters: [ "TokenRelay" ]
        - id: pets-docs
          uri: http://pets-service:8082
          predicates: [ "Path=/pets/v3/api-docs/**" ]
          filters: [ "RewritePath=/pets/v3/api-docs/(?<segment>/?.*), /v3/api-docs/${segment}" ]
        - id: pets-service
          uri: lb://pets-service
          predicates: [ "Path=/pets,/pets/**" ]
          filters: [ "TokenRelay" ]
        - id: visits-docs
          uri: http://visits-service:8083
          predicates: [ "Path=/visits/v3/api-docs/**" ]
          filters: [ "RewritePath=/visits/v3/api-docs/(?<segment>/?.*), /v3/api-docs/${segment}" ]
        - id: visits-service
          uri: lb://visits-service
          predicates: [ "Path=/visits,/visits/**" ]
          filters: [ "TokenRelay" ]
        - id: owners-health
          uri: http://owners-service:8081
          predicates: [ "Path=/health/owners" ]
          filters: [ "SetPath=/actuator/health" ]
        - id: pets-health
          uri: http://pets-service:8082
          predicates: [ "Path=/health/pets" ]
          filters: [ "SetPath=/actuator/health" ]
        - id: visits-health
          uri: http://visits-service:8083
          predicates: [ "Path=/health/visits" ]
          filters: [ "SetPath=/actuator/health" ]
  security:
    oauth2:
      resourceserver:
        jwt:
          jwk-set-uri: http://auth-service:8084/oauth2/jwks
server:
  port: 8080
```

- [ ] **Step 9: Write `config/eureka-server.yml`**

```yaml
spring:
  application:
    name: eureka-server
eureka:
  client:
    register-with-eureka: false
    fetch-registry: false
server:
  port: 8761
```

- [ ] **Step 10: Build config-server**

Run: `cd config-server && ./mvnw -q -DskipTests package`
Expected: BUILD SUCCESS.

- [ ] **Step 11: Commit**

```bash
git add config-server config
git commit -m "feat: add config server with per-service git config"
```

---

### Task 4: Register services with Eureka + pull config

**Files:**
- Modify: `owners-service/pom.xml`, `pets-service/pom.xml`, `visits-service/pom.xml`, `auth-service/pom.xml`, `api-gateway/pom.xml` (add eureka-client + loadbalancer deps)
- Modify: each service's `src/main/resources/application.properties` (add `spring.config.import`, switch issuer-uri→jwk-set-uri)

**Interfaces:**
- Consumes: `config/*.yml` from Task 3, eureka from Task 2.
- Produces: services that register with Eureka and fetch config — prerequisites for Tasks 6 & 9.

- [ ] **Step 1: Add dependency to each Spring service `pom.xml`** (owners, pets, visits, auth, gateway)

Add to `<dependencies>` (owners/pets/visits already have `dependencyManagement`? No — only api-gateway has it. Add `dependencyManagement` for Spring Cloud BOM `2023.0.0` to owners/pets/visits/auth too):

```xml
<dependency>
    <groupId>org.springframework.cloud</groupId>
    <artifactId>spring-cloud-starter-config</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.cloud</groupId>
    <artifactId>spring-cloud-starter-netflix-eureka-client</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.cloud</groupId>
    <artifactId>spring-cloud-starter-loadbalancer</artifactId>
</dependency>
```

> Deviation (2026-08-13): added `spring-cloud-starter-config`. Verified empirically (eureka-server) that `spring.config.import=optional:configserver:...` is *silently ignored* when the config-client resolver is absent — services would never pull config from the config server. This dependency makes Task 3's config (DB urls, jwk-set-uri, gateway routes) actually take effect.

And for owners/pets/visits/auth, add this block after `<properties>`:

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.cloud</groupId>
            <artifactId>spring-cloud-dependencies</artifactId>
            <version>2023.0.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>
```

(The gateway `pom.xml` already has the BOM; add the two deps there too.)

- [ ] **Step 2: Update each service's `application.properties`**

For `owners-service`/`pets-service`/`visits-service`:
1. Replace the hardcoded password `spring.datasource.password=chadmany20` with an env placeholder `spring.datasource.password=${DB_PASSWORD}` (config server overrides url/username/password in Docker; the placeholder keeps local dev working without committing the secret — acceptance criterion line 16 "No committed secrets").
2. Replace:
```properties
spring.security.oauth2.resourceserver.jwt.issuer-uri=http://localhost:8084
```
with:
```properties
spring.security.oauth2.resourceserver.jwt.jwk-set-uri=http://localhost:8084/oauth2/jwks
spring.config.import=optional:configserver:http://config-server:8888
```

For `auth-service/src/main/resources/application.properties` (currently just name+port):
```properties
spring.application.name=auth-service
server.port=8084
spring.config.import=optional:configserver:http://config-server:8888
oauth2.issuer=http://localhost:8084
```

- [ ] **Step 3: Update gateway `api-gateway/src/main/resources/application.properties`**

Remove the hardcoded `spring.cloud.gateway.routes[...]` block (now in Config Server) but keep app name + port + config import:
```properties
server.port=8080
spring.application.name=api-gateway
spring.config.import=optional:configserver:http://config-server:8888
```

- [ ] **Step 4: Verify compilation**

Run in each service dir: `./mvnw -q -DskipTests compile`
Expected: BUILD SUCCESS for all 5.

- [ ] **Step 5: Commit**

```bash
git add owners-service pets-service visits-service auth-service api-gateway
git commit -m "feat: register services with eureka and pull config from config server"
```

---

### Task 5: Auth issuer configurable + gateway aggregation fixes + token-logging removal

**Files:**
- Modify: `auth-service/.../authorizationServerConfig.kt` (issuer from property)
- Modify: `api-gateway/.../security/securityConfig.kt` (jwkSetUri from property)
- Modify: `api-gateway/.../dto/VisitDto.kt` (date→visitDate)
- Modify: `api-gateway/.../controller/OwnerAggregationController.kt`, `PetAggregationController.kt` (service-name URIs)
- Modify: `api-gateway/.../config/WebClientConfig.kt` (`@LoadBalanced`)
- Delete: `api-gateway/.../service/OwnerAggregationService.kt`, `dto/OwnerWithPetsAndVisits.kt`
- Delete: `owners-service/.../security/JwtDebugFilter.kt`
- Modify: `api-gateway/.../filter/LoggingGlobalFilter.kt` (remove AuthHeaderDebugFilter + OutgoingAuthDebugFilter)

**Interfaces:**
- Consumes: `oauth2.issuer` and `jwk-set-uri` from config (Task 3); eureka (Task 2).
- Produces: correct aggregation DTOs + discovery-based calls used by Task 8 frontend; no token logging.

- [ ] **Step 1: Configurable issuer in `authorizationServerConfig.kt`**

Replace `AuthorizationServerSettings.builder().issuer("http://localhost:8084")` with:

```kotlin
@Bean
fun authorizationServerSettings(
    @Value("\${oauth2.issuer}") issuer: String
): AuthorizationServerSettings =
    AuthorizationServerSettings.builder()
        .issuer(issuer)
        .build()
```

Add imports `org.springframework.beans.factory.annotation.Value`.

- [ ] **Step 2: Configurable jwkSetUri in gateway `securityConfig.kt`**

```kotlin
@Configuration
@EnableWebFluxSecurity
class SecurityConfig {

    @Value("\${spring.security.oauth2.resourceserver.jwt.jwk-set-uri}")
    private lateinit var jwkSetUri: String

    ...
            .oauth2ResourceServer { oauth2 ->
                oauth2.jwt { jwt ->
                    jwt.jwkSetUri(jwkSetUri)
                }
            }
```

- [ ] **Step 3: Fix `VisitDto.kt`**

```kotlin
data class VisitDto(
    val id: Long,
    val petId: Long,
    val visitDate: LocalDate,
    val description: String
)
```

- [ ] **Step 4: `@LoadBalanced` WebClient**

In `WebClientConfig.kt`, annotate the bean and import:

```kotlin
import org.springframework.cloud.client.loadbalancer.LoadBalanced
...
    @Bean
    @LoadBalanced
    fun webClient(): WebClient {
        val oauth = ServerBearerExchangeFilterFunction()
        return WebClient.builder()
            .filter(oauth)
            .build()
    }
```

- [ ] **Step 5: Service-name URIs in `OwnerAggregationController.kt`**

Replace all hardcoded URLs:
- `http://localhost:8081/owners/{id}` → `http://owners-service/owners/{id}`
- `http://localhost:8082/pets?ownerId={ownerId}` → `http://pets-service/pets?ownerId={ownerId}`

- [ ] **Step 6: Service-name URIs in `PetAggregationController.kt`**

- `http://localhost:8082/pets/{id}` → `http://pets-service/pets/{id}`
- `http://localhost:8081/owners/{id}` → `http://owners-service/owners/{id}`
- `http://localhost:8083/visits?petId={petId}` → `http://visits-service/visits?petId={petId}`

- [ ] **Step 7: Delete dead/broken files**

```bash
git rm api-gateway/src/main/kotlin/com/petclinic/api_gateway/service/OwnerAggregationService.kt
git rm api-gateway/src/main/kotlin/com/petclinic/api_gateway/dto/OwnerWithPetsAndVisits.kt
git rm owners-service/src/main/kotlin/com/petclinic/owners_service/security/JwtDebugFilter.kt
```

- [ ] **Step 8: Remove token-logging debug filters from `LoggingGlobalFilter.kt`**

Delete the `AuthHeaderDebugFilter` and `OutgoingAuthDebugFilter` classes (lines 51-79); keep `LoggingGlobalFilter` and its `@Component`/imports.

- [ ] **Step 9: Verify compilation**

Run in api-gateway and auth-service and owners-service: `./mvnw -q -DskipTests compile`
Expected: BUILD SUCCESS.

- [ ] **Step 10: Commit**

```bash
git add api-gateway auth-service owners-service
git commit -m "fix: discovery-based aggregation, configurable issuer/jwk, remove token logging"
```

---

### Task 6: Dockerfiles for the 5 existing services

**Files:**
- Create: `owners-service/Dockerfile`, `pets-service/Dockerfile`, `visits-service/Dockerfile`, `auth-service/Dockerfile`, `api-gateway/Dockerfile`

**Interfaces:**
- Consumes: built jars.
- Produces: images consumed by compose (Task 9).

- [ ] **Step 1: Write the Dockerfiles** (identical shape; change `EXPOSE` port per service)

`owners-service/Dockerfile`:
```dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -q -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]
```

Repeat for pets (8082), visits (8083), auth (8084), gateway (8080).

- [ ] **Step 2: Verify each builds**

Run in each dir: `docker build -t <svc>-test .` (or skip; compose build in Task 9 will validate). Minimal: ensure `./mvnw -q -DskipTests package` succeeds in each.

- [ ] **Step 3: Commit**

```bash
git add owners-service/Dockerfile pets-service/Dockerfile visits-service/Dockerfile auth-service/Dockerfile api-gateway/Dockerfile
git commit -m "feat: add dockerfiles for all spring services"
```

---

### Task 7: Frontend containerization + nginx proxy + relative URLs

**Files:**
- Create: `petclinic-ui/Dockerfile`, `petclinic-ui/nginx.conf`
- Modify: `petclinic-ui/src/auth/oauthConfig.ts` (relative URLs)
- Modify: `petclinic-ui/src/api/apiClient.ts` (relative base)
- Modify: `petclinic-ui/src/forms/OwnerForm.tsx`, `PetForm.tsx`, `VisitForm.tsx` (relative URLs)

**Interfaces:**
- Consumes: gateway `:8080`, auth `:8084` (internal).
- Produces: `localhost:3000` serving the SPA + proxying all API/OAuth traffic.

- [ ] **Step 1: Update `oauthConfig.ts`**

```ts
export const oauthConfig = {
  clientId: "frontend-client",
  authorizeUrl: "/oauth2/authorize",
  tokenUrl: "/oauth2/token",
  redirectUri: "http://localhost:3000/oauth/callback",
  scopes: ["read", "write"],
};
```

- [ ] **Step 2: Update `apiClient.ts`**

```ts
const GATEWAY_BASE_URL = "";
```

- [ ] **Step 3: Update form URLs** — in `OwnerForm.tsx`:
```ts
const url = owner ? `/owners/${owner.id}` : "/owners";
```
In `PetForm.tsx`:
```ts
const url = pet ? `/pets/${pet.id}` : "/pets";
```
In `VisitForm.tsx`:
```ts
const url = visit ? `/visits/${visit.id}` : "/visits";
```

- [ ] **Step 4: Write `petclinic-ui/Dockerfile`**

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
```

- [ ] **Step 5: Write `petclinic-ui/nginx.conf`**

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /owners {
        proxy_pass http://api-gateway:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    location /pets {
        proxy_pass http://api-gateway:8080;
        proxy_set_header Host $host;
    }
    location /visits {
        proxy_pass http://api-gateway:8080;
        proxy_set_header Host $host;
    }
    location /api {
        proxy_pass http://api-gateway:8080;
        proxy_set_header Host $host;
    }
    location /oauth2 {
        proxy_pass http://auth-service:8084;
        proxy_set_header Host $host;
    }
    location /login {
        proxy_pass http://auth-service:8084;
        proxy_set_header Host $host;
    }
    location ~ ^/(\.well-known|swagger-ui|v3/api-docs) {
        proxy_pass http://api-gateway:8080;
        proxy_set_header Host $host;
    }
}
```

- [ ] **Step 6: Verify frontend builds**

Run: `cd petclinic-ui && npm run build`
Expected: build succeeds with no TS errors.

- [ ] **Step 7: Commit**

```bash
git add petclinic-ui
git commit -m "feat: containerize frontend with nginx reverse proxy"
```

---

### Task 8: Root `docker-compose.yml`

**Files:**
- Create: `docker-compose.yml`

**Interfaces:**
- Consumes: all images + `.env`.
- Produces: the full runnable stack; single `docker compose up` entry point.

- [ ] **Step 1: Write `docker-compose.yml`**

```yaml
services:
  postgres:
    image: postgres:16-alpine
    container_name: petclinic-postgres
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres-data:/var/lib/postgresql/data
      - ./postgres-init:/docker-entrypoint-initdb.d:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER}"]
      interval: 5s
      timeout: 5s
      retries: 10

  eureka-server:
    build: ./eureka-server
    container_name: petclinic-eureka
    ports:
      - "8761:8761"
    depends_on:
      - config-server

  config-server:
    build: ./config-server
    container_name: petclinic-config
    ports:
      - "8888:8888"
    volumes:
      - ./config:/config:ro

  auth-service:
    build: ./auth-service
    container_name: petclinic-auth
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      - config-server
      - eureka-server

  owners-service:
    build: ./owners-service
    container_name: petclinic-owners
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      postgres:
        condition: service_healthy
      config-server:
        condition: service_started
      eureka-server:
        condition: service_started

  pets-service:
    build: ./pets-service
    container_name: petclinic-pets
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      postgres:
        condition: service_healthy
      config-server:
        condition: service_started
      eureka-server:
        condition: service_started

  visits-service:
    build: ./visits-service
    container_name: petclinic-visits
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      DB_PASSWORD: ${DB_PASSWORD}
    depends_on:
      postgres:
        condition: service_healthy
      config-server:
        condition: service_started
      eureka-server:
        condition: service_started

  api-gateway:
    build: ./api-gateway
    container_name: petclinic-gateway
    ports:
      - "8080:8080"
    depends_on:
      - eureka-server
      - owners-service
      - pets-service
      - visits-service

  petclinic-ui:
    build: ./petclinic-ui
    container_name: petclinic-ui
    ports:
      - "3000:80"
    depends_on:
      - api-gateway
      - auth-service

volumes:
  postgres-data:
```

- [ ] **Step 2: Create `postgres-init/init-dbs.sql`**

```sql
CREATE DATABASE ownersdb;
CREATE DATABASE petsdb;
CREATE DATABASE visitsdb;
```

- [ ] **Step 3: Commit**

```bash
git add docker-compose.yml postgres-init
git commit -m "feat: add docker-compose orchestration"
```

---

### Task 9: Smoke-test the full stack

**Files:** none (verification only).

- [ ] **Step 1: Build + start**

Run: `docker compose up --build -d`
Expected: all 9 containers start, exit code 0. Check `docker compose ps` — all `Up`.

- [ ] **Step 2: Check DBs were created**

Run: `docker compose exec postgres psql -U postgres -c "\l"`
Expected: `ownersdb`, `petsdb`, `visitsdb` present.

- [ ] **Step 3: Check Eureka registrations**

Open `http://localhost:8761` → instances list contains `AUTH-SERVICE`, `OWNERS-SERVICE`, `PETS-SERVICE`, `VISITS-SERVICE`, `API-GATEWAY`.

- [ ] **Step 4: Check Config Server**

Run: `curl http://localhost:8888/owners-service/default`
Expected: JSON with the owners-service config.

- [ ] **Step 5: Check gateway health proxies**

Run: `curl http://localhost:8080/health/owners`, `/health/pets`, `/health/visits`
Expected: each returns `{"status":"UP"}`.

- [ ] **Step 6: Full auth + CRUD flow via UI**

Browser → `http://localhost:3000` → Login with OAuth → `reception/receppw` → Owners list loads (seeded data) → open an owner → add a pet → open pet details → verify **visit dates render** (not "undefined") → add a visit → edit/delete.

- [ ] **Step 7: Verify no token leaks in logs**

Run: `docker compose logs | grep -i authorization`
Expected: no `Authorization` header values printed.

- [ ] **Step 8: Verify local dev still works (regression)**

Run `owners-service` etc. from IDE against local Postgres + local auth — unchanged endpoints respond.

---

## Self-review notes

- **Spec coverage:** Eureka ✓ (Task 2), Config Server git ✓ (Task 3), single Postgres/3 DBs ✓ (Task 8), nginx proxy ✓ (Task 7), all critical fixes ✓ (Task 5), secrets out of git ✓ (Task 1). README "future improvements" for discovery/config/docker are now implemented; a follow-up can update the README.
- **Placeholders:** none; all config/Dockerfile/code inline.
- **Type consistency:** `jwk-set-uri` property name matches across config, application.properties, and gateway `securityConfig.kt`; `visitDate` consistent in `VisitDto`, config, and frontend type; service names (`owners-service`, etc.) consistent between config YAML route URIs and aggregation controller calls.
