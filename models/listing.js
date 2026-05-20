const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const Review = require('./review.js');

const listingSchema = new Schema({
    title:{
        type: String,
        required : true,
    },
    description : String,
    image : {
        filename: {
            type:  String,
            default : "listingimage"
        },
        url: {
            type: String,
            default : "https://media.istockphoto.com/id/2173059563/vector/coming-soon-image-on-white-background-no-photo-available.jpg?s=2048x2048&w=is&k=20&c=GAilX3-Ir93C0mTl0O77lWFjgYGGaY-hNPO1efZazz8=",
            set: (v) => v === "" ? undefined : v
        },
    },
    price: Number,
    category: {
        type: String,
        enum:   ["trending","rooms","iconic-cities","mountains","castles","amazing-pools","camping","farms","arctic","domes","boats"],
    },
    location : String,
    country : String,
    reviews  : [
        {
            type : Schema.Types.ObjectId,
            ref : "Review",
        }
    ],
    owner :{
        type: Schema.Types.ObjectId,
        ref :"User",
    }
})

listingSchema.post("findOneAndDelete", async (listing) => { 
    if(listing){
        await Review.deleteMany({_id:{ $in : listing.reviews}});   
    }
});

const Listing = mongoose.model("Listing",listingSchema);
module.exports = Listing; 