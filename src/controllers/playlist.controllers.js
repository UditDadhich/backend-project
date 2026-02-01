import mongoose, {isValidObjectId} from "mongoose"
import {Playlist} from "../models/playlist.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asyncHandler} from "../utils/asyncHandler.js"
import {Video} from "../models/video.models.js"


const createPlaylist = asyncHandler(async (req, res) => {
    const {name, description} = req.body

    //TODO: create playlist
    const user = req.user._id

    if(!name || name.trim() === ""){
        throw new ApiError(400, "Playlist name is required")
    }

    const playlist = await Playlist.create(
        {
            name,
            description,
            videos: [],
            owner: user
        }
    )
    
    if(!playlist){
        throw new ApiError(400, "There was a error while creating the playlist")
    }
})

const getUserPlaylists = asyncHandler(async (req, res) => {
    const {userId} = req.params
    //TODO: get user playlists
    
    if(!mongoose.isValidObjectId(userId)){
        throw new ApiError(400, "Invalid user Id")
    }

    const playlist = await Playlist.find({owner: userId})

    if(playlist.length === 0){
        return res.status(200)
        .json(new ApiResponse(200, {}, "Your playlist is empty."))
    }

    return res
    .status(200)
    .json(200, playlist, "Your playlist is fetched successfully")
})

const getPlaylistById = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    //TODO: get playlist by id

    if(mongoose.isValidObjectId(playlistId)){
        throw new ApiError(400, "Playlist id is invalid")
    }

    const playlist = await Playlist.findById(playlistId)

    if(!playlist){
        throw new ApiError(404, "Playlist not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, Playlist, "Playlist by id fetched successfully"))
})

const addVideoToPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params

    const userId = req.user._id

    if(mongoose.isValidObjectId(playlistId)){
        throw new ApiError(400, "Playlist id is invalid")
    }

    const playlist = await Playlist.findById(playlistId)

    if(!playlist){
        throw new ApiError(404, "Playlist not found")
    }

    if(playlist.owner.toString() !== userId.toString()){
        throw new ApiError(403, "Unauthorized access")
    }

    const video = await Video.findById(videoId)

    if(!video){
        throw new ApiError(404, "Video not found")
    }

    const isAlreadyAdded = playlist.videos.some(
        (vid) => vid.toString() === videoId
    )

    if(isAlreadyAdded){
        throw new ApiError(400, "Video already added to playlist")
    }

    playlist.videos.push(videoId)

    await playlist.save({validateBeforeSave: false})

    return res
    .status(201)
    .json(new ApiResponse(201, playlist , "Video added successfully to your playlist"))
})

const removeVideoFromPlaylist = asyncHandler(async (req, res) => {
    const {playlistId, videoId} = req.params
    // TODO: remove video from playlist

      if(mongoose.isValidObjectId(playlistId)){
        throw new ApiError(400, "Playlist id is invalid")
    }

    if(mongoose.isValidObjectId(videoId)){
        throw new ApiError(400, "Video id is invalid")
    }

    const userId = req.user._id

    const playlist = await Playlist.findById(playlistId)

    if(playlist.owner.toString() !== userId.toString()){
        throw new ApiError(403, "Unauthorized access")
    }

    if(!playlist){
        throw new ApiError(404, "Playlist not found.")
    }

    if(!playlist.videos.includes(videoId)){
        throw new ApiError(404, "Video not found in playlist.")
    }

    const updatePlaylist = await Playlist.findByIdAndUpdate(
        playlistId,
        {$pull: {videos: videoId}},
        {new: true}
    );

    return res
    .status(200)
    .json(new ApiResponse(200, updatePlaylist , "Video deleted successfully"))
})

const deletePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    // TODO: delete playlist

      if(mongoose.isValidObjectId(playlistId)){
        throw new ApiError(400, "Playlist id is invalid")
    }

    const playlist = await Playlist.findById(playlistId)

     if(!playlist){
        throw new ApiError(404, "Playlist not found.")
    }

    if(playlist.owner.toString() !== req.user._id.toString()){
        throw new ApiError(403, "Unauthorized access")
    }

    await playlist.deleteOne(playlistId);

    return res
    .status(200)
    .json(new ApiResponse(200, {}, "Playlist deleted successfully"))
})

const updatePlaylist = asyncHandler(async (req, res) => {
    const {playlistId} = req.params
    const {name, description} = req.body
    //TODO: update playlist

    if(!mongoose.isValidObjectId(playlistId)){
        throw new ApiError(400, "Invalid playlist id")
    }

    if(!name || name.trim() === ""){
        throw new ApiError(400, "Name field is required")
    }

     if(!description || description.trim() === ""){
        throw new ApiError(400, "Description field is required")
    }

    const playlist = await Playlist.findById(playlistId)

    if(!playlist){
        throw new ApiError(404, "Playlist not found")
    }

    if(playlist.owner.toString() !== req.user._id.toString()){
        throw new ApiError(403, "Unauthorized access")
    }

    const updatePlaylist = await Playlist.findByIdAndUpdate(
        
            playlistId,
            {
                name,
                description
            },
            {new: true}
    )
    return res.status(200).
    json(new ApiResponse(200,updatedPlaylist,"Playlist updated successfully"))

})

export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}