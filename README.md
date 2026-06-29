<div align="center">

# 🏡 EthicBnB

**A full-stack vacation rental platform — built with Node.js, Express, MongoDB & EJS.**

[![Node.js](https://img.shields.io/badge/Node.js-24.x-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://mongoosejs.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-Image%20Hosting-3448C5?style=flat-square&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)](LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/aryanZZ25/EthicBnB?style=flat-square)](https://github.com/aryanZZ25/EthicBnB/commits/main)

[Live Demo](#) · [Report Bug](https://github.com/aryanZZ25/EthicBnB/issues) · [Request Feature](https://github.com/aryanZZ25/EthicBnB/issues)

</div>

---

## 📸 Demo

> **Live Demo:** [ethicbnb.onrender.com](#) _(placeholder)_

| Home Page | Listing Detail | New Listing |
|:---:|:---:|:---:|
| ![Home](images/home.png) | ![Detail](images/detail.png) | ![New](images/new.png) |

> 💡 **Tip:** _Add a screen recording GIF here using [LICEcap](https://www.cockos.com/licecap/) or [ScreenToGif](https://www.screentogif.com/) to show the app in action._

---

## ✨ Features

**🏠 Listings**
* Create, edit, and delete property listings with image uploads.
* Images securely hosted on Cloudinary via a Multer middleware pipeline.
* Server-side validation on all inputs using Joi.

**🔒 Authentication & Authorization**
* Register and log in securely via Passport.js (Local Strategy).
* Sessions persisted in MongoDB using `connect-mongo`.
* Route-level authorization — only the owner of a listing or review can modify or delete it.

**💬 Reviews**
* Authenticated users can post and delete reviews on any listing.
* Reviews are embedded by reference inside listing documents for efficient querying.

**🎨 UX & Developer Experience**
* Flash messages on all user actions (success, error) for clear feedback.
* Shared EJS layouts via `ejs-mate` for consistent, DRY page structure.
* Method override implementation for RESTful `PUT` and `DELETE` requests from HTML forms.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Runtime** | Node.js v24 |
| **Framework** | Express.js v5 |
| **Database** | MongoDB + Mongoose |
| **Templating** | EJS + `ejs-mate` |
| **Authentication** | Passport.js (Local Strategy) |
| **File Uploads** | Multer + Cloudinary |
| **Validation** | Joi |
| **Session Store** | `connect-mongo` + `express-session` |
| **Styling** | Custom CSS & Bootstrap |

---

## 📐 Architecture

EthicBnB follows the **MVC (Model-View-Controller)** pattern combined with RESTful routing principles:

* **Models:** Define data schemas and relationships (Mongoose).
* **Controllers:** House business logic, keeping route definitions clean and declarative.
* **Views:** EJS templates rendered server-side.
* **Routes:** Map HTTP methods and URLs to specific controller functions.
* **Middleware:** Intercept requests to handle authentication guards, flash messages, and error propagation.

---

## 📂 Folder Structure

```text
EthicBnB/
├── controllers/          # Business logic (listings, reviews, users)
├── models/               # Mongoose schemas (Listing, Review, User)
├── routes/               # Express routers (/listings, /reviews, /users)
├── views/                # EJS templates and partials
│   ├── layouts/          # EJS-Mate base boilerplate
│   ├── listings/         # Index, show, new, edit views
│   ├── users/            # Auth views
│   └── partials/         # Navbar, footer, flash alerts
├── public/               # Static assets (CSS, JS, images)
├── utils/                # Custom ExpressError class, catchAsync wrapper
├── init/                 # Database seed scripts
├── app.js                # Application entry point
├── cloudConfig.js        # Cloudinary & Multer configuration
├── middleware.js         # Custom auth and validation guards
├── schema.js             # Joi validation schemas
└── .env                  # Environment variables (ignored in git)
