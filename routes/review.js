const express = require('express');
const router = express.Router({ mergeParams: true });
const Review = require('../models/review.js');
const Listing = require('../models/listing.js');
const wrapAsync = require('../util/wrapAsync');
const { isLoggedIn,isOwner,validateReview, isreviewAuthor} = require("../middleware.js")
const reviewController = require("../controllers/review.js");
const { reviewSchema } = require('../schema.js');


//post review route
router.post("/",isLoggedIn,validateReview, wrapAsync(reviewController.createReview));

//delete review route
router.delete("/:reviewId",isLoggedIn,isreviewAuthor, wrapAsync( reviewController.destroyReview));


module.exports = router;