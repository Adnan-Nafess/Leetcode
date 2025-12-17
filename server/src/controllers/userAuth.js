const client = require("../config/redis");
const User = require("../models/user");
const validate = require("../utils/validator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


// register api
const register = async (req, res) => {
  try {

    // validate the data;
    validate(req.body);

    const { firstName, emailId, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    req.body.role = "user";

    const user = await User.create({
      firstName,
      emailId,
      password: hashedPassword,
    });

    const token = jwt.sign({ _id: user._id, emailId: user.emailId, role: "user" }, process.env.JWT_KEY, { expiresIn: "1h" });

    res.cookie('token', token, { httpOnly: true, maxAge: 60*60*1000 });

    res.status(201).send("User Registered Successfully")

  }catch(err) {
    res.status(400).send("Error: "+ err);
  }
};

// login api
const login = async (req, res) => {
  try {
    const { emailId, password } = req.body;

    if(!emailId || !password) {
      throw new Error("Invalid credentials");
    }

    const user = await User.findOne({ emailId });

    if(!user) {
      throw new Error("Invalid credentials");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new Error("Invalid credentials");
    }

    const token = jwt.sign({_id:user._id, emailId: user.emailId, role: user.role}, process.env.JWT_KEY, {expiresIn: "1h" });

    res.cookie('token', token, { httpOnly: true, maxAge: 60*60*1000});
    res.status(200).send("Logged In Successfully");

  }catch(err) {
    res.status(401).send("Error: " + err);
  }
};


// logout api
const logout = async (req, res) => {
  try {
    const { token } = req.cookies;

    const payload = jwt.decode(token);

    await client.set(`token:${token}`, 'Blocked');
    await client.expireAt(`token:${token}`, payload.exp);

    res.cookie("token", null, {expires: new Date(Date.now())});
    res.send("Logout Successfully");

  }catch(err) {
    res.send("Error: "+ err);
  }
}

const adminRegister = async (req, res) => {
   try {

    // validate the data;
    validate(req.body);

    const { firstName, emailId, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    req.body.role = "admin";

    const user = await User.create({
      firstName,
      emailId,
      password: hashedPassword,
    });

    const token = jwt.sign({ _id: user._id, emailId: user.emailId, role: "admin" }, process.env.JWT_KEY, { expiresIn: "1h" });

    res.cookie('token', token, { httpOnly: true, maxAge: 60*60*1000 });

    res.status(201).send("User Registered Successfully")

  }catch(err) {
    res.status(400).send("Error: "+ err);
  }
};


module.exports = { register, login, logout, adminRegister };

