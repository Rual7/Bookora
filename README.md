# Bookora

An online bookstore for **printed books** and **e-books**, built as a single-page application: a **Java Spring Boot** REST backend, a **PostgreSQL** database and a **React** frontend.

> **Status:** feature complete and tested. It runs locally with Docker (Apache + Spring Boot + PostgreSQL); it is not hosted online.

## Contents

1. [About](#about)
2. [Screenshots](#screenshots)
3. [Features](#features)
4. [Technology stack](#technology-stack)
5. [Architecture](#architecture)
6. [Database](#database)
7. [Main business rules](#main-business-rules)
8. [Security](#security)
9. [Quality and delivery](#quality-and-delivery)
10. [Project structure](#project-structure)
11. [Running locally](#running-locally)

## About

Bookora sells two kinds of products:

- **Printed books** (paperback, hardcover) with managed stock and delivery to an address.
- **E-books** (PDF, EPUB) with no stock, downloadable only by the customer who paid for them.

A **book** is one catalog entry with its title, description, authors, categories, cover and reviews. Each book can be offered in several **formats**, and every format has its own price, stock and ISBN. Customers pay online with **Stripe Checkout**, and the payment is confirmed on the backend through a signed webhook.

## Screenshots

![Home page with the catalog categories](docs/screenshots/home.jpg)

| Catalog with filters and sorting | Book page with formats and reviews |
| --- | --- |
| ![Catalog](docs/screenshots/catalog.jpg) | ![Book page](docs/screenshots/book.jpg) |
| **Shopping cart** | **Checkout** |
| ![Cart](docs/screenshots/cart.jpg) | ![Checkout](docs/screenshots/checkout.jpg) |
| **Order history** | **E-book library** |
| ![Orders](docs/screenshots/orders.jpg) | ![E-book library](docs/screenshots/library.jpg) |
| **Administration: books** | **Administration: orders** |
| ![Book administration](docs/screenshots/admin-books.jpg) | ![Order administration](docs/screenshots/admin-orders.jpg) |
| **Administration: review moderation** | **Error page** |
| ![Review moderation](docs/screenshots/admin-reviews.jpg) | ![Page not found](docs/screenshots/not-found.jpg) |

On a phone:

<p>
  <img src="docs/screenshots/mobile-home.jpg" alt="Home page on a phone" width="260">
  <img src="docs/screenshots/mobile-book.jpg" alt="Book page on a phone" width="260">
</p>

## Features

**Customer**

- Register, sign in and sign out
- Browse the catalog with search by title or author, filters (category, format), sorting and scroll loading
- Book page with formats, pictures, authors, categories and reviews
- Shopping cart and wishlist, also for visitors (moved into the account at sign-in)
- Saved delivery addresses
- Checkout with online payment and order history
- E-book library: download purchased e-books, read PDFs in the browser
- Rate and review books, as often as you like (every review is moderated; "Verified purchase" mark)
- Contact form
- Light and dark theme, responsive layout, keyboard and screen-reader friendly
- Own pages for errors (401, 403, 404, 413, 429, 500, 503), with the same header and footer, also when Apache refuses the request
- A changed price applies to carts and new orders at once; placed orders keep the price they were made with

**Administrator**

- Manage books, formats, authors, categories and up to eight pictures per book
- Upload the e-book file of a digital format
- Moderate reviews
- View orders and move printed orders to shipped and delivered
- Read contact messages and turn customer accounts on or off

**Interface**

- Image carousel for featured books on the home page
- CSS animations
- Responsive layout for desktop, tablet and phone

## Technology stack

| Layer      | Technology                                                                    |
| ---------- | ----------------------------------------------------------------------------- |
| Backend    | Java 25 (LTS), Spring Boot 4 (Web MVC, Data JPA, Security, Validation), Maven |
| Database   | PostgreSQL 18, Flyway migrations                                              |
| Frontend   | React 19, Vite, React Router, plain CSS (separate stylesheets)                |
| Payments   | Stripe Checkout and webhooks                                                  |
| Security   | Spring Security, Bucket4j (rate limiting), Cloudflare Turnstile (CAPTCHA)     |
| Testing    | JUnit 5, Mockito                                                              |
| Logging    | SLF4J and Logback, written to a file                                          |
| Web server | Apache HTTP Server (static files, reverse proxy, `.htaccess`)                 |
| DevOps     | Docker, Docker Compose, Git and GitHub, GitHub Actions                        |

## Architecture

```
 Browser (React SPA)
        |  HTTP(S)
        v
 Apache HTTP Server (.htaccess)
   |                     |
   | static files        | /api/**
   v                     v
 React build         Spring Boot (REST)
                     Controller -> Service -> Repository -> PostgreSQL
                          |
                          +-- Stripe (Checkout + webhook)
```

The backend is layered: **controller** (HTTP), **service** (business logic, defined by interfaces), **repository** (data access), **model** (JPA entities), **dto**, **exception** and **security**. Apache serves the frontend and proxies `/api` to Spring Boot, so both live on the same domain and no CORS configuration is needed.

## Database

PostgreSQL, **21 tables**, in **third normal form (3NF)**. Details, diagram and rules are in [`docs/database`](docs/database/README.md); the schema itself is [`V1__init.sql`](backend/src/main/resources/db/migration/V1__init.sql) and the later migrations next to it.

| Area                | Tables                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------- |
| Users               | `app_user`, `address`                                                                               |
| Catalog             | `book`, `book_image`, `product`, `author`, `book_author`, `category`, `book_category`, `ebook_file` |
| Customer            | `review`, `wishlist_item`, `cart`, `cart_item`, `contact_message`                                   |
| Orders and payments | `customer_order`, `order_address`, `order_item`, `payment`, `ebook_download`          |
| Infrastructure      | `processed_webhook_event`                                                             |

Main design choices:

- **Book and product are separate.** Shared data (authors, categories, description, reviews) lives on the book; price, stock and ISBN live on each format.
- **Totals are not stored.** Order totals and average ratings are computed through views.
- **Orders keep a snapshot** of titles, prices and the delivery address, so history stays correct when the catalog changes.
- **Constraints protect the data:** valid ratings, non-negative prices and stock, no stock for e-books, one successful payment per order.

## Main business rules

- Prices are always recalculated on the server; the browser is never trusted.
- Stock for printed books is reserved when checkout starts and released if the payment session expires.
- An order is marked as paid only after Stripe's signed webhook arrives, and each webhook event is processed once.
- Orders move through `PENDING_PAYMENT`, `PAID`, `SHIPPED` and `DELIVERED` (or `CANCELLED`). Orders with only e-books need no delivery address and stay `PAID`.
- An e-book can be downloaded only by the user who owns a paid order for it, and only after the file passed its security check. Files are stored outside the public web root.
- New reviews are visible only after an administrator approves them.
- Books and formats are deactivated, never deleted, so past orders remain intact.

## Security

| Measure          | Solution                                                                                              |
| ---------------- | ----------------------------------------------------------------------------------------------------- |
| Authentication   | Session in an `HttpOnly` cookie, passwords hashed with BCrypt                                         |
| Authorization    | `CUSTOMER` and `ADMIN` roles                                                                          |
| CSRF             | Spring Security token protection                                                                      |
| XSS              | React output escaping and a Content-Security-Policy                                                   |
| SQL injection    | Parameterized queries through Spring Data JPA                                                         |
| Uploads          | 12 MB limit, extension allow-list, real file type verification                                        |
| Steganography    | Uploaded images are re-encoded on the server; other files get a scan status before they are published |
| Rate limiting    | More than 100 requests per minute from one address are blocked temporarily (`429`)                    |
| CAPTCHA          | Cloudflare Turnstile on registration, sign-in and the contact form                                    |
| Security headers | Set in Apache, target grade A                                                                         |
| `.htaccess`      | Blocks sensitive files and directory listing                                                          |
| Payments         | Stripe webhook signature verification                                                                 |

## Quality and delivery

- **Tests**: JUnit 5 and Mockito unit tests for the services, and MockMvc integration tests for the API on a real PostgreSQL database
- **Git** with themed commits on `main`
- **GitHub Actions** builds and tests the project on every push and pull request
- **Logging** of user actions and security events to a rotating log file
- **SEO**: page titles and descriptions, `robots.txt`, sitemap and image alt text; Lighthouse SEO score of 90 or more on the public pages
- **Hosting**: the whole stack runs from Docker Compose (`docker compose --profile full up -d --build`). It is not deployed online; a Render blueprint ([`render.yaml`](render.yaml), steps in [`docs/deploy-render.md`](docs/deploy-render.md)) is prepared for that

## Project structure

```
bookora/
├── backend/        Spring Boot application (Maven)
├── frontend/       React application (Vite)
├── docker/         Apache configuration and Dockerfiles
├── docs/           Database schema and documentation
├── .github/        GitHub Actions workflows
├── docker-compose.yml
├── .env.example
└── README.md
```

## Running locally

**Requirements:** JDK 25, Node.js (current LTS), Docker with Docker Compose, a Stripe account in test mode.

```bash
cp .env.example .env          # fill in the local values
docker compose up -d db       # PostgreSQL
cd backend && ./mvnw spring-boot:run     # Flyway migrations run on startup (API on :8080)
cd frontend && npm install && npm run dev  # app on :5173, /api is proxied to :8080
```

Notes:

- PostgreSQL is published on host port **5433** (`DB_PORT`) so it does not clash with a local PostgreSQL on 5432. `DB_URL` in `.env` must use the same port.
- Maven needs `JAVA_HOME` to point at JDK 25.
- The full stack (Apache + backend + database) can be built with `docker compose --profile full up -d --build`; the site is then on http://localhost:8081.

Configuration is read from environment variables: database connection, Stripe keys, Turnstile secret, e-book storage path and public base URL.

### Trying payments locally

Without Stripe keys the shop works, but "Pay now" answers that online payment is not set up. To test a real payment in test mode:

1. Put the **secret key** of your Stripe test account (`sk_test_...`) in `.env` as `STRIPE_SECRET_KEY`.
2. Install the [Stripe CLI](https://stripe.com/docs/stripe-cli), sign in with `stripe login`, and forward webhooks to the backend: `stripe listen --forward-to localhost:8080/api/webhooks/stripe`. It prints a signing secret (`whsec_...`); put it in `.env` as `STRIPE_WEBHOOK_SECRET`.
3. Restart the backend, place an order and pay with the test card `4242 4242 4242 4242` (any future date, any CVC). The order turns to **Paid** when the webhook arrives.

An unpaid order keeps its books reserved until its payment page expires (30 minutes); then it is cancelled and the stock comes back. A background job also cancels unpaid orders older than an hour that never opened a payment page.

### Demo data

The Flyway migrations fill the shop with demo content, so every feature can be tried right away:

- **44 public-domain books** (43 on sale, one hidden) in paperback, hardcover, EPUB and PDF. Books without a picture show the typographic cover the website draws; an administrator can upload real covers. Some paperbacks are low on stock and one book is sold out.
- **Small demo e-books** in `backend/src/main/resources/demo/ebooks`. When the backend starts it attaches them to the e-book formats that have no file yet, through the same checks as an upload. Set `DEMO_EBOOKS=false` to turn this off.
- **12 demo customers** with addresses, 30 orders in every status (paid, shipped, delivered, cancelled), Stripe payments, e-book downloads, 46 reviews (approved, waiting and rejected), wishlists, two filled carts and contact messages. One account is disabled.

Every demo customer signs in with an `@example.com` address from `V10__demo_customers.sql` (for example `ana.popescu@example.com`) and the password `BookoraDemo2026`. The disabled account (`paul.neagu@example.com`) cannot sign in. These accounts are public, so remove them before using the shop for real customers.

### Administration

Put `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` before the first start. When the shop has no administrator yet, the backend creates one from them; after that the two values are not used. Sign in and open **Your account → Administration** (`/admin`) to manage books, formats, covers, e-book files, orders, reviews, contact messages and customers.

Uploaded cover images and e-book files are stored on disk, outside the web root, under `COVER_STORAGE_PATH` and `EBOOK_STORAGE_PATH` (default `backend/storage/`, which is git-ignored). Covers are re-encoded as JPEG on upload. E-books (PDF or EPUB, up to 12 MB) are checked by their real file type and for scripts or programs inside; only files that pass the check can be downloaded, and only by customers whose order is paid. When a new file for a format fails the check, the file that was already there is kept and the refused one is shown under it.
