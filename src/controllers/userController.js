import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import sendToken from "../utils/sendToken.js";

//  Create User
//  POST /api/users
//  Public
// Create User
// POST /api/users
// Public
export const createUser = async (req, res) => {
  try {
    const { name, identifier, contactPhone, password } = req.body;

    if (!name || !identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, Email/Phone and Password are required.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[6-9]\d{9}$/;

    let loginEmail = undefined;
    let loginPhone = undefined;

    // Identifier is Email
    if (emailRegex.test(identifier)) {
      loginEmail = identifier.trim().toLowerCase();

      const existingEmail = await User.findOne({ loginEmail });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "Email already exists.",
        });
      }
    }

    // Identifier is Phone
    else if (phoneRegex.test(identifier)) {
      loginPhone = identifier.trim();

      const existingPhone = await User.findOne({ loginPhone });

      if (existingPhone) {
        return res.status(409).json({
          success: false,
          message: "Phone number already exists.",
        });
      }
    }

    // Invalid Identifier
    else {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email or phone number.",
      });
    }

    // Validate optional contact phone
    if (contactPhone) {
      if (!phoneRegex.test(contactPhone.trim())) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid contact phone number.",
        });
      }
    }

    // Check duplicate contact phone (optional)
    // if (contactPhone) {
    //   const contactExists = await User.findOne({
    //     contactPhone: contactPhone.trim(),
    //   });

    // if (contactExists) {
    //   return res.status(409).json({
    //     success: false,
    //     message: "Contact phone number already exists.",
    //   });
    //}
    //}

    const user = await User.create({
      name: name.trim(),
      loginEmail,
      loginPhone,
      contactPhone: contactPhone?.trim() || "",
      password,
    });

    const token = generateToken(user._id);

    return sendToken({
      res,
      token,
      user,
      statusCode: 201,
      message: "User registered successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Login User
// POST /api/users/login
// Public

export const loginUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    // Validation
    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Email/Phone and password are required.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[6-9]\d{9}$/;

    let user;

    // Login with Email
    if (emailRegex.test(identifier)) {
      user = await User.findOne({
        loginEmail: identifier.trim().toLowerCase(),
      }).select("+password");
    }

    // Login with Phone
    else if (phoneRegex.test(identifier)) {
      user = await User.findOne({
        loginPhone: identifier.trim(),
      }).select("+password");
    }

    // Invalid Identifier
    else {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email or phone number.",
      });
    }

    // User not found
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials.",
      });
    }

    // Check account status
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
    }

    // Compare password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials.",
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT
    const token = generateToken(user._id);

    return sendToken({
      res,
      token,
      user,
      statusCode: 200,
      message: "login successful",
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const logoutUser = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful.",
    });
  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: req.user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const updateMyProfile = async (req, res) => {
  try {
    const { name, contactPhone } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Update name
    if (name) {
      user.name = name.trim();
    }

    // Update contact phone
    if (contactPhone) {
      const phoneRegex = /^[6-9]\d{9}$/;

      if (!phoneRegex.test(contactPhone.trim())) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid contact phone number.",
        });
      }

      // Check duplicate contact phone
      const existingUser = await User.findOne({
        contactPhone: contactPhone.trim(),
        _id: { $ne: user._id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Contact phone number already exists.",
        });
      }

      user.contactPhone = contactPhone.trim();
    }

    // Update profile image
    if (req.file) {
      if (user.profileImage?.public_id) {
        await cloudinary.uploader.destroy(user.profileImage.public_id);
      }

      user.profileImage = {
        url: req.file.path,
        public_id: req.file.filename,
      };
    }
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: {
        _id: user._id,
        name: user.name,
        loginEmail: user.loginEmail,
        loginPhone: user.loginPhone,
        contactPhone: user.contactPhone,
        role: user.role,
        profileImage: user.profileImage,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error("Update Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

// Delete My Account (Soft Delete)
// DELETE /api/users/deleteacc
// Private

export const deleteMyAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Soft Delete
    user.isActive = false;

    await user.save();

    // Clear JWT Cookie
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res.status(200).json({
      success: true,
      message: "Your account has been deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Account Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};
