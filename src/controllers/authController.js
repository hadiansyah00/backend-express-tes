const { User } = require("../../models");
const bcrypt = require("bcrypt"); // ✅ WAJIB ADA
const jwt = require("jsonwebtoken");

// ======================
// REGISTER
// ======================
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 🔥 validasi input
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // 🔥 cek email duplicate
    const existingUser = await User.findOne({ where: { email } });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    // ❌ JANGAN HASH DI SINI (sudah di model hook)
    const user = await User.create({
      name,
      email,
      password,
      role: "user",
    });

    res.status(201).json({
      success: true,
      message: "User registered",
      data: user, // password sudah ke-hide
    });
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    res.status(500).json({ message: err.message });
  }
};

// ======================
// LOGIN
// ======================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    console.log("EMAIL:", email);
    console.log("PASSWORD INPUT:", password);

    const user = await User.findOne({ where: { email } });

    console.log("USER:", user);

    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    console.log("PASSWORD DB:", user.password);

    const isMatch = await bcrypt.compare(password, user.password);

    console.log("MATCH:", isMatch);

    if (!isMatch) {
      return res.status(400).json({ message: "Password salah" });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.json({ token });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({ error: error.message });
  }
};
