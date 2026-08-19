# 🐾 PetClinic Microservices Application

A full‑stack **Spring Boot microservices** implementation inspired by the classic Spring PetClinic project. This application demonstrates a modern, scalable architecture with independently deployable services, centralized routing, service discovery, centralized configuration, authentication, and a React‑based frontend.

---

## 🚀 Project Overview

The PetClinic Microservices project showcases **real‑world backend architecture patterns** using Spring Boot. The monolithic PetClinic domain is decomposed into multiple services, each responsible for a specific business capability, and everything runs in Docker:

* **API Gateway** – single entry point, route aggregation, and security
* **Eureka Server** – service discovery (services register and resolve each other via `lb://` routes)
* **Config Server** – centralized configuration served to all services
* **Auth Service** – OAuth2 Authorization Server (Authorization Code + PKCE)
* **Owners / Pets / Visits Services** – domain CRUD services, each with its own database
* **PostgreSQL** – single instance with three logical databases (`ownersdb`, `petsdb`, `visitsdb`)
* **React + TypeScript frontend** – served by nginx, which also reverse‑proxies API and OAuth traffic

---

## 🧱 Architecture

```
Browser ──> nginx (:3000) ──┬──> /owners, /pets, /visits, /api ──> API Gateway (:8080)
                            │                                        │  lb://
                            ├──> /oauth2, /login ──────────────────> Auth Service (:8084)
                            └──> /  (React SPA)

API Gateway ──(Eureka)──> owners-service (:8081), pets-service (:8082), visits-service (:8083)
Eureka Server (:8761) · Config Server (:8888) · PostgreSQL (:5432, not host‑exposed)
```

* **9 containers** on a single Docker network
* All services pull config from the **Config Server** and register with **Eureka**
* Services authenticate via **JWT** using the auth service's JWK set
* Only `8761`, `8888`, `8080`, and `3000` are exposed to the host

---

## 🚀 Quick Start (Docker Compose)

### 1. Configure environment

Create a `.env` file in the repository root (use `.env.example` as a template):

```bash
cp .env.example .env
```

| Variable        | Description                        | Example default |
| --------------- | ---------------------------------- | --------------- |
| `POSTGRES_USER` | Postgres superuser for all DBs     | `postgres`      |
| `DB_PASSWORD`   | Password for the Postgres user     | `changeme`      |

> `.env` is gitignored — never commit real credentials. The compose file has sane defaults if `.env` is absent.

### 2. Start the stack

```bash
docker compose up -d --build
```

Wait for healthchecks (Eureka + Config Server must be healthy before the other services boot):

```bash
docker compose ps
```

### 3. Open the application

* **Frontend**: http://localhost:3000 → click **Login with OAuth**
* **Eureka dashboard**: http://localhost:8761
* **Config Server**: http://localhost:8888
* **Gateway health**: http://localhost:8080/health/owners, `/health/pets`, `/health/visits`

### 4. Stop the stack

```bash
docker compose down
```

Add `-v` to also delete the Postgres volume (`docker compose down -v`).

---

## 🔐 Authentication & Authorization

The Auth Service uses in‑memory users for development and demonstration purposes.

| Username  | Password | Role         |
| --------- | -------- | ------------ |
| admin     | adminpw  | ADMIN        |
| vet       | vetpw    | VET          |
| reception | receppw  | RECEPTIONIST |

Each role has different capabilities and access levels across the system.
You may authenticate using any of these users depending on the functionality you want to test.

This setup simplifies local development while still demonstrating:

* Role‑Based Access Control (RBAC)
* OAuth2 Authorization Code flow with PKCE
* JWT access tokens (roles are embedded as a `roles` claim)
* Secured Swagger UI using the Swagger OAuth2 client

---

## 📘 API Documentation (Swagger)

Each service exposes interactive API documentation using **Swagger UI (OpenAPI 3)**.

### OAuth2 Security Integration

Swagger UI is secured using **OAuth2 with PKCE**. Authentication is performed via the **Swagger OAuth2 client** (`swagger-client`), enabling you to log in and obtain access tokens without exposing client secrets.

### Swagger URLs (default ports, when services run standalone)

* **Owners Service**: `http://localhost:8081/swagger-ui/index.html`
* **Pets Service**: `http://localhost:8082/swagger-ui/index.html`
* **Visits Service**: `http://localhost:8083/swagger-ui/index.html`
* **API Gateway**: `http://localhost:8080/swagger-ui.html`

---

## ▶️ Running Without Docker (Individual Services)

1. Start backend services individually (Auth, owners, pets, visits) — each needs its database schema and config
2. Start the API Gateway (registers services in Eureka; points at the Config Server)
3. Run the frontend application
4. Access the application via the frontend UI in your browser

> Docker Compose (above) is the recommended path — it wires up Postgres, config, discovery, and nginx for you.

---

## 🎯 Learning Goals & Purpose

This project was built to:

* Practice **microservices architecture** with Spring Boot
* Apply **service separation, API gateway, service discovery, and centralized config** patterns
* Integrate **authentication** into a distributed system
* Build a **full‑stack application** with React and TypeScript
* Simulate a **production‑style backend system** running in containers

---

## 📌 Future Improvements

* CI/CD pipeline
* Enhanced frontend UX

---

## 📄 License

This project is for learning and demonstration purposes.

---

⭐ If you find this project useful, feel free to star the repository!
