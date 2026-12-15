if(process.env.NODE_ENV != "production"){
  require('dotenv').config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
// const Listing = require("./models/listing.js");

const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const expressError = require("./utils/expressError.js");
// const {listingSchema , reviewSchema} = require("./schema.js");
// const Review = require("./models/reviews.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const session = require("express-session");
const MongoStore = require('connect-mongo').default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const dbUrl = process.env.ATLASDB;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));
app.use("/vendor/bootstrap", express.static(path.join(__dirname, "node_modules/bootstrap/dist")));
app.use("/vendor/dm-sans", express.static(path.join(__dirname, "node_modules/@fontsource-variable/dm-sans")));
app.use("/vendor/instrument-serif", express.static(path.join(__dirname, "node_modules/@fontsource/instrument-serif")));
app.use("/vendor/lenis", express.static(path.join(__dirname, "node_modules/lenis/dist")));
app.use("/vendor/gsap", express.static(path.join(__dirname, "node_modules/gsap/dist")));

async function main() {
  await mongoose.connect(dbUrl);
  console.log("✅ Mongo Connected");
}

main().catch(err => console.log(err));

const store = MongoStore.create({
  mongoUrl:dbUrl,
  crypto : {
    secret : process.env.SECRET,
  },
  touchAfter : 24 * 3600
});

store.on("error", (err)=>{
  console.log("error in mongo sessions", err);
})

const sessionOptions = {
  store,
  secret :process.env.SECRET,
  resave : false,
  saveUninitialized : true,
  cookie : {
    expires : Date.now() + 7*24*60*60*1000 ,
    maxAge : 7*24*60*60*1000 ,
    httpOnly : true
  }
};

// app.get("/", (req, res) => {
//   res.send("success");
// });

app.get("/", (req, res) => {
  res.redirect("/listings");
});


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user || null;
  res.locals.searchQuery = req.query.q || "";
  next();
});

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews" , reviewRouter);
app.use("/", userRouter);

app.use((req, res, next) => {
  next(new expressError(404, "Page not found"));
});

app.use((err, req, res, next) => {
  let {status = 500 , message = "something went wrong"} = err;
  res.locals.currUser = res.locals.currUser || req.user || null;
  res.locals.success = res.locals.success || [];
  res.locals.error = res.locals.error || [];
  res.locals.searchQuery = res.locals.searchQuery || "";
  res.status(status).render("error.ejs", { status, message });
});

const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`listening to port ${port}`);
});