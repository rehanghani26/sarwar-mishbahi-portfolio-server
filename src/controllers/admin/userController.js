import User from "../../models/User.js"
import mongoose from "mongoose";


// Get All Users
// GET /api/admin/users
// Private (Admin)

//test
// {
// agination
// Search
// Role Filter
// Active/Inactive Filter
// Latest users first
// Password hidden
// Clean response
// }

// GET /api/admin/users
// GET /api/admin/users?page=2&limit=20
// GET /api/admin/users?search=shadab
// GET /api/admin/users?role=User
// GET /api/admin/users?isActive=true,
// GET /api/admin/users?page=1&limit=10&search=ali&role=user&isActive=true

export const getAllUsers = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, role, isActive } = req.query;

    const filter = {};

    // Search by name, email or login phone
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { loginPhone: { $regex: search, $options: "i" } },
      ];
    }

    // Filter by role
    if (role) {
      filter.role = role;
    }

    // Filter by active/inactive
    if (isActive !== undefined) {
      filter.isActive = isActive === "true";
    }

    const totalUsers = await User.countDocuments(filter);

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully.",
      data: users,

      pagination: {
        totalUsers,
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        pageSize: limit,
        hasNextPage: page * limit < totalUsers,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get All Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



// Get User By ID
// GET /api/admin/users/:id
// Private (Admin)



export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    // Find user
    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User fetched successfully.",
      data: user,
    });
  } catch (error) {
    console.error("Get User By ID Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};




//Name
// ogin Email
//Login Phone
//Contact Phone
//Role
//isActive

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      loginEmail,
      loginPhone,
      contactPhone,
      role,
      isActive,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^[6-9]\d{9}$/;

    // Update Name
    if (name) {
      user.name = name.trim();
    }

    // Update Login Email
    if (loginEmail) {
      if (!emailRegex.test(loginEmail)) {
        return res.status(400).json({
          success: false,
          message: "Invalid email address.",
        });
      }

      const existingEmail = await User.findOne({
        loginEmail: loginEmail.toLowerCase().trim(),
        _id: { $ne: user._id },
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "Email already exists.",
        });
      }

      user.loginEmail = loginEmail.toLowerCase().trim();
    }

    // Update Login Phone
    if (loginPhone) {
      if (!phoneRegex.test(loginPhone)) {
        return res.status(400).json({
          success: false,
          message: "Invalid login phone number.",
        });
      }

      const existingPhone = await User.findOne({
        loginPhone: loginPhone.trim(),
        _id: { $ne: user._id },
      });

      if (existingPhone) {
        return res.status(409).json({
          success: false,
          message: "Login phone already exists.",
        });
      }

      user.loginPhone = loginPhone.trim();
    }

    // Update Contact Phone
    if (contactPhone) {
      if (!phoneRegex.test(contactPhone)) {
        return res.status(400).json({
          success: false,
          message: "Invalid contact phone number.",
        });
      }

      user.contactPhone = contactPhone.trim();
    }

    // Update Role
    if (role) {
      user.role = role;
    }

    // Update Status
    if (typeof isActive === "boolean") {
      user.isActive = isActive;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User updated successfully.",
      data: {
        _id: user._id,
        name: user.name,
        loginEmail: user.loginEmail,
        loginPhone: user.loginPhone,
        contactPhone: user.contactPhone,
        role: user.role,
        profileImage: user.profileImage,
        isActive: user.isActive,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error("Update User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};





// Delete User (Soft Delete)
// DELETE /api/admin/users/:id
// Private (Admin)

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Prevent deleting another admin
    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin account cannot be deleted.",
      });
    }

    // Soft delete
    user.isActive = false;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User deleted successfully.",
    });
  } catch (error) {
    console.error("Delete User Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};