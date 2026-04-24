const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { successResponse, errorResponse } = require("../utils/apiResponse");
const logger = require("../utils/logger");

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// Register a new user

const signup = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return errorResponse(res, 400, "Name, email, and password are required.");
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return errorResponse(res, 409, "Email already registered.");
    }

    // Only allow 'user' role on signup. Admins must be set via DB.
    const user = await User.create({
      name,
      email,
      password,
      role: role === "admin" ? "user" : "user", // prevent self-promoting to admin
    });

    const token = generateToken(user._id);

    logger.info(`New user registered: ${email}`);

    return successResponse(res, 201, "Registration successful.", {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login user
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 400, "Email and password are required.");
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return errorResponse(res, 401, "Invalid email or password.");
    }

    const token = generateToken(user._id);

    logger.info(`User logged in: ${email}`);

    return successResponse(res, 200, "Login successful.", {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { signup, login };
