const express = require("express");
const authRouter = express.Router();
const { register, login, logout, adminRegister } = require("../controllers/userAuth");
const userMiddleware = require("../middleware/userMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");


// Register
authRouter.post('/register', register);
authRouter.post('/login', login);
authRouter.post('/logout', userMiddleware, logout);
authRouter.post('/admin/register', adminMiddleware, adminRegister);
// authRouter.get('/viewProfile', getProfile);

module.exports = authRouter;