const express = require('express');
const router = express.Router({ mergeParams: true });
const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const wrapAsync = require('../util/wrapAsync.js');
const { isLoggedIn,isOwner,validateListing} = require("../middleware.js")
const listingController = require("../controllers/listing.js");
const multer = require('multer');
const {storage} = require("../coludConfig.js");
const upload = multer({storage});


router.route("/")
.get( wrapAsync(listingController.index )) //index
.post(isLoggedIn, upload.single('listing[image]'),validateListing,wrapAsync( listingController.createListing)); //create



//new route
router.get("/new", isLoggedIn, listingController.renderNewForm);

router.route("/:id")
.get( wrapAsync(listingController.showListing)) //show 
.put(isLoggedIn,isOwner, upload.single('listing[image]') ,validateListing, wrapAsync(listingController.updateListing )) //update
.delete(isLoggedIn ,isOwner, wrapAsync( listingController.destroyListing)); //delete


//edit route
router.get("/:id/edit",isLoggedIn ,isOwner, wrapAsync(listingController.renderEditForm));




module.exports = router;