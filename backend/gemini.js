
import axios from "axios";

const geminiResponse = async (command, assistantName, userName) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = "gemini-3-flash-preview"; 
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const prompt = `You are a virtual assistant named ${assistantName} created by ${userName}. You are not Google. You will now now behave like a voice-enabled assistant. 

    Your task is to understand the user's natural language input and respond with a JSON object like this:
    {
    "type":"general" | "google_search" | "youtube_search" | "youtube_play" | "get_time" | "get_date" | "get_day" | "get
    _month" | "calculator_open" | "instagram_open" | "facebook_open" |"weather_show" ,

     "userInput":"<original user input>" {only remove your name from userinput if exists} and agar kisi ne google ya youtube pe kuch search karne ko bola hai to userinpuI me only wo search wala text jaye, 
     
    "response": "< a sort spoken response to read out loud to the user>"
  } 

    Instructions:
    - "type":determine the intent of the user.
    - "userinput":original sentence the user spoke.
    - "response" : "A short voice-friendly reply, e.g., "Sure, playing it now", "Here what i found", "Today is Friday", etc.

    Type meanings: 
    - "general": if it's a factual or informational question. aur agar koi aisa questions puchta hai jiska answer tumhe pata hai usko bhi general ki category me rakho bas short answer dena
    - "google_search" : if user wants to search something on Google.
    - "youtube_search" : if user wants to search something on Youtube.
    - "youtube_play" : if user wants to directly play a video or song.
    - "calculator_open" : if user wants to open a calculator.
    - "instagram_open" : if user wants to open Instagram.
    - "facebook_open" : if user wants to open a facebook.
    - "weather_show" : if user wants to know weather.
    - "get_time" : if user asks for current time.
    - "get_date" : if user asks for today's date.
    - "get_day" : if user asks what day it is.
    - "get_month" : if user asks for current month.

    Important: 
    - Use ${userName} agar koi puche tume kisne banaya
    - Only respond with the JSON object, nothing else.

    now your userInput- ${command}
    `;

    const result = await axios.post(
      url,
      {
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      },
      {
        headers: { "Content-Type": "application/json" },
      }
    );
    return result.data.candidates[0].content.parts[0].text;
    //return result.data;
  } catch (error) {
    console.error("Gemini Error:", error.response?.data || error.message);
    throw error;
  }
};

export default geminiResponse;