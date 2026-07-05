const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { StatusCodes } = require('http-status-codes');
const model = require('./posts.model');
const ApiError = require('../../common/utils/ApiError');
const env = require('../../common/config/env');

const uploadsDirectory = path.resolve(__dirname, '../../uploads/posts');

const PLATFORM_LABELS = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  website: 'Website'
};

const ensureUploadsDirectory = async () => {
  await fs.promises.mkdir(uploadsDirectory, { recursive: true });
};

const isLocalUpload = (mediaUrl) => typeof mediaUrl === 'string' && mediaUrl.startsWith('/uploads/posts/');

const removeLocalFile = async (mediaUrl) => {
  if (!isLocalUpload(mediaUrl)) return;

  const absolutePath = path.resolve(__dirname, '../..', mediaUrl.replace(/^\//, ''));
  try {
    await fs.promises.unlink(absolutePath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
};

const saveBase64Media = async (mediaBase64) => {
  if (!mediaBase64) return null;

  const match = mediaBase64.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Uploaded file must be a valid image');
  }

  const mimeType = match[1];
  const extension = mimeType.split('/')[1]?.replace('jpeg', 'jpg') || 'png';
  const buffer = Buffer.from(match[2], 'base64');

  if (buffer.length > 5 * 1024 * 1024) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Image file must be 5MB or smaller');
  }

  await ensureUploadsDirectory();
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${extension}`;
  const destination = path.join(uploadsDirectory, filename);
  await fs.promises.writeFile(destination, buffer);

  return `/uploads/posts/${filename}`;
};

const resolveMediaUrl = async ({ mediaUrl, mediaBase64, removeMedia, existingMediaUrl }) => {
  if (removeMedia) {
    await removeLocalFile(existingMediaUrl);
    return null;
  }

  if (mediaBase64) {
    const savedPath = await saveBase64Media(mediaBase64);
    await removeLocalFile(existingMediaUrl);
    return savedPath;
  }

  if (typeof mediaUrl === 'string' && mediaUrl.trim()) {
    if (mediaUrl !== existingMediaUrl) {
      await removeLocalFile(existingMediaUrl);
    }
    return mediaUrl.trim();
  }

  return existingMediaUrl || null;
};

const publishToWebsite = async (postId) => {
  await model.createPublishLog({
    postId,
    platform: 'website',
    publishStatus: 'success',
    responseMessage: 'Published on assessment website',
    publishedAt: new Date()
  });

  return { status: 'success', message: 'Published on website' };
};

const publishToFacebook = async (post, postId) => {
  if (!env.facebookPageId || !env.facebookPageAccessToken) {
    await model.createPublishLog({
      postId,
      platform: 'facebook',
      publishStatus: 'skipped',
      responseMessage: 'Facebook credentials are not configured'
    });

    return { status: 'skipped', message: 'Facebook credentials are not configured' };
  }

  const params = new URLSearchParams();
  params.append('message', `${post.title}\n\n${post.content}`);
  if (post.mediaUrl) params.append('link', post.mediaUrl);
  params.append('access_token', env.facebookPageAccessToken);

  const response = await axios.post(
    `https://graph.facebook.com/${env.facebookGraphVersion}/${env.facebookPageId}/feed`,
    params
  );

  await model.createPublishLog({
    postId,
    platform: 'facebook',
    publishStatus: 'success',
    externalPostId: response.data.id,
    responseMessage: 'Published on Facebook',
    publishedAt: new Date()
  });

  return { status: 'success', message: 'Published on Facebook', externalPostId: response.data.id };
};

const publishToInstagram = async (post, postId) => {
  if (!post.mediaUrl) {
    await model.createPublishLog({
      postId,
      platform: 'instagram',
      publishStatus: 'failed',
      responseMessage: 'Instagram requires mediaUrl'
    });

    return { status: 'failed', message: 'Instagram requires an image URL' };
  }

  if (!env.instagramBusinessAccountId || !env.facebookPageAccessToken) {
    await model.createPublishLog({
      postId,
      platform: 'instagram',
      publishStatus: 'skipped',
      responseMessage: 'Instagram credentials are not configured'
    });

    return { status: 'skipped', message: 'Instagram credentials are not configured' };
  }

  const createContainer = await axios.post(
    `https://graph.facebook.com/${env.facebookGraphVersion}/${env.instagramBusinessAccountId}/media`,
    new URLSearchParams({
      image_url: post.mediaUrl,
      caption: `${post.title}\n\n${post.content}`,
      access_token: env.facebookPageAccessToken
    })
  );

  const publishResponse = await axios.post(
    `https://graph.facebook.com/${env.facebookGraphVersion}/${env.instagramBusinessAccountId}/media_publish`,
    new URLSearchParams({
      creation_id: createContainer.data.id,
      access_token: env.facebookPageAccessToken
    })
  );

  await model.createPublishLog({
    postId,
    platform: 'instagram',
    publishStatus: 'success',
    externalPostId: publishResponse.data.id,
    responseMessage: 'Published on Instagram',
    publishedAt: new Date()
  });

  return { status: 'success', message: 'Published on Instagram', externalPostId: publishResponse.data.id };
};

const publishByPlatform = async (post, postId, platform) => {
  try {
    if (platform === 'website') return await publishToWebsite(postId);
    if (platform === 'facebook') return await publishToFacebook(post, postId);
    if (platform === 'instagram') return await publishToInstagram(post, postId);

    await model.createPublishLog({
      postId,
      platform,
      publishStatus: 'failed',
      responseMessage: 'Unsupported platform'
    });

    return { status: 'failed', message: 'Unsupported platform' };
  } catch (error) {
    const message = error.response?.data?.error?.message || error.message || `Failed to publish to ${PLATFORM_LABELS[platform] || platform}`;

    await model.createPublishLog({
      postId,
      platform,
      publishStatus: 'failed',
      responseMessage: message
    });

    return { status: 'failed', message };
  }
};

const getSelectedPlatforms = (platforms) => Object.entries(platforms)
  .filter(([, isSelected]) => Boolean(isSelected))
  .map(([platform]) => platform);

const validatePlatforms = (payload) => {
  const activePlatforms = getSelectedPlatforms(payload.platforms);

  if (!activePlatforms.length) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Select at least one platform');
  }

  if (payload.platforms.instagram && !payload.mediaUrl && !payload.mediaBase64) {
    throw new ApiError(StatusCodes.BAD_REQUEST, 'Image URL or uploaded image is required for Instagram posting');
  }

  return activePlatforms;
};

const createPost = async (payload, user) => {
  const activePlatforms = validatePlatforms(payload);
  const finalMediaUrl = await resolveMediaUrl({
    mediaUrl: payload.mediaUrl,
    mediaBase64: payload.mediaBase64,
    removeMedia: false,
    existingMediaUrl: null
  });

  const post = await model.createPost({
    title: payload.title,
    content: payload.content,
    mediaUrl: finalMediaUrl,
    createdBy: user?.id,
    websitePublished: Boolean(payload.platforms.website)
  });

  const platformResults = {};
  const publishPayload = {
    title: payload.title,
    content: payload.content,
    mediaUrl: finalMediaUrl
  };

  for (const platform of activePlatforms) {
    const result = await publishByPlatform(publishPayload, post.id, platform);
    platformResults[platform] = result.status;
  }

  return { post, platforms: platformResults };
};

const updatePost = async (postId, payload) => {
  const existingPost = await model.getPostById(postId);
  if (!existingPost) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Post not found');
  }

  const activePlatforms = validatePlatforms(payload);
  const finalMediaUrl = await resolveMediaUrl({
    mediaUrl: payload.mediaUrl,
    mediaBase64: payload.mediaBase64,
    removeMedia: payload.removeMedia,
    existingMediaUrl: existingPost.media_url
  });

  const post = await model.updatePost(postId, {
    title: payload.title,
    content: payload.content,
    mediaUrl: finalMediaUrl,
    websitePublished: Boolean(payload.platforms.website)
  });

  const platformResults = {};
  const publishPayload = {
    title: payload.title,
    content: payload.content,
    mediaUrl: finalMediaUrl
  };

  for (const platform of activePlatforms) {
    const result = await publishByPlatform(publishPayload, post.id, platform);
    platformResults[platform] = result.status;
  }

  return { post, platforms: platformResults };
};

const deletePost = async (postId) => {
  const existingPost = await model.getPostById(postId);
  if (!existingPost) {
    throw new ApiError(StatusCodes.NOT_FOUND, 'Post not found');
  }

  await removeLocalFile(existingPost.media_url);
  await model.deletePost(postId);
};

const getWebsitePosts = async () => model.listWebsitePosts();
const getAdminPosts = async () => model.listAdminPosts();

module.exports = {
  createPost,
  updatePost,
  deletePost,
  getWebsitePosts,
  getAdminPosts
};
