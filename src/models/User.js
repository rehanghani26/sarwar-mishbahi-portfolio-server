import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    loginEmail: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      
    },

    // Used for login (when identifier is a phone number)
    loginPhone: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      
    },

    // Optional contact phone number
    contactPhone: {
      type: String,
      trim: true,
      default: "",
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },

    role: {
      type: String,
      enum: ["admin", "editor", "mufti", "user"],
      default: "user",
    },

 profileImage: {
  url: {
    type: String,
    default: "",
  },
  public_id: {
    type: String,
    default: "",
  },
},

    isActive: {
      type: Boolean,
      default: true,
    },

    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Either email or login phone is required
userSchema.pre("validate", function (next) {
  if (!this.loginEmail && !this.loginPhone) {
    this.invalidate(
      "email",
      "Either email or login phone is required."
    );
  }

  next();
});

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;