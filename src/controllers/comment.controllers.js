import mongoose from "mongoose"
import {Comment} from "../models/comment.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import { Video } from "../models/video.models.js"

const getVideoComments = asyncHandler(async (req, res) => {
    //TODO: get all comments for a video
    const {videoId} = req.params
    //const {page = 1, limit = 10} = req.query

    if(!mongoose.isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid video id")
    }

    const video = await Video.findById(videoId);
    if(!video){
        throw new ApiError(404 , "Video not found.")
    }

    const comments = await Comment.find({video: videoId}).sort({createdAt: -1})

    return res
    .status(200)
    .json(new ApiResponse(200 , comments , "Comments fetched successfully"))

})

const addComment = asyncHandler(async (req, res) => {
    // TODO: add a comment to a video

    const {videoId} = req.params

    const user = req.user._id

    if(!mongoose.isValidObjectId(videoId)){
        throw new ApiError(400 , "Invalid video Id")
    }

    const video = await Video.findById(videoId)
        if(!video){
            throw new ApiError(404 , "Video not found")
        }

        const {content} = req.body

        if(!content || content.trim() === ""){
            throw new ApiError(400 , "Comment can't be empty")
        }

        const comment = await Comment.create({
            content: content.trim(),
            video: videoId,
            owner: user
        })

        return res
        .status(200)
        .json(new ApiResponse(201 , comment , "Your comment added successfully."))
})

const updateComment = asyncHandler(async (req, res) => {
    // TODO: update a comment

    const {commentId} = req.params

    const user = req.user._id
    const {updateContent} = req.body

    if(!mongoose.isValidObjectId(commentId)){
        throw new ApiError(400 , "Invalid comment Id")
    }

    if(!updateContent ||updateContent?.trim() === ""){
        throw new ApiError(400 , "Comment cannot be empty")
    }

    const comment = await Comment.findById(commentId)
    if(!comment){
        throw new ApiError(404 , "Comment not found")
    }

    if(comment.owner.toString() !== user.toString()){
        throw new ApiError(403 , "You are not allowed to update the comment.")
    }

    comment.content = updateContent.trim();

    await comment.save();

    return res
    .status(200)
    .json(new ApiResponse(200 , comment , "Comment updated successfully"))


})

const deleteComment = asyncHandler(async (req, res) => {
    // TODO: delete a comment
    const {commentId} = req.params
    const user = req.user._id
    
    if(!mongoose.isValidObjectId(commentId)){
        throw new ApiError(400, "Invalid comment Id")
    }

    const comment = await Comment.findById(commentId)

    if(!comment){
        throw new ApiError(404 , "Comment not found")
    }

    if(comment.owner.toString() !== user.toString()){
        throw new ApiError(403 , "You are not allowed to delete the comment")
    }

    await comment.deleteOne();

    return res
    .status(200)
    .json(new ApiResponse(200 , {} , "Comment deletd successfully"))
})

export {
    getVideoComments, 
    addComment, 
    updateComment,
     deleteComment
    }