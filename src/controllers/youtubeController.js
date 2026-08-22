import fs from "fs";
import YoutubeConnection from "../models/YoutubeConnection.js";
import YoutubeVideo from "../models/YoutubeVideo.js";
import * as youtubeService from "../utils/youtubeService.js";

// ─── GET /api/youtube/auth-url ────────────────────────────────────────────────
// Returns the Google consent screen URL for the frontend to redirect to
export const getAuthUrl = (req, res) => {
  try {
    const url = youtubeService.getAuthUrl();
    res.json({ success: true, url });
  } catch (error) {
    console.error("[youtube] getAuthUrl error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── GET /api/youtube/oauth/callback ─────────────────────────────────────────
// Google redirects here after user grants permission.
// Exchanges code → tokens, fetches channel info, saves/updates connection,
// then redirects browser back to the admin YouTube manager page.
export const handleOAuthCallback = async (req, res) => {
  const { code, error } = req.query;

  if (error) {
    return res.redirect(
      `${process.env.FRONTEND_URL || "http://localhost:5173"}/admin/youtube?error=access_denied`
    );
  }

  if (!code) {
    return res
      .status(400)
      .json({ success: false, message: "Authorization code missing." });
  }

  try {
    // 1. Exchange code for tokens
    const tokens = await youtubeService.exchangeCode(code);

    // 2. Fetch channel info
    const channelInfo = await youtubeService.getChannelInfo(tokens);

    // 3. Save / replace the connection (singleton — always one doc)
    await YoutubeConnection.deleteMany({});
    await YoutubeConnection.create({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      channelId: channelInfo.channelId,
      channelName: channelInfo.channelName,
      channelThumbnail: channelInfo.channelThumbnail,
      subscriberCount: channelInfo.subscriberCount,
      lastSyncedAt: new Date(),
    });

    // 4. Redirect browser back to admin panel
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    res.redirect(`${frontendUrl}/admin/youtube?connected=true`);
  } catch (err) {
    console.error("[youtube] OAuth callback error:", err);
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    res.redirect(
      `${frontendUrl}/admin/youtube?error=${encodeURIComponent(err.message)}`
    );
  }
};

// ─── GET /api/youtube/connection ─────────────────────────────────────────────
export const getConnectionStatus = async (req, res) => {
  try {
    const connection = await YoutubeConnection.findOne().select(
      "-accessToken -refreshToken"
    );
    res.json({ success: true, connection: connection || null });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── DELETE /api/youtube/connection ──────────────────────────────────────────
export const disconnect = async (req, res) => {
  try {
    await YoutubeConnection.deleteMany({});
    res.json({ success: true, message: "YouTube channel disconnected." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── POST /api/youtube/upload ─────────────────────────────────────────────────
export const uploadVideo = async (req, res) => {
  const videoFile = req.files?.video?.[0];
  const thumbnailFile = req.files?.thumbnail?.[0];

  if (!videoFile) {
    return res
      .status(400)
      .json({ success: false, message: "Video file is required." });
  }

  // Helper: clean up temp files on error
  const cleanup = () => {
    try {
      if (videoFile?.path) fs.unlinkSync(videoFile.path);
    } catch (_) {}
    try {
      if (thumbnailFile?.path) fs.unlinkSync(thumbnailFile.path);
    } catch (_) {}
  };

  try {
    const connection = await YoutubeConnection.findOne();
    if (!connection) {
      cleanup();
      return res
        .status(400)
        .json({ success: false, message: "No YouTube channel connected." });
    }

    const tokens = {
      access_token: connection.accessToken,
      refresh_token: connection.refreshToken,
    };

    const { title, description, tags: rawTags } = req.body;
    const tags = rawTags
      ? rawTags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    const result = await youtubeService.uploadVideo(tokens, {
      title,
      description,
      tags,
      videoPath: videoFile.path,
      thumbnailPath: thumbnailFile?.path || null,
    });

    // Save record in DB
    const video = await YoutubeVideo.create({
      youtubeId: result.youtubeId,
      title: result.title,
      description: result.description,
      tags,
      thumbnailUrl: result.thumbnailUrl,
      viewCount: result.viewCount,
    });

    // Update last sync time
    await YoutubeConnection.updateOne({}, { lastSyncedAt: new Date() });

    cleanup();
    res.status(201).json({ success: true, video });
  } catch (error) {
    cleanup();
    console.error("[youtube] upload error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── GET /api/youtube/videos ──────────────────────────────────────────────────
export const getVideos = async (req, res) => {
  try {
    const connection = await YoutubeConnection.findOne();
    if (connection) {
      const tokens = {
        access_token: connection.accessToken,
        refresh_token: connection.refreshToken,
      };

      try {
        console.log(
          "[youtubeController] Syncing videos. Connection exists for channel:",
          connection.channelName
        );
        console.log(
          "[youtubeController] Tokens present - AccessToken:",
          !!tokens.access_token,
          "RefreshToken:",
          !!tokens.refresh_token
        );

        // Fetch latest videos directly from YouTube
        const ytVideos = await youtubeService.getChannelVideos(tokens);
        console.log(
          "[youtubeController] Fetched video items count from YouTube:",
          ytVideos.length
        );

        // Sync to MongoDB (Upsert by youtubeId)
        let upsertedCount = 0;
        for (const video of ytVideos) {
          await YoutubeVideo.findOneAndUpdate(
            { youtubeId: video.youtubeId },
            {
              $set: {
                title: video.title,
                description: video.description,
                thumbnailUrl: video.thumbnailUrl,
                viewCount: video.viewCount,
                uploadedAt: video.uploadedAt,
              },
            },
            { upsert: true, new: true }
          );
          upsertedCount++;
        }
        console.log(
          "[youtubeController] Successfully synced/upserted",
          upsertedCount,
          "videos to MongoDB."
        );

        // Update last synced timestamp
        await YoutubeConnection.updateOne({}, { lastSyncedAt: new Date() });
      } catch (ytError) {
        console.error(
          "[youtubeController] Failed to sync videos from YouTube:",
          ytError
        );
      }
    }

    // Retrieve synced videos from DB, sorted by upload date
    const videos = await YoutubeVideo.find().sort({ uploadedAt: -1 });
    res.json({ success: true, videos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── PUT /api/youtube/videos/:id ──────────────────────────────────────────────
export const updateVideo = async (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body;

  try {
    const video = await YoutubeVideo.findById(id);
    if (!video)
      return res
        .status(404)
        .json({ success: false, message: "Video not found." });

    const connection = await YoutubeConnection.findOne();
    if (!connection)
      return res
        .status(400)
        .json({ success: false, message: "No YouTube channel connected." });

    const tokens = {
      access_token: connection.accessToken,
      refresh_token: connection.refreshToken,
    };

    // Update on YouTube
    await youtubeService.updateVideoMetadata(tokens, video.youtubeId, {
      title,
      description,
    });

    // Update in DB
    video.title = title;
    video.description = description;
    await video.save();

    res.json({ success: true, video });
  } catch (error) {
    console.error("[youtube] update error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── DELETE /api/youtube/videos/:id ───────────────────────────────────────────
export const deleteVideo = async (req, res) => {
  const { id } = req.params;

  try {
    const video = await YoutubeVideo.findById(id);
    if (!video)
      return res
        .status(404)
        .json({ success: false, message: "Video not found." });

    const connection = await YoutubeConnection.findOne();
    if (connection) {
      const tokens = {
        access_token: connection.accessToken,
        refresh_token: connection.refreshToken,
      };
      try {
        await youtubeService.deleteVideo(tokens, video.youtubeId);
      } catch (ytErr) {
        // If already deleted on YouTube, still remove from DB
        console.warn("[youtube] YouTube delete warning:", ytErr.message);
      }
    }

    await YoutubeVideo.findByIdAndDelete(id);
    res.json({ success: true, message: "Video deleted." });
  } catch (error) {
    console.error("[youtube] delete error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
