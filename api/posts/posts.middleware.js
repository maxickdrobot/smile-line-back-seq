import { ERROR_CODES } from "../../constants/errorCodes.js";
import {
  createCommentValidation,
  createPostValidation,
  createValidationMiddleware,
} from "../../utils/validations.util.js";
import { asyncHandler } from "../common/helpers/asyncHandler.helper.js";
import { customError } from "../common/helpers/error.helper.js";
import * as postsService from "./posts.service.js";

export const validatePostData = createValidationMiddleware(createPostValidation);
export const validateComments = createValidationMiddleware(createCommentValidation);

export const checkPostImages = (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next();
  }

  const allowedMimeTypes = ["image/jpeg", "image/png", "image/webp"];

  for (const file of req.files) {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw customError(400, ERROR_CODES.VALIDATION_ERROR, "Invalid image format");
    }

    if (file.size > 10 * 1024 * 1024) {
      throw customError(400, ERROR_CODES.VALIDATION_ERROR, "Image too large");
    }
  }

  next();
};

export const checkEmptyPost = (req, res, next) => {
  const { text } = req.body;

  if ((!text || !text.trim()) && (!req.files || req.files.length === 0)) {
    throw customError(400, ERROR_CODES.VALIDATION_ERROR, "Post cannot be empty");
  }

  next();
};

export const checkPostExist = asyncHandler(async (req, res, next) => {
  const { postId } = req.params;

  const post = await postsService.findPostById(postId);

  if (!post) {
    throw customError(404, ERROR_CODES.POST_NOT_FOUND, "Post not found");
  }

  req.post = post;
  next();
});

export const checkRootsForDelete = (req, res, next) => {
  const userId = req.user._id;
  const post = req.post;

  if (post.author.toString() !== userId.toString()) {
    throw customError(403, ERROR_CODES.FORBIDDEN, "You can't delete this post");
  }

  req.post = post;
  next();
};

export const checkCommentExist = asyncHandler(async (req, res, next) => {
  const { commentId } = req.params;

  const comment = await postsService.findCommentById(commentId);

  if (!comment) {
    throw createError(404, "Comment not found");
  }

  req.comment = comment;

  next();
});

export const checkRightsForDeleteComment = asyncHandler(async (req, res, next) => {
  const { comment } = req;

  if (comment.author.toString() !== req.user._id.toString()) {
    throw createError(403, "No rights to delete comment");
  }

  next();
});
