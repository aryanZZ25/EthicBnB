const express = require("express");
const router = express.Router({ mergeParams: true });
const expressError = require("../utils/expressError.js");
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { savedRedirect } = require("../middleware.js");

const userController = require("../controllers/users.js");

router.get("/signup", userController.renderSignupForm );

router.post("/signup", wrapAsync(userController.userSignup));

router.get("/login", userController.renderLoginForm);

router.post(
    "/login",
    savedRedirect,
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }),
    userController.login
);

router.get("/logout", userController.logout);


module.exports = router;