
const sendToken = ({
  res,
  user,
  token,
  statusCode,
  message = "Success",
}) => {
  // Set JWT Cookie
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 365 * 24 * 60 * 60 * 1000, // 1y
  });

  // sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",

  // Send Response
  return res.status(statusCode).json({
    success: true,
    message,
    data: {
      data: {
        _id: user._id,
        name: user.name,
        loginEmail: user.loginEmail,
        loginPhone: user.loginPhone,
        contactPhone: user.contactPhone,
        role: user.role,
        profileImage: user.profileImage,
        isActive: user.isActive
      },
    },
  });
};

export default sendToken;