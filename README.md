# 🛒 Full-Stack E-Commerce Application

A modern, full-stack e-commerce platform built with **React, TypeScript, Spring Boot, and MySQL**, designed to deliver a secure shopping experience with product discovery, cart and order management, payment integration, and personalized product recommendations.

The application follows a layered backend architecture and uses Docker to containerize the frontend, backend, and database for simplified deployment.

---

## 🚀 Overview

This project aims to provide a complete online shopping experience, connecting customers with products through an intuitive frontend and a secure REST API backend.

It includes user authentication and authorization, product and category management, shopping cart functionality, order processing, payment integration, and recommendation features that improve product discovery.

---

## ✨ Key Features

### 👤 Authentication & Authorization
- User registration and login
- JWT-based authentication
- Role-based access control (Admin and User)
- Secure API endpoints using Spring Security
- Protected frontend routes

### 🛍️ Product Management
- Product listing and product details
- Product and category management
- Admin product management interface
- Product images and image handling
- Product browsing and discovery

### 🛒 Shopping Cart & Orders
- Add products to cart
- Update cart quantities
- Remove items from cart
- Checkout workflow
- Order creation and processing
- Order history
- Order details and order confirmation

### 💳 Payment Integration
- Razorpay payment gateway integration
- Payment-enabled checkout workflow

### 🤖 Recommendation System
- Popular product recommendations
- Personalized product recommendations based on user interactions and category interests
- Hybrid recommendation functionality
- Seasonal product recommendations
- Admin management of seasonal recommendations

### 🔐 Backend & Reliability
- RESTful API architecture
- DTO and Mapper pattern
- Layered architecture
- Centralized exception handling
- Database migration management using Flyway
- Backend unit and integration testing

### 🐳 Dockerization
- Dockerized Spring Boot backend
- Containerized React frontend using Nginx
- MySQL container
- Docker Compose orchestration
- Container-based service communication

---

## 🧰 Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React, TypeScript, HTML, CSS |
| Frontend Build Tool | Vite |
| Backend | Java, Spring Boot |
| API | REST APIs |
| Security | Spring Security, JWT |
| ORM | Hibernate, Spring Data JPA |
| Database | MySQL |
| Database Migration | Flyway |
| Payment Gateway | Razorpay |
| Web Server | Nginx |
| Containerization | Docker, Docker Compose |
| Build Tool | Maven |
| API Testing | Postman |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

The application follows a client-server architecture with a React frontend communicating with a Spring Boot REST API. The backend handles business logic, authentication, data persistence, recommendation processing, and payment-related operations.

```mermaid
flowchart TD
    A[User / Admin] --> B[React + TypeScript Frontend]
    B --> C[Nginx]
    C --> D[Spring Boot REST API]
    D --> E[Spring Security + JWT]
    D --> F[Service Layer]
    F --> G[Repositories / JPA]
    G --> H[(MySQL Database)]
    D --> I[Recommendation Services]
    D --> J[Razorpay Payment Integration]
    H --> K[Flyway Migrations]
```

### Architecture Components

- **Frontend:** User interface, product browsing, cart, checkout, order views, admin pages, and recommendations.
- **Nginx:** Serves the frontend and proxies API requests to the backend.
- **Controller Layer:** Handles HTTP requests and responses.
- **Service Layer:** Contains application business logic.
- **Repository Layer:** Handles database operations through Spring Data JPA.
- **Security Layer:** Authentication, JWT validation, and authorization.
- **Database:** Stores users, products, carts, orders, and related application data.
- **Recommendation Services:** Generate popular, personalized, hybrid, and seasonal product recommendations.

---

## 📂 Project Structure

```text
e-commerce-application/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.ts
│
├── spring-api-starter-main/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/ecommerceapp/store/
│   │   │   │   ├── config/
│   │   │   │   ├── controllers/
│   │   │   │   ├── dtos/
│   │   │   │   ├── entities/
│   │   │   │   ├── exceptions/
│   │   │   │   ├── mappers/
│   │   │   │   ├── repositories/
│   │   │   │   ├── security/
│   │   │   │   ├── services/
│   │   │   │   └── StoreApplication.java
│   │   │   └── resources/
│   │   └── test/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── pom.xml
│
└── README.md
```

---

## ⚙️ Running the Application with Docker

Docker Compose is the recommended way to run the full application.

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Shrutimudabe/e-commerce-application.git
cd e-commerce-application
```

### 2. Configure environment variables

Review the backend `application.yml` and `docker-compose.yml` configuration.

Configure the required environment variables for:

- MySQL database credentials
- JWT secret
- Razorpay credentials (if enabling payment functionality)

Never commit real credentials or secret keys to GitHub.

### 3. Build and start the containers

The Docker Compose file is located inside `spring-api-starter-main`.

```bash
cd spring-api-starter-main
docker compose up --build
```

This builds and starts the frontend, backend, and MySQL services.

### 4. Access the application

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080 |
| MySQL | localhost:3306 |

### 5. Stop the containers

```bash
docker compose down
```

To rebuild the application after code changes:

```bash
docker compose up --build
```

---

## 💻 Running Locally Without Docker

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Run the Vite development server and open the URL displayed in your terminal.

### Backend

```bash
cd spring-api-starter-main
```

Ensure MySQL is running and the database configuration is set correctly.

Build the backend:

```bash
./mvnw clean install
```

Run the Spring Boot application:

```bash
./mvnw spring-boot:run
```

On Windows, use:

```powershell
.\mvnw.cmd spring-boot:run
```

---

## 🔑 Application Modules

| Module | Description |
|---|---|
| Authentication | Registration, login, JWT token generation and validation |
| User Management | User information and role management |
| Product Management | Product CRUD operations and product details |
| Category Management | Product categorization |
| Cart Management | Cart operations and quantity updates |
| Order Management | Checkout, order creation, order history and order details |
| Payment | Razorpay payment integration |
| Recommendations | Popular, personalized, hybrid and seasonal recommendations |
| Admin | Product administration and seasonal recommendation management |

---

## 🧪 Testing

The backend includes tests covering important application components and API workflows.

Testing tools and approaches include:

- JUnit
- Spring Boot Testing
- MockMvc
- Service-level tests
- Controller/API tests
- Postman API testing

Run backend tests:

```bash
cd spring-api-starter-main
./mvnw test
```

On Windows PowerShell:

```powershell
.\mvnw.cmd test
```

---

## 🔒 Security

The application incorporates security practices including:

- JWT-based authentication
- Role-based authorization
- Protected backend API routes
- Spring Security configuration
- Secure password handling through the backend authentication system
- Environment-based configuration for sensitive values

---

## 📈 Future Enhancements

- Cloud deployment and CI/CD pipeline
- Advanced recommendation algorithms
- Inventory tracking and stock alerts
- Product reviews and ratings
- Advanced search, filtering, and sorting
- Order status tracking
- Monitoring and logging
- Automated end-to-end testing

---

## 👨‍💻 Author

**Shruti Mudabe**

Information Technology Student | Java Backend & Full-Stack Developer

- GitHub: [Shrutimudabe](https://github.com/Shrutimudabe)
- Project Repository: [E-Commerce Application](https://github.com/Shrutimudabe/e-commerce-application)

---

## ⭐ Support

If you find this project interesting, consider giving the repository a star on GitHub.

---
