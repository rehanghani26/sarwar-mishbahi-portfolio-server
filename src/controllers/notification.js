import FCMToken from "../models/FCMToken.js";

// Frontend sirf token bhejega.
// Backend browser, OS aur platform detect karega.
// Guest → Login migration support.
// Duplicate token create nahi hoga.
// findOne() + business logic + save() (maintainable).
// lastSeen update hoga.
// isActive automatically activate hoga.
// Future Android/iOS support.
// Better error handling.
// Controller updated document return karega (future use ke liye).





export const registerFCMToken = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "FCM token is required.",
      });
    }

    const userAgent = req.useragent;

    // Future Ready (Android / iOS)
    const platform =
      req.headers["x-platform"] ||
      (userAgent?.isMobile ? "web-mobile" : "web");

    const device = {
      browser: userAgent?.browser || null,
      version: userAgent?.version || null,
      os: userAgent?.os || null,
      platform: userAgent?.platform || null,
      source: userAgent?.source || null,
    };

    let fcmToken = await FCMToken.findOne({ token });

    // Existing Token
    if (fcmToken) {
      // Guest → Logged In
      if (req.user && !fcmToken.user) {
        fcmToken.user = req.user._id;
      }

      // Existing User Changed (Very Rare Case)
      if (
        req.user &&
        fcmToken.user &&
        fcmToken.user.toString() !== req.user._id.toString()
      ) {
        fcmToken.user = req.user._id;
      }

      fcmToken.platform = platform;
      fcmToken.device = device;
      fcmToken.isActive = true;
      fcmToken.lastSeen = new Date();

      await fcmToken.save();
    } else {
      // First Time Registration
      fcmToken = await FCMToken.create({
        user: req.user?._id || null,
        token,
        platform,
        device,
      });
    }

    return res.status(200).json({
      success: true,
      message: "FCM token registered successfully.",
      data: fcmToken,
    });
  } catch (error) {
    console.error("Register FCM Token Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};