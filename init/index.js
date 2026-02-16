const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const initdata = require("./data.js");

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}

main().catch(err => console.log(err));

const initDB = async ()=>{
    await Listing.deleteMany({});
    initdata.data = initdata.data.map((obj)=> ({...obj , owner : "697636029262cdd754e11d49"}));
    await Listing.insertMany(initdata.data);
    console.log("successs");
};

initDB();