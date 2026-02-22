import express from "express";
import { askToAssistant, getCurrentUser, updateAssistant } from "../controllers/user.controllers.js";
import isAuth from "../middlewares/isAuth.js";
import upload from "../middlewares/multer.js"
const userRouter=express.Router();


userRouter.get("/current", isAuth, getCurrentUser);
userRouter.put("/update", upload.single("assistantImage"), isAuth, updateAssistant);
userRouter.post("/asktoassistant", isAuth, askToAssistant);

export default userRouter;