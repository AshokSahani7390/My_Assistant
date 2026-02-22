
import geminiResponse from "../gemini.js";
import User from "../models/user.model.js";
import moment from "moment/moment.js";
export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(400).json({ message: "user not found" });
    }

    return res.status(200).json(user);
  } catch (err) {
    return res.status(400).json({ message: "get current user error" });
  }
};

export const updateAssistant = async (req, res) => {
  try {
    const { assistantName, imageUrl } = req.body;
    if (!assistantName) {
      return res.status(400).json({ message: "Assistant name required" });
    }
    let finalImage;
    if (req.file) {
      const upload = await uploadOnCloudinary(req.file.path);
      finalImage = upload.secure_url;
    } else if (imageUrl) {
      finalImage = imageUrl;
    } else {
      return res.status(400).json({ message: "image required " });
    }
    console.log(req.file);
    console.log(req.body);

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        assistantName,
        assistantImage: finalImage,
      },
      { new: true },
    ).select("-password");

    return res.status(200).json(user);
  } catch (err) {
    return res.status(400).json({ message: "update assistant  error" });
  }
};

export const askToAssistant = async (req, res) => {
  try {
    const {command } = req.body;
    const user = await User.findById(req.userId);
    user.history.push(command);
    user.save();
    const userName = user.name;
    const assistantName = user.assistantName;
    const result = await geminiResponse(command, assistantName, userName);
    let geminiResult;
    try{
      geminiResult = JSON.parse(result);
    }catch(err){
      console.log("Invalid JSON from Gemini:", result);
      return res.status(500).json({
        response: "Invalid response format from Ai"
      });
    }

    const type = geminiResult.type;

    switch (type) {
      case "get_date":
        return res.json({
          type,
          userInput: geminiResult.userInput,
          response: `current date is ${moment().format("YYYY-MM-DD")}`,
        });
      case "get_time":
        return res.json({
          type,
          userInput: geminiResult.userInput,
          response: `current time is ${moment().format("HH:mm A")}`,
        });
      case "get_day":
        return res.json({
          type,
          userInput: geminiResult.userInput,
          response: `today is ${moment().format("dddd")}`,
        });
      case "get_month":
        return res.json({
          type,
          userInput: geminiResult.userInput,
          response: `current month is ${moment().format("MMMM")}`,
        });
      case "google_search":
      case "youtube_search":
      case "youtube_play":
      case "general":
      case "calculator_open":
      case "instagram_open":
      case "facebook_open":
      case "weather-show":
        return res.json({
            type,
            userInput:geminiResult.userInput,
            response: geminiResult.response,
        })
        default:
            return res.status(400).json({response : "I didn't understand that command"});
    }
  } catch (err) {
     return res.status(400).json({response : "Ask assistant error"});
    }
};
