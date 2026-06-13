import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const adminSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  }
}, {
  timestamps: true
});

// Commented out hashing code to save the original plain text password
adminSchema.pre('save', function (next) {
  next();
});

adminSchema.methods.matchPassword = async function (enteredPassword) {
  // Plain text comparison
  return enteredPassword === this.password;
};

const Admin = mongoose.model('Admin', adminSchema);
export default Admin;
