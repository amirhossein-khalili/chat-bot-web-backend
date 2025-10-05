# **OTP Authentication Service \- Project Documentation**

Version 1.0.0  
Last Updated: July 20, 2025

## **1\. Project Overview**

This document provides a comprehensive overview of the OTP (One-Time Password) Authentication Service. This service is a secure, robust, and scalable backend system designed to manage user authentication via mobile numbers and OTPs.

The core functionalities include:

* User registration and login using a single, unified OTP flow.  
* Generation and verification of time-sensitive OTPs.  
* Secure session management using JSON Web Tokens (JWT).  
* Abuse prevention through rate-limiting OTP requests.

### **1.1. Core Technologies**

* **Backend Framework:** NestJS (v10)  
* **Language:** TypeScript  
* **Database:** MongoDB  
* **Containerization:** Docker & Docker Compose  
* **API Documentation:** Swagger (OpenAPI)

### **1.2. Architecture**

The project is built upon a **Layered (or N-tier) Architecture**, which promotes a strong separation of concerns and aligns with SOLID design principles.

* **Presentation Layer (Controllers):** Handles all incoming HTTP requests, validates request data using DTOs (Data Transfer Objects), and formats outgoing HTTP responses. It delegates all business logic to the Service layer.  
* **Business Logic Layer (Services):** Contains the core application logic. Services orchestrate operations, implement business rules (e.g., OTP validation, user creation), and are responsible for transaction management. They depend on abstractions (interfaces) of the Data Access Layer.  
* **Data Access Layer (Repositories):** This layer is responsible for all communication with the database. It abstracts the database queries and provides a clean API for the Service layer to interact with data, without exposing the underlying database implementation (Mongoose).

This architecture is held together by NestJS's powerful **Dependency Injection (DI)** system, which allows us to depend on abstractions (interfaces) rather than concrete implementations, making the application modular, testable, and maintainable.

## **2\. Getting Started**

Follow these instructions to get the project running on your local machine for development and testing.

### **2.1. Prerequisites**

* **Docker:** The application is fully containerized. You must have Docker and Docker Compose installed. Download from [Docker's official website](https://www.docker.com/products/docker-desktop/).  
* **Node.js (Optional):** Required only if you wish to run the application outside of Docker.

### **2.2. Local Setup Instructions**

1. **Clone the Repository:**  
   git clone \<your-repository-url\>  
   cd \<project-directory\>

2. Create Environment File:  
   Create a .env file in the root of the project by copying the example:  
   cp .env.example .env

   This file contains all the necessary configuration variables. You can modify the JWT\_SECRET for your local environment.  
   **.env**  
   \# MongoDB Connection  
   MONGO\_URI=mongodb://mongo:27017/otp\_auth

   \# JWT Configuration  
   JWT\_SECRET=yourSuperSecretKeyForJWTGoesHere\!  
   JWT\_EXPIRES\_IN=1d

   \# OTP Configuration  
   OTP\_MAX\_RETRIES=5  
   OTP\_EXPIRES\_IN\_MINUTES=5

3. Build and Run with Docker Compose:  
   This single command will build the NestJS application image, pull the MongoDB image, and start both containers.  
   docker compose up \--build

   The application will be running and available at http://localhost:3000.

## **3\. API Reference**

The API is documented using the OpenAPI standard and is accessible via Swagger UI.

**Swagger UI URL:** [http://localhost:3000/api-docs](https://www.google.com/search?q=http://localhost:3000/api-docs)

### **Endpoints**

#### **POST /auth/request-otp**

Initiates the authentication process by generating an OTP and sending it to the user's mobile number. In the current implementation, the OTP is logged to the console for development purposes.

* **Request Body:**  
  {  
    "mobileNumber": "+15551234567"  
  }

* **Success Response (201 Created):**  
  {  
    "message": "OTP sent successfully"  
  }

* **Error Responses:**  
  * 400 Bad Request: If mobileNumber is invalid or missing.  
  * 409 Conflict: If the user has requested an OTP more than the OTP\_MAX\_RETRIES limit within the OTP's lifespan.

#### **POST /auth/verify-otp**

Verifies the provided OTP. If correct, it performs one of two actions:

1. If the user is new, a new user record is created in the database.  
2. If the user exists, their lastLoginAt timestamp is updated.

In both cases, a successful verification returns a JWT accessToken for authenticating subsequent requests.

* **Request Body:**  
  {  
    "mobileNumber": "+15551234567",  
    "code": "123456"  
  }

* **Success Response (200 OK):**  
  {  
    "accessToken": "ey..."  
  }

* **Error Responses:**  
  * 400 Bad Request: If the request body is invalid.  
  * 401 Unauthorized: If the provided OTP code is incorrect or expired.

## **4\. Core Concepts & Design Decisions**

### **4.1. Adherence to SOLID Principles**

* **Single Responsibility:** Each class has a single purpose (e.g., AuthController for handling requests, UserService for user-related logic, UserRepository for data access).  
* **Open/Closed:** The NotificationService is open for extension (you can add new providers like Twilio or SendGrid) but closed for modification.  
* **Liskov Substitution:** All repository and service classes can be replaced by their interface (IUserRepository, IUserService) without breaking the application.  
* **Interface Segregation:** Interfaces are small and focused (e.g., IUserService, IOtpService).  
* **Dependency Inversion:** High-level modules (AuthService) depend on abstractions (IUserService, IOtpService), not on concrete low-level implementations.

### **4.2. Notification Service Abstraction**

To avoid tying the application to a specific notification method (e.g., logging to the console), we use an abstraction.

* INotificationProvider: An interface that defines a send method.  
* ConsoleNotificationProvider: A concrete implementation for development that logs messages.  
* NotificationService: Injects INotificationProvider and uses it to send messages.

To switch to a real SMS provider like Twilio, you would simply:

1. Create a TwilioNotificationProvider that implements INotificationProvider.  
2. Update the provider registration in notification.module.ts to use your new class. No other code in the application needs to change.

### **4.3. Security**

* **JWT (JSON Web Tokens):** Used for stateless session management. Once a user verifies their OTP, they are issued a short-lived JWT. This token must be included in the Authorization header for protected endpoints.  
* **OTP Rate Limiting:** To prevent SMS-pumping attacks or user annoyance, the system limits the number of times an OTP can be requested for a single mobile number. This is configured via the OTP\_MAX\_RETRIES environment variable.

## **5\. Database Schema**

The service uses a MongoDB database with two primary collections.

### **users Collection**

Stores persistent information about registered users.

* mobileNumber (String, Required, Unique): The user's mobile number in E.164 format.  
* lastLoginAt (Date): A timestamp that is updated upon each successful login.  
* createdAt (Date): Automatically generated by Mongoose.  
* updatedAt (Date): Automatically generated by Mongoose.

### **otps Collection**

Stores temporary OTP data. Documents in this collection are short-lived.

* mobileNumber (String, Required): The mobile number the OTP was sent to.  
* code (String, Required): The 6-digit OTP code.  
* expiresAt (Date, Required): The timestamp when this OTP becomes invalid.  
* createdAt (Date): Automatically generated by Mongoose.

## **6\. Project Structure**

The project follows the standard NestJS project structure, organized by feature modules.

/  
├── src/  
│   ├── auth/         \# Handles authentication logic, JWT, and controllers  
│   ├── user/         \# Manages user data (service and repository)  
│   ├── otp/          \# Manages OTP generation/verification  
│   └── shared/       \# Contains shared modules like notification  
├── .env              \# Environment variables  
├── docker-compose.yml \# Docker orchestration  
└── Dockerfile        \# Docker definition for the app  
