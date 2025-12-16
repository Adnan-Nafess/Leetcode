const User = require("../models/user");
const validate = require("../utils/validator");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
  try {

    // validate the data;
    validate(req.body);

    const { firstName, emailId, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      emailId,
      password: hashedPassword,
    })

    const token = jwt.sign({ _id: user._id, emailId: user.emailId }, process.env.JWT_KEY, { expiresIn: "1h" });

    res.cookie('token', token, { httpOnly: true, maxAge: 60*60*1000 });

    res.status(201).send("User Registered Successfully")

  }catch(err) {
    res.status(400).send("Error: "+ err);
  }
};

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

    const token = jwt.sign({_id:user._id, emailId: user.emailId}, process.env.JWT_KEY, {expiresIn: "1h" });

    res.cookie('token', token, { httpOnly: true, maxAge: 60*60*1000});
    res.status(200).send("Logged In Successfully");

  }catch(err) {
    res.status(401).send("Error: " + err);
  }
};

