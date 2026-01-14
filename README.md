# 🐾 PetClinic Microservices Application

A full‑stack **Spring Boot microservices** implementation inspired by the classic Spring PetClinic project. This application demonstrates a modern, scalable architecture with independently deployable services, centralized routing, authentication, and a React‑based frontend.

---

## 🚀 Project Overview

The PetClinic Microservices project is designed to showcase **real‑world backend architecture patterns** using Spring Boot. The monolithic PetClinic domain is decomposed into multiple services, each responsible for a specific business capability. A frontend application consumes these services through an API Gateway, providing a complete end‑to‑end system.

---

## 🧱 Architecture

The system follows a **microservices architecture**:

* **API Gateway** – Central entry point for all client requests
* **Auth Service** – Handles authentication and authorization
* **Owners Service** – Manages pet owners data
* **Pets Service** – Manages pets and related information
* **Visits Service** – Manages veterinary visits
* **Frontend UI** – Web interface for interacting with the system

Each backend service is independently deployable and communicates via REST APIs.

---

## 🛠️ Tech Stack

### Backend

* **Spring Boot** (Microservices)
* **Kotlin**
* **Spring Web (REST APIs)**
* **Spring Security** (Authentication & Authorization)
* **JPA / Hibernate**
* **PostgreSql** (per service)

### Frontend

* **React**
* **TypeScript**
* **REST API Integration**

### Infrastructure & Tooling

* **API Gateway** (Spring‑based)
* **
* **Maven**

---

## ✨ Features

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
* Containerized with Docker
* CI/CD pipeline
* Enhanced frontend UX

---

## 📄 License

This project is for learning and demonstration purposes.

---

⭐ If you find this project useful, feel free to star the repository!
