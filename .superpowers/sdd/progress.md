# SDD Progress Ledger

## Task 1: Repo hygiene — DONE (commit d9af7da)
- .gitignore (root) with .idea/, *.iml, **/target/, node_modules/, .env, *.log, .worktrees/
- .env (gitignored) with POSTGRES_USER + DB_PASSWORD
- config/ dir created (native profile target for Task 3)
- Untracked .idea/ from git; verified no secret-named files tracked
- Note: DB_PASSWORD still hardcoded in 3 service application.properties (Task 4 will fix)


## Task 2: Eureka Server — DONE (commit 038eaf0)
- eureka-server module: pom.xml, EurekaServerApplication.kt, application.properties (port 8761), Dockerfile, mvnw wrapper copied from owners-service
- BUILD SUCCESS via ./mvnw; jar 59.9MB; JAVA_HOME=~/.jdks/ms-21.0.9
- Note: spring.config.import present but no config-client dep; harmless with optional: prefix

## Task 3: Config Server — DONE (commit c6e3284)
- config-server module (native profile, port 8888, search-locations file:///config) + Dockerfile
- config/ yml files: application (shared), owners/pets/visits (postgres dbs, jwk-set-uri, ports 8081-8083), auth-service (issuer localhost:3000, 8084), api-gateway (lb routes + TokenRelay, 8080), eureka-server (8761)
- BUILD SUCCESS; jar built; native profile per decision (plain folder, no git backend)

## Task 4: Register with Eureka + pull config — IN PROGRESS
- DEVIATION from plan: must add spring-cloud-starter-config to the 5 services. Verified empirically (eureka-server) that optional:configserver: import without config-client is silently ignored -> services would NOT pull config. Add config-client dep so Task 3 config actually applies (DB urls, jwk-set-uri, gateway routes for Docker).

## Task 4: Register services + pull config — DONE (commit d3f4f2f)
- Added spring-cloud-starter-config + eureka-client + loadbalancer + Spring Cloud BOM 2023.0.0 to all 5 services (config-client was the verified deviation)
- DB services: datasource password -> ${DB_PASSWORD} placeholder; issuer-uri -> jwk-set-uri; config.import added
- auth-service: config.import appended
- api-gateway: application.properties replaced (routes now come from config server)
- BUILD SUCCESS all 5; gateway compiled with 3 pre-existing warnings

## Task 5: Aggregation/issuer/logging fixes — DONE (commit 80ea058)
- auth: issuer now @Value(oAuth2.issuer) from config; local default oauth2.issuer=http://localhost:3000
- gateway securityConfig: jwkSetUri from @Value property; local default added
- VisitDto: date -> visitDate (matches visits-service Visit.visitDate)
- WebClientConfig: @LoadBalanced; aggregation controllers use service-name URIs (owners-service/pets-service/visits-service) with Eureka LB
- Deleted OwnerAggregationService.kt, OwnerWithPetsAndVisits.kt, JwtDebugFilter.kt (token leaks)
- Removed AuthHeaderDebugFilter + OutgoingAuthDebugFilter from LoggingGlobalFilter.kt
- BUILD SUCCESS: auth-service, api-gateway, owners-service compile clean

## Task 6: Dockerfiles — DONE (commit 4dd7907)
- 5 Dockerfiles (owners 8081, pets 8082, visits 8083, auth 8084, gateway 8080); multi-stage maven build -> temurin-21-jre
- Image build deferred to compose (Task 9) since Docker daemon not running

## Task 7: Frontend containerization — DONE (commit 3f0af0f)
- petclinic-ui/Dockerfile (node:20-alpine build -> nginx:alpine) + nginx.conf (SPA + proxy /owners /pets /visits /api -> api-gateway:8080; /oauth2 /login -> auth-service:8084; well-known/swagger -> gateway)
- Relative URLs: oauthConfig authorizeUrl/tokenUrl -> /oauth2/*, apiClient base "", form URLs relative
- Fixed pre-existing package-lock.json mismatch (yaml@2.9.0) with npm install; npm ci + build succeed
- Added petclinic-ui/.dockerignore (node_modules, build)

## Task 8: docker-compose — DONE (commit 364e218)
- Root docker-compose.yml: 9 services, postgres with 3-DB init, ports 8761/8888/8080/3000 exposed
- DEVIATION: hardened depends_on with TCP healthchecks (bash /dev/tcp, JRE lacks curl/wget) + service_healthy conditions — optional: config imports do NOT retry, so services must wait for config-server to actually listen; also added config-server dependency to api-gateway (it needs config for routes)
- postgres-init/init-dbs.sql creates ownersdb/petsdb/visitsdb
