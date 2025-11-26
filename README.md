# GiftCard Management Dashboard

A lightweight Spring Boot application providing a REST API and a static admin dashboard to manage gift cards for shops. Use it to generate, create, list, validate (expiry), redeem, update, and delete gift cards.

---

## Quick Overview
- Backend: Spring Boot + Spring Data JPA (Java 21)
- Frontend: Static HTML/CSS/vanilla JavaScript served from `src/main/resources/static`
- Persistence: Relational DB via JPA/Hibernate
- Expiry format: `MM-yyyy` (stored via a `YearMonth` converter)

---

## Run locally
Prerequisites: Java 21+, Git, and Maven (the project includes the Maven wrapper).

From the project root (where `mvnw` lives) on Windows PowerShell:

```powershell
# build (skip tests for quick runs)
.\mvnw clean package -DskipTests

# run using the wrapper
.\mvnw spring-boot:run

# or run packaged jar
java -jar target\mangement-0.0.1-SNAPSHOT.jar
```

Open the dashboard at: `http://localhost:8080/`

---

## Important files
- `src/main/java/com/giftcard/mangement/MangementApplication.java` — application entry
- `src/main/java/com/giftcard/mangement/controller/controller.java` — REST controller
- `src/main/java/com/giftcard/mangement/entity/GiftCard.java` — JPA entity
- `src/main/java/com/giftcard/mangement/entity/YearMonthAttributeConverter.java` — YearMonth converter (persists `MM-yyyy`)
- `src/main/java/com/giftcard/mangement/repository/repository.java` — JPA repository
- `src/main/resources/static/index.html` — admin dashboard UI
- `src/main/resources/static/js/app.js` — client-side JS functions
- `src/main/resources/static/style.css` — UI styles
- `src/main/resources/application.properties` — app configuration

---

## REST API (summary)
Base path: `/giftcard`

- `GET /cardgenerate/{shopcode}`
	- Returns a generated unique code (plain text).
	- Example: `GET /giftcard/cardgenerate/4400` -> `44001234562025`

- `POST /post`
	- Create a new `GiftCard`. JSON fields: `shopname`, `shopcode`, `code`, `amount`, `status`, `expireDate` (`MM-yyyy`).

- `GET /check/{code}`
	- Return card JSON if it exists and is not expired; otherwise returns an error.

- `GET /giftcards`
	- Return list (array) of all gift cards.

- `PUT /update/{card}`
	- Update a card's `amount` and `expireDate` (send JSON body with these fields).

- `DELETE /delete/{card}`
	- Delete a gift card by code.

Notes: `expireDate` is represented as `MM-yyyy` in JSON and converted to `YearMonth` server-side.

---

## Frontend flows (dashboard)
- Generate: selects shopcode and amount, calls `GET /cardgenerate/{shopcode}`, then calls `POST /post` to save card with generated code and expiry.
- List: fetches `GET /giftcard/giftcards` and displays cards in a new tab (or inline fallback).
- Validate: `GET /check/{code}` then compares expiry against current month to show ACTIVE/EXPIRED.
- Redeem / Delete / Update: UI functions call the corresponding endpoints and show success/error messages.

---

## Notes & Recommendations
- Security: No authentication/authorization is present. Add Spring Security for production.
- Input validation: Add server-side validation (`@Valid`, DTOs) and better error handling.
- Improvements: add per-row actions in the list view, pagination/filtering, tests (unit & integration), and CI.

---

If you want, I can:
- Add a `README` section with example `curl` and PowerShell commands for each API endpoint.
- Add per-row action buttons (Redeem/Delete) to the list view and implement handlers.
- Create `API.md` with detailed request/response examples.

Tell me which follow-up you prefer and I will add it.