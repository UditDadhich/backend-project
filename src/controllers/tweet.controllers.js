import mongoose, { isValidObjectId } from "mongoose"
import {Tweet} from "../models/tweet.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"

const createTweet = asyncHandler(async (req, res) => {
    //TODO: create tweet
    
    //Get the content
    //Check for empty content
    //Put the content in db

    const {content} = req.body;

    if(!content || content.trim() === ""){
        throw new ApiError(400 , "Tweet can't be empty")
    }

    const tweet = await Tweet.create({
        content: content.trim(),
        owner: req.user._id
    })

    return res
    .status(200)
    .json(new ApiResponse (200 , tweet , "Tweet create successfully"))
})

const getUserTweets = asyncHandler(async (req, res) => {
    // TODO: get user tweets
    // get user 
    // show user Tweets in response

    const user = req.user

    if(!user){
        return new ApiError(401 , "Unauthorized user.")
    }

    const getTweets = (await Tweet.find({owner: user._id}).sort({createdAt: -1}))

    return res
    .status(200)
    .json(new ApiResponse(200 , getTweets , "Your tweets are fetched successfully"))
})

const updateTweet = asyncHandler(async (req, res) => {
    //TODO: update tweet
    // get user id
    // verify user
    // if user not verified send ApiError
    // if user verified give permission to update
    // Store the updated tweet in database

    const {updatedContent} = req.body
    const tweetId = req.params.tweetId;

    if(!mongoose.isValidObjectId(tweetId)){
        throw new ApiError(400 , "Invalid tweet Id")
    }

    if(!updatedContent || updatedContent.trim() === ""){
        throw new ApiError(400  , "Tweet can't be empty.")
    }

    const tweet = await mongoose.findOneAndUpdate(
        { _id: tweetId, owner: req.user._id },
        { content: updatedContent.trim() },
        { new: true }
    );

    if(!tweet){
        throw new ApiError(404 , "Tweet not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, tweet, "Tweet updated successfully"))
})

const deleteTweet = asyncHandler(async (req, res) => {
    //TODO: delete tweet
    //get user Id
    //verify user Id
    //Delete the content

    const tweetId = req.params.tweetId

    if(!mongoose.isValidObjectId(tweetId)){
        throw new ApiError(400 , "Enter the correct Tweet Id.")
    }

    const deletetweet = await Tweet.findOneAndDelete({_id: tweetId , owner: req.user._id})

    if(!deletetweet){
        throw new ApiError(400 , "You are not allowed to delete this tweet.")
    }

    return res
    .status(200)
    .json(new ApiResponse(200 , {} , "Your tweet was deleted successfully"))
})

export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}