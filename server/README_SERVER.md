# iLMS Server (Spring Boot)

This folder contains a minimal Spring Boot server scaffold for the iLMS project.

## Overview
- Spring Boot (starter-web, data-jpa)
- MySQL for persistence
- Simple session-based auth using `HttpSession`
- Profile endpoints: `/api/profile` (GET/PUT), `/api/profile/avatar` (POST multipart)
- Auth endpoints: `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`

## Setup (development)
1. Install Java 11+ and Maven.
2. Create a MySQL database, e.g. `ilms_db`.
3. Update `server/src/main/resources/application.properties` with your DB credentials.
4. From the `server` directory run:

```powershell
mvn spring-boot:run
```

The server runs on port `8080` by default.

## Notes
- Uploaded avatars are written to the path configured by `file.upload-dir` (default `uploads` under server working dir). Configure your web server or Spring static resource handlers to serve `/uploads/**` from that folder.
- This scaffold is intentionally minimal; for production, add input validation, CSRF protection, file size limits, and stronger auth (Spring Security).
