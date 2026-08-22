import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import YoutubeConnection from '../models/YoutubeConnection.js';

// ─── Build OAuth2 client from env ───────────────────────────────────────────
function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

// ─── Generate Google consent screen URL ─────────────────────────────────────
export function getAuthUrl() {
  const oauth2Client = getOAuthClient();
  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/youtube.upload',
      'https://www.googleapis.com/auth/youtube.force-ssl',
      'https://www.googleapis.com/auth/youtube.readonly',
      'https://www.googleapis.com/auth/userinfo.profile',
    ],
  });
}

// ─── Exchange authorization code for tokens ─────────────────────────────────
export async function exchangeCode(code) {
  const oauth2Client = getOAuthClient();
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

// ─── Attach tokens to an OAuth client instance ──────────────────────────────
function buildAuthenticatedClient(tokens) {
  const oauth2Client = getOAuthClient();
  oauth2Client.setCredentials(tokens);

  // Auto-persist refreshed tokens to MongoDB
  oauth2Client.on('tokens', async (newTokens) => {
    try {
      const updateData = { accessToken: newTokens.access_token };
      if (newTokens.refresh_token) {
        updateData.refreshToken = newTokens.refresh_token;
      }
      await YoutubeConnection.updateOne({}, { $set: updateData });
      console.log('[youtubeService] OAuth access token auto-refreshed and saved to DB.');
    } catch (err) {
      console.error('[youtubeService] Failed to auto-persist refreshed tokens:', err.message);
    }
  });

  return oauth2Client;
}

// ─── Fetch channel info ──────────────────────────────────────────────────────
export async function getChannelInfo(tokens) {
  const auth = buildAuthenticatedClient(tokens);
  const youtube = google.youtube({ version: 'v3', auth });

  const response = await youtube.channels.list({
    part: ['snippet', 'statistics'],
    mine: true,
  });

  const channel = response.data.items?.[0];
  if (!channel) throw new Error('No YouTube channel found for this account.');

  return {
    channelId: channel.id,
    channelName: channel.snippet.title,
    channelThumbnail: channel.snippet.thumbnails?.default?.url || '',
    subscriberCount: channel.statistics?.subscriberCount || '0',
  };
}

// ─── Upload video to YouTube ─────────────────────────────────────────────────
export async function uploadVideo(tokens, { title, description, tags, thumbnailPath, videoPath }) {
  const auth = buildAuthenticatedClient(tokens);
  const youtube = google.youtube({ version: 'v3', auth });

  // 1. Insert video (resumable upload)
  const videoStream = fs.createReadStream(videoPath);
  const videoMeta = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title,
        description,
        tags: tags || [],
        categoryId: '22', // People & Blogs — suitable default
      },
      status: {
        privacyStatus: 'public',
      },
    },
    media: {
      body: videoStream,
    },
  });

  const youtubeId = videoMeta.data.id;

  // 2. Set custom thumbnail if provided
  if (thumbnailPath && fs.existsSync(thumbnailPath)) {
    try {
      const thumbStream = fs.createReadStream(thumbnailPath);
      await youtube.thumbnails.set({
        videoId: youtubeId,
        media: { body: thumbStream },
      });
    } catch (thumbErr) {
      // Thumbnail upload is best-effort; don't fail the whole operation
      console.warn('[youtubeService] Thumbnail upload failed:', thumbErr.message);
    }
  }

  // 3. Return the uploaded video data
  const videoDetails = await youtube.videos.list({
    part: ['snippet', 'statistics'],
    id: [youtubeId],
  });

  const item = videoDetails.data.items?.[0];
  return {
    youtubeId,
    title: item?.snippet?.title || title,
    description: item?.snippet?.description || description,
    thumbnailUrl: item?.snippet?.thumbnails?.medium?.url || '',
    viewCount: item?.statistics?.viewCount || '0',
  };
}

// ─── Delete video from YouTube ────────────────────────────────────────────────
export async function deleteVideo(tokens, youtubeId) {
  const auth = buildAuthenticatedClient(tokens);
  const youtube = google.youtube({ version: 'v3', auth });
  await youtube.videos.delete({ id: youtubeId });
}

// ─── Update video metadata (title + description) ─────────────────────────────
export async function updateVideoMetadata(tokens, youtubeId, { title, description }) {
  const auth = buildAuthenticatedClient(tokens);
  const youtube = google.youtube({ version: 'v3', auth });

  // Must fetch categoryId first (required field in update)
  const existing = await youtube.videos.list({ part: ['snippet'], id: [youtubeId] });
  const snippet = existing.data.items?.[0]?.snippet || {};

  await youtube.videos.update({
    part: ['snippet'],
    requestBody: {
      id: youtubeId,
      snippet: {
        title,
        description,
        categoryId: snippet.categoryId || '22',
        tags: snippet.tags || [],
      },
    },
  });
}

// ─── Fetch all videos from YouTube uploads playlist ──────────────────────────
export async function getChannelVideos(tokens) {
  const auth = buildAuthenticatedClient(tokens);
  const youtube = google.youtube({ version: 'v3', auth });

  // 1. Fetch channel details to find the uploads playlist ID
  const channelResponse = await youtube.channels.list({
    part: ['contentDetails'],
    mine: true,
  });

  const uploadsPlaylistId = channelResponse.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) return [];

  // 2. Fetch the videos from the uploads playlist (up to 50 latest videos)
  const playlistItemsResponse = await youtube.playlistItems.list({
    part: ['snippet'],
    playlistId: uploadsPlaylistId,
    maxResults: 50,
  });

  const items = playlistItemsResponse.data.items || [];
  const videoIds = items.map(item => item.snippet?.resourceId?.videoId).filter(Boolean);

  // 3. Batch fetch video statistics (view counts)
  let statsMap = {};
  if (videoIds.length > 0) {
    try {
      const videosResponse = await youtube.videos.list({
        part: ['statistics'],
        id: videoIds,
      });
      (videosResponse.data.items || []).forEach(v => {
        statsMap[v.id] = v.statistics?.viewCount || '0';
      });
    } catch (err) {
      console.warn('[youtubeService] Failed to fetch video statistics:', err.message);
    }
  }

  // 4. Format and return details
  return items.map(item => {
    const snippet = item.snippet;
    const videoId = snippet?.resourceId?.videoId;
    return {
      youtubeId: videoId,
      title: snippet?.title || '',
      description: snippet?.description || '',
      thumbnailUrl: snippet?.thumbnails?.medium?.url || snippet?.thumbnails?.default?.url || '',
      viewCount: statsMap[videoId] || '0',
      uploadedAt: snippet?.publishedAt || new Date(),
    };
  });
}

