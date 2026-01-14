# 🐾 PetClinic Microservices Application

A full‑stack **Spring Boot microservices** implementation inspired by the classic Spring PetClinic project. This application demonstrates a modern, scalable architecture with independently deployable services, centralized routing, authentication, and a React‑based frontend.

---

## 🚀 Project Overview

The PetClinic Microservices project is designed to showcase **real‑world backend architecture patterns** using Spring Boot. The monolithic PetClinic domain is decomposed into multiple services, each responsible for a specific business capability. A frontend application consumes these services through an API Gateway – centralized Swagger/OpenAPI documentation for routed endpoints

---

## 📘 API Documentation (Swagger)

Each service exposes interactive API documentation using **Swagger UI (OpenAPI 3)**, allowing easy testing and exploration of endpoints.

### OAuth2 Security Integration

Swagger UI is secured using **OAuth2 with PKCE (Proof Key for Code Exchange)**. Authentication is performed via the **Swagger OAuth2 client** (swagger-client), enabling users to log in securely and obtain access tokens without exposing client secrets.

This setup allows developers to authenticate through the OAuth authorization flow directly from Swagger UI and test protected endpoints in a secure, production‑like manner.

### Swagger URLs (default ports)

* **Owners Service**: `http://localhost:8081/swagger-ui/index.html`
* **Pets Service**: `http://localhost:8082/swagger-ui/index.html`
* **Visits Service**: `http://localhost:8083/swagger-ui/index.html`
* **API Gateway**: `http://localhost:8080/swagger-ui.html`

## 🔐 Authentication & Authorization

The Auth Service uses in-memory users for development and demonstration purposes.

| Username  | Password | Role      |
| --------- | -------- | --------- |
| admin     | adminpw  | ADMIN     |
| vet       | vetpw    | VET       |
| reception | receppw  | RECEPTION |

Each role has different capabilities and access levels across the system.
You may authenticate using any of these users depending on the functionality you want to test.

This setup simplifies local development while still demonstrating:

* Role-Based Access Control (RBAC)

* OAuth2 Authorization Code flow with PKCE

* Secured Swagger UI using the Swagger OAuth2 client

---

* Modular microservices with clear domain boundaries
* Centralized API Gateway for routing and security
* Authentication service for user login and role management
* Full CRUD operations for Owners, Pets, and Visits
* React + TypeScript frontend consuming backend APIs
* Clean separation between frontend and backend layers

---

## ▶️ Running the Project (High‑Level)

1. Start backend services individually (Auth service, owners service, pets service, visits service)
2. Start the API Gateway
3. Run the frontend application
4. Access the application via the frontend UI in your browser

> Detailed setup instructions can be added as the project evolves.

---

## 🎯 Learning Goals & Purpose

This project was built to:

* Practice **microservices architecture** with Spring Boot
* Apply **service separation and API gateway patterns**
* Integrate **authentication** into a distributed system
* Build a **full‑stack application** with React and TypeScript
* Simulate a **production‑style backend system**

---

## 📌 Future Improvements

* Service discovery (e.g., Eureka / Consul)
* Centralized configuration (Spring Cloud Config)
* Containerizing with Docker
* CI/CD pipeline
* Enhanced frontend UX

---

## 📄 License

This project is for learning and demonstration purposes.

---

⭐ If you find this project useful, feel free to star the repository!
