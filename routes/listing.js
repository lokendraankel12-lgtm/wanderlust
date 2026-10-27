const express=require("express");
const router= express.Router();
const wrapAsync=require("../utils/wrapAsync.js");
const Listing=require("../Models/listing.js");
const {isLoggedIn,isOwner,valitedlisting}=require("../middleware.js");
const listingcontroller=require("../controllers/listings.js");
const multer  = require('multer');
const {storage}=require("../cloudConfig.js");
const upload = multer({ storage});


router.route("/")
.get(wrapAsync(listingcontroller.index))
 .post(valitedlisting,isLoggedIn,upload.single('listing[image]'), wrapAsync(listingcontroller.createListing));


//New Route
router.get("/new",isLoggedIn,listingcontroller.renderNewForm);

router.route("/:id")
.get( wrapAsync(listingcontroller.showListing))
.put(upload.single('listing[image]'),valitedlisting,isLoggedIn,isOwner,wrapAsync (listingcontroller.updateListing))
.delete(isLoggedIn,isOwner,wrapAsync(listingcontroller.deleteListing));


//Edit Route
router.get("/:id/edit", isLoggedIn,isOwner,wrapAsync(listingcontroller.editListing));




module.exports=router;