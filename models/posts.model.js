import mongoose from "mongoose";
import Comment from "./comments.model.js";

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    text: {
      type: String,
      trim: true,
      maxlength: 5000,
    },

    images: [
      {
        url: String,
        public_id: String,
      },
    ],

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    commentsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);
postSchema.pre("deleteOne", { document: true }, async function () {
  await Comment.deleteMany({ post: this._id });
});
export default mongoose.model("Post", postSchema, "posts");
