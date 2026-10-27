const express=require("express");
const router= express.Router({mergeParams:true});
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/ExpressError");
const review=require("../Models/review.js");
const Listing=require("../Models/listing.js");
const {valitedReview,isLoggedIn,isReviewAuthor}=require("../middleware.js");
const reviewController=require("../controllers/reviews.js");






//reviews
//post route
router.post("/",valitedReview,isLoggedIn,wrapAsync(reviewController.createReview));
//delete route for review
router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(reviewController.destroyReview));
 
module.exports=router;