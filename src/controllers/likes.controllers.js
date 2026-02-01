import mongoose, { isValidObjectId } from "mongoose";
import { Like } from "../models/like.model.js";
import { Video } from "../models/video.models.js";
import { Comment } from "../models/comment.model.js";
import { Tweet } from "../models/tweet.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/* ================= TOGGLE VIDEO LIKE ================= */

const toggleVideoLike = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const userId = req.user._id;

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video id");
    }

    const video = await Video.findById(videoId);
    if (!video) {
        throw new ApiError(404, "Video not found");
    }

    const alreadyLiked = await Like.findOne({
        video: videoId,
        likedBy: userId
    });

    let isLiked;

    if (alreadyLiked) {
        await Like.findByIdAndDelete(alreadyLiked._id);
        isLiked = false;
    } else {
        await Like.create({
            video: videoId,
            likedBy: userId
        });
        isLiked = true;
    }

    return res.status(200).json(
        new ApiResponse(200, isLiked, "Video like toggled successfully")
    );
});

/* ================= TOGGLE COMMENT LIKE ================= */

const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const userId = req.user._id;

    if (!isValidObjectId(commentId)) {
        throw new ApiError(400, "Invalid comment id");
    }

    const comment = await Comment.findById(commentId);
    if (!comment) {
        throw new ApiError(404, "Comment not found");
    }

    const alreadyLiked = await Like.findOne({
        comment: commentId,
        likedBy: userId
    });

    let isLiked;

    if (alreadyLiked) {
        await Like.findByIdAndDelete(alreadyLiked._id);
        isLiked = false;
    } else {
        await Like.create({
            comment: commentId,
            likedBy: userId
        });
        isLiked = true;
    }

    return res.status(200).json(
        new ApiResponse(200, isLiked, "Comment like toggled successfully")
    );
});

/* ================= TOGGLE TWEET LIKE ================= */

const toggleTweetLike = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;
    const userId = req.user._id;

    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweet id");
    }

    const tweet = await Tweet.findById(tweetId);
    if (!tweet) {
        throw new ApiError(404, "Tweet not found");
    }

    const alreadyLiked = await Like.findOne({
        tweet: tweetId,
        likedBy: userId
    });

    let isLiked;

    if (alreadyLiked) {
        await Like.findByIdAndDelete(alreadyLiked._id);
        isLiked = false;
    } else {
        await Like.create({
            tweet: tweetId,
            likedBy: userId
        });
        isLiked = true;
    }

    return res.status(200).json(
        new ApiResponse(200, isLiked, "Tweet like toggled successfully")
    );
});

/* ================= GET LIKED VIDEOS ================= */

const getLikedVideos = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    const likedVideos = await Like.aggregate([
        {
            $match: {
                likedBy: new mongoose.Types.ObjectId(userId),
                video: { $exists: true }
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "video",
                foreignField: "_id",
                as: "video"
            }
        },
        { $unwind: "$video" },
        {
            $replaceRoot: {
                newRoot: "$video"
            }
        }
    ]);

    return res.status(200).json(
        new ApiResponse(200, likedVideos, "Liked videos fetched successfully")
    );
});

export {
    toggleVideoLike,
    toggleCommentLike,
    toggleTweetLike,
    getLikedVideos
};
