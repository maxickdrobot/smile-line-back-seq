import express from "express";
import * as postsController from "./posts.controller.js";
import * as postsMiddleware from "./posts.middleware.js";
import { upload } from "../common/middleware/upload.middleware.js";

const router = express.Router();

router.get("/", postsController.getPosts);

router.post(
  "/",
  [
    upload.array("images", 5),
    postsMiddleware.validatePostData,
    postsMiddleware.checkPostImages,
    postsMiddleware.checkEmptyPost,
  ],
  postsController.createPost,
);

router.delete(
  "/:postId",
  [postsMiddleware.checkPostExist, postsMiddleware.checkRootsForDelete],
  postsController.deletePost,
);
router.delete(
  "/comments/:commentId",
  [postsMiddleware.checkCommentExist, postsMiddleware.checkRightsForDeleteComment],
  postsController.deleteComment,
);
router.get("/:postId/comments", [postsMiddleware.checkPostExist], postsController.getComments);
router.post(
  "/:postId/comments",
  [postsMiddleware.checkPostExist, postsMiddleware.validateComments],
  postsController.createComment,
);

router.post("/:postId/like", [postsMiddleware.checkPostExist], postsController.likePost);

router.delete("/:postId/like", [postsMiddleware.checkPostExist], postsController.unlikePost);
export default router;
