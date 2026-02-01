import mongoose, {isValidObjectId} from "mongoose"
import {User} from "../models/user.model.js"
import { Subscription } from "../models/subscription.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"


const toggleSubscription = asyncHandler(async (req, res) => {
    const {channelId} = req.params
    // TODO: toggle subscription

    const user = req.user._id

    const channel = await User.findById(channelId);

    if(!channel){
        throw new ApiError(404 , "Channel not found")
    }

    if(user.toString() === channelId.toString()){
        throw new ApiError(403 , "You cannot subscribe to your channel")
    }

    const alreadySubscribed = await Subscription.findOne({
        subscriber: user,
        channel: channelId
    })

    if(alreadySubscribed){
        await Subscription.deleteOne({
            _id: alreadySubscribed._id
        })

        return res
        .status(200)
        .json(new ApiResponse(200 , null ,"Unsubscribed successfully"))
    }

})

// controller to return subscriber list of a channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const {channelId} = req.params

    const channel = await User.findById(channelId)

    if(!channel){
        throw new ApiError(404 , "Channel not found")
    }

    const subscription = await Subscription.find({channel: channelId})

    const totalSubscribers = await Subscription.countDocuments({channel: channelId})

     return res.status(200).
    json(new ApiResponse(200,{subscription,totalSubscribers},"Subs fetched successfully"))

})

// controller to return channel list to which user has subscribed
const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params

    if(!mongoose.isValidObjectId(subscriberId)){
        throw new ApiError(400 , "Invalid subscriber Id")
    }

    const subscription = await Subscription.find({subscriber: subscriberId})

    if(subscription.length === 0){
        return res
        .status(200)
        .json(new ApiResponse(200 , {subscription: {} , totalSubscriber:0} , "You have not subscribed any channel"))
    }

    const totalSubscriber = subscription.length;

    return res.
    status(200)
    .json(new ApiResponse(200 , {subscription , totalSubscriber} , "Your all subscribed channles are fetched successfully"))
})

export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
}