import { Router } from "express";
import { changeCurrentPassword, geteUSerChannelProfile, 
        getWatchHistory, loginUser,
        logOutUser, refreshAccessToken,
        registerUser, updateAccountDetails,
        updateUserAvatar, updateUserCoverImage } from "../controllers/user.controllers.js";
import { upload } from "../middlewares/multer.middlewares.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {healthcheck} from "../controllers/healthcheck.controllers.js"

const router = Router();

router.post(
    "/register",
    upload.fields([
        {
            name: "avatar",
            maxCount: 1
        },
        {
            name: "coverImage",
            maxCount: 1
        }
    ]),
    registerUser
);

router.route("/login").post(loginUser)

//Secure routes 
router.route("/logout").post(verifyJWT , logOutUser)

router.route("/refresh-token").post(refreshAccessToken)

router.route("/change-password").post(verifyJWT , changeCurrentPassword)

router.route("/current-user").post(verifyJWT , changeCurrentPassword)

router.route("/update-account").patch(verifyJWT , updateAccountDetails)

router.route("/avatar").patch(verifyJWT , upload.single("avatar") , updateUserAvatar)

router.route("/cover-image").patch(verifyJWT , upload.single("coverImage") , updateUserCoverImage)

router.route("/c/:username").get(verifyJWT , geteUSerChannelProfile)

router.route("/history").get(verifyJWT , getWatchHistory)

router.get("/" , healthcheck)


export default router;
