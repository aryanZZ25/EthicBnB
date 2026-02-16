const Listing = require("../models/listing");

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("./listings/index.ejs", { allListings });
}

module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
}

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate({path :"reviews", populate : {path : "author"}}).populate("owner");
  if(!listing){
     req.flash("error", "Listing not found");   
     return res.redirect("/listings");
  }
  res.render("listings/show.ejs", { listing });

}

module.exports.createListing = async (req, res , next) => {
    let url = req.file.path;
    let filename = req.file.filename;
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url, filename}
    await newListing.save();
    req.flash("success", "New Listing created");
    res.redirect("/listings");
} 

module.exports.editListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if(!listing){
     req.flash("error", "Listing not found");   
     return res.redirect("/listings");
  }

  let originalImageUrl = listing.image.url;
  originalImageUrl= originalImageUrl.replace("/upload", "/upload/h_300/w_250")
  res.render("listings/edit.ejs", { listing , originalImageUrl});
}

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  let listing = req.body.listing;

  // If a new file was uploaded, update the image
  if (req.file) {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
  } else if (typeof listing.image === "string") {
    // If no new file but image exists as string, keep existing format
    listing.image = {
      filename: "listingimage",
      url: listing.image
    };
  }

  await Listing.findByIdAndUpdate(id, listing);
  return res.redirect(`/listings/${id}`);
}

module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Deleted Successfully");
  res.redirect("/listings");
}