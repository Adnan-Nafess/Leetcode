const express = require("express");
const app = express();
require("dotenv").config();
const db = require("./config/db");
const cookieParser = require("cookie-parser");
const authRouter = require("./routes/userAuth");
const client = require("./config/redis");

app.use(express.json());
app.use(cookieParser());

app.use("/api/user", authRouter);

const InitializeConnection = async () => {
  try {
    await Promise.all([db(), client.connect()]);
    console.log("DB Connected");

    app.listen(process.env.PORT, () => {
      console.log("Server listening at port number: " + process.env.PORT);
    });
    
  }catch(err) {
    console.log("ERROR: " + err);
  }
};

InitializeConnection();