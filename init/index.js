const mongoose = require('mongoose');
const data = require('./data');
const Listing = require('../models/listing');


const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/wanderlust";

main().then(() => {
  console.log("Database connection successful");
}).catch(err => {
  console.error("Database connection error:", err);
});


async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");
  await initdb();
}

const initdb = async () => {
    await Listing.deleteMany({});
    console.log("Existing data cleared");
    await Listing.insertMany(data.data);
    console.log("Database initialized with sample data");
    mongoose.connection.close();
}