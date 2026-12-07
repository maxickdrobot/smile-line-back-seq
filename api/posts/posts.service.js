import cloudinary from "../../config/cloudinary.js";
import Post from "../../models/posts.model.js";
import { uploadToCloudinary } from "../common/helpers/uploadToCloudinary.helper.js";
import User from "../../models/users.model.js";
import Comment from "../../models/comments.model.js";
import mongoose from "mongoose";
import { withRetry } from "../common/helpers/retry.helper.js";

export const createPost = async ({ author, text, images }) => {
  const post = await Post.create({
    author,
    text,
    images,
  });

  return await post.populate("author", "username avatar");
};
export const loadImages = async (files) => {
  const uploads = await Promise.all(
    files.map((file) => withRetry(() => uploadToCloudinary(file.buffer, { folder: "posts" }))),
  );

  return uploads.map((u) => ({
    url: u.secure_url,
    public_id: u.public_id,
  }));
};

export const deleteImages = async (files) => {
  if (!files?.length) return;

  await Promise.allSettled(files.map((file) => cloudinary.uploader.destroy(file.public_id)));
};

export const findPostById = async (postId) => {
  return await Post.findById(postId);
};

export const deletePost = async (post) => {
  if (post.images?.length) {
    await deleteImages(post.images);
  }

  await post.deleteOne();

  return post;
};
export const likePost = async (postId, userId) => {
  return Post.findByIdAndUpdate(
    postId,
    {
      $addToSet: { likes: userId },
    },
    { new: true },
  );
};

export const unlikePost = async (postId, userId) => {
  return Post.findByIdAndUpdate(
    postId,
    {
      $pull: { likes: userId },
    },
    { new: true },
  );
};
export const getPosts = async (userId, { limit, cursor }) => {
  const user = await User.findById(userId).lean();

  const authors = [...(user?.friends || []), userId];

  const query = {
    author: { $in: authors },
  };

  if (cursor) {
    const decoded = JSON.parse(cursor);

    query.$or = [
      { createdAt: { $lt: new Date(decoded.createdAt) } },
      {
        createdAt: new Date(decoded.createdAt),
        _id: { $lt: decoded._id },
      },
    ];
  }

  const posts = await Post.find(query)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit)
    .populate("author", "username avatar");

  return posts;
};

export const createComment = async (postId, userId, text) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const comment = await Comment.create([{ post: postId, author: userId, text }], { session });

    await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } }, { session });

    await session.commitTransaction();

    return comment[0];
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

export const getComments = async (postId, { page, limit, skip }) => {
  const comments = await Comment.find({ post: postId })
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .populate("author", "username avatar");

  const total = await Comment.countDocuments({ post: postId });

  return {
    data: comments,
    total,
    page,
    limit,
  };
};

export const deleteComment = async (comment) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    await Comment.deleteOne({ _id: comment._id }, { session });

    await Post.findByIdAndUpdate(
      comment.post,
      {
        $inc: { commentsCount: -1 },
      },
      { session },
    );

    await session.commitTransaction();
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};
export const findCommentById = async (commentId) => {
  return await Comment.findById(commentId);
};
