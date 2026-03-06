import express from "express";
import {
  getThumbnailbyId,
  getUserThumbnails,
} from "../controllers/UserController.js";
import protect from "../middleware/auth.js";

const UserRouter = express.Router();

UserRouter.get("/thumbnails", protect, getUserThumbnails);
UserRouter.get("/generate/:id", protect, getThumbnailbyId);

export default UserRouter;
