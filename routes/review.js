const express = require("express");
const router = express.Router({ mergeParams : true}); //it can acces :id also 
const wrapAsync = require("../utils/wrapAsync.js");
const expressError = require("../utils/expressError.js");
const { reviewSchema} = require("../schema.js");
const Review = require("../models/reviews.js");
const Listing = require("../models/listing.js");
const {isLoggedIn} = require("../middleware.js");
const {isOwner, validateListing, isReviewOwner} = require("../middleware.js");

const validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);
  if (error) {
    const errMsg = error.details.map(el => el.message).join(",");
    throw new expressError(400, errMsg);
  }
  next();
};

const reviewController = require("../controllers/reviews.js");

//Review Route post wala
router.post("/", isLoggedIn, validateReview, wrapAsync(reviewController.createReview));

//Review Delete Route
router.delete("/:reviewId",isLoggedIn,isReviewOwner, wrapAsync(reviewController.deleteReview));

module.exports = router;