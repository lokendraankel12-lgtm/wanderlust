const Listing=require("../Models/listing.js");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken=process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken:mapToken });
module.exports.index=async(req,res)=>{
    const allListing= await Listing.find({});
    res.render("listings/index.ejs",{allListing});
     };
     module.exports.renderNewForm= (req, res) => {
  res.render("listings/new.ejs");
};

module.exports.showListing=async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate({path:"reviews",populate:{path:"author"}}).populate("owner");
  if(!listing){
    req.flash("error"," this listing does not exist!");
     return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { listing });
 };

module.exports.createListing = async (req, res, next) => {
    // 1. Mapbox Geocoding se location ke coordinates nikalne ka logic
    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1,
    })
    .send();
   console.log(response.body.features); 
    // 2. Listing ka data initialize karo
    let newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;

    // 3. Agar image upload ki hai toh usko save karo
    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        newListing.image = { url, filename };
    }

    // 4. Geocoding response se geometry (coordinates) yahan save hogi
   newListing.geometry = response.body.features[0].geometry;
    let savedListing = await newListing.save();
    console.log(savedListing);
    
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};
module.exports.editListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250,h_300,q_10");
    
    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

  module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    
    // 1. Geocoding se nayi location ke coordinates nikal lo
    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1,
    })
    .send();

    // 2. Listing ko update karo aur geometry bhi sath mein set karo
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    listing.geometry = response.body.features[0].geometry;

    // 3. Agar nayi image upload ki hai toh usko update karo
    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
    }

    await listing.save();

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteListing=async(req,res)=>{
   let {id}=req.params;
  let deletedlist= await Listing.findByIdAndDelete(id);
  console.log(deletedlist);
   req.flash("success","listing Deleted!");
   res.redirect("/listings");

};