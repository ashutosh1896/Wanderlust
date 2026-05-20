if(process.env.NODE_ENV != "production"){
    require("dotenv").config();
}

const express = require('express');
const app = express();
const mongoose = require('mongoose');
const path = require('path');
const methodOverride = require("method-override");
const ejsMate = require('ejs-mate');
const ExpressError = require('./util/ExpressError.js');
const listingRouter = require('./routes/listing.js');
const reviewRouter = require('./routes/review.js');
const userRouter = require('./routes/user.js');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');
const passport = require('passport'); 
const localStrategy = require('passport-local');
const User = require('./models/user.js');
const { serialize } = require('v8');
const { wrap } = require('module');
const wrapAsync = require('./util/wrapAsync.js');

app.engine("ejs", ejsMate); 
app.use(express.static(path.join(__dirname,"/public")));
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));

const dburl = process.env.ATLASDB_URL;
main().then(()=>{
    console.log("Connected successfully");
}).catch(err => console.log(err));
async function main(){
    await mongoose.connect(dburl);
};

//mongo store
const store = MongoStore.create({
    mongoUrl: dburl,
    touchAfter: 24*3600,
});
store.on("error",(err)=>{
    console.log("Error in mongo session store",err);
});

//creating session
const sessionOptions = {
    store : store,
    secret : process.env.SECRET,
    resave : false,
    saveUninitialized : true,
    cookie:{
        path : "/",
        expires : new Date(Date.now() + 1000*60*60*24*7),
        maxAge : 1000*60*60*24*3,
        httpOnly : true,
    }
};

//root route
app.get("/",(req,res)=>{
    res.redirect("/listings");
});

//session
app.use(session(sessionOptions));
app.use(flash());

//authentication & authorization
app.use(passport.initialize());
app.use(passport.session());
passport.use(new localStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//local variables
app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    res.locals.search = req.query.search || "";
    next();
})


// app.get("/demouser", async (req,res)=>{
//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username:"delta-student",
// });

//     let registeredUser = await User.register(fakeUser,"mypassword");
//     res.send(registeredUser);
// })


//router
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/",userRouter);

//middlewares
app.use((req,res,next)=>{
 next(new ExpressError(404,"page not found"));
});

//error handling middleware
app.use((err,req,res,next)=>{
    let {statusCode = 500,message = "something went wrong"} = err;
    res.status(statusCode).render("error.ejs",{statusCode,message});
});

app.listen(8080, ()=>{
    console.log("listening through port 8080");
});
