const Listing=require("./Models/listing");
const Review=require("./Models/review");
const ExpressError=require("./utils/ExpressError");
const {listingSchema,reviewSchema}=require("./schema.js")
module.exports.isLoggedIn=(req,res,next)=>{
     if(!req.isAuthenticated()){
      //redirecturl
      req.session.redirectUrl=req.originalUrl;
    req.flash("error","You must be logged in to perform this action!");
     return res.redirect("/login");
  }
  next();
}

module.exports.saveRedirectUrl=(req,res,next)=>{
    if( req.session.redirectUrl){
      res.locals.redirectUrl=req.session.redirectUrl;
    }
    next();

}
module.exports.isOwner=async(req,res,next)=>{
   let { id } = req.params;
  let listing = await Listing.findById(id);
    // Check karo ki current user hi owner hai ya nahi
    if (!listing.owner._id.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not owner of this  listing!");
        return res.redirect(`/listings/${id}`);
    }
    next();
}
//joi ki functionality or joi middleware
  module.exports.valitedlisting=(req,res,next)=>{
    let {error}=listingSchema.validate(req.body);
  if(error){
    let errMsg=error.details.map((el)=>el.message).join(",");
    throw new ExpressError(400,errMsg);
  }else{
    next();
  }

  }

  // review ke liye server side validation by joi 
  module.exports.valitedReview=(req,res,next)=>{
      let {error}=reviewSchema.validate(req.body);
    if(error){
      let errMsg=error.details.map((el)=>el.message).join(",");
      throw new ExpressError(400,errMsg);
    }else{
      next();
    }
  
    }

    module.exports.isReviewAuthor=async(req,res,next)=>{
   let { id,reviewId } = req.params;
  let review = await Review.findById(reviewId);
    // Check karo ki current user hi owner hai ya nahi
    if (!review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not author of this  review");
        return res.redirect(`/listings/${id}`);
    }
    next();
}