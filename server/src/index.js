const express = require("express");
const app = express();
require("dotenv").config();
const db = require("./config/db");

db()
.then(async () => { 
app.listen(process.env.PORT, ()=> {
  console.log("Server listening at port number: " + process.env.PORT);
});
});
.catch(err=>console.log("Error Occurred: "+ err));