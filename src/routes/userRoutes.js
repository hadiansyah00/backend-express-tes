const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");

// VALIDATION RULES
const userValidation = {
  create: {
    name: "required|string",
    email: "required|email",
    password: "required|min:6",
  },
  update: {
    name: "string",
    email: "email",
  },
};

// ROUTES

// 🔒 Protected route (butuh login)
router.get("/", authMiddleware, userController.getUsers);

// 🔒 Protected
router.get("/:id", authMiddleware, userController.getUserById);

// 🔒 + VALIDATION
router.post(
  "/",
  authMiddleware,
  validate(userValidation.create),
  userController.createUser,
);

// 🔒 + VALIDATION
router.put(
  "/:id",
  authMiddleware,
  validate(userValidation.update),
  userController.updateUser,
);

// 🔒
router.delete("/:id", authMiddleware, userController.deleteUser);

module.exports = router;
