import React, { useContext, useRef, useState } from 'react'
import { userDataContext } from '../context/userContext';
import {useNavigate}
 from "react-router-dom";
import axios from 'axios';
import { useEffect } from 'react';
import aiImg from "../assets/ai.gif";
import userImg from "../assets/user.gif";
import { CgMenuRight } from "react-icons/cg";
import { RxCross1 } from "react-icons/rx";

function Home() {
  const {userData, serverUrl, setUserData, getGeminiResponse} = useContext(userDataContext);
  const navigate= useNavigate();
  const [listening, setListening] = useState(false);
  const [userText, setUserText] = useState("");
  const [aiText, setAiText] = useState("");
  const isSpeakingRef = useRef(false);
  const recognitionRef = useRef(null);
  const [ham, setHam] = useState(false);
  const isRecognizingRef = useRef(false);
  const synth = window.speechSynthesis

  const handleLogOut = async() => {
     try {
      const result = await axios.get(`${serverUrl}/api/auth/logout`, {withCredentials: true});
      navigate("/signin");
      setUserData(null);
     } catch (err) {
      setUserData(null);
      console.log(err);
     }
  }

  const startRecognition = () => {
    if(!isSpeakingRef.current && !isRecognizingRef.current){
    try {
      recognitionRef.current?.start();
      console.log("Recognition requested to start");
    } catch (err) {
      if(err.name !=="InvalidStateError" ){

      console.log("Start error:", err);
      }
    }
  }
  };

  const speak = (text) => {
    const utterence = new SpeechSynthesisUtterance(text);
    utterence.lang = 'hi-IN';
    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find(v => v.lang === 'hi-IN');
    if(hindiVoice){
      utterence.voice = hindiVoice;
    }

    isSpeakingRef.current = true;
    utterence.onend = ()=> {
      setAiText("");
      isSpeakingRef.current = false;
      setTimeout(() => {
         startRecognition();
      }, 800);
    }
    synth.cancel();
    synth.speak(utterence);

  };

  const handleCommand = (data) => {
    if(!data) return;
    const {type, userInput, response} = data;
    if(!type) return;
    if(type === "google_search"){
      const query = encodeURIComponent(userInput);
      window.open(`https://www.google.com/search?q=${query}`, "_blank");
  }
  if(type === "calculator_open"){
    window.open("https://www.online-calculator.com/", "_blank");
  }

  if(type === "instagram_open"){
    window.open("https://www.instagram.com/", "_blank");
  }
  if(type === "facebook_open"){
    window.open("https://www.facebook.com/", "_blank");
  }
  if(type === "weather_show"){
    window.open("https://www.google.com/search?q=weather", "_blank");
  }

  if(type === "youtube_search"){
    const query = encodeURIComponent(userInput);
    window.open(`https://www.youtube.com/results?search_query=${query}`, "_blank");

  }
   if(type === "youtube_play"){
    const query = encodeURIComponent(userInput);
    window.open(`https://www.youtube.com/results?search_query=${query}`, "_blank");

  }
}

   useEffect(() => {
    const SpeechRecognition =window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous=true,
    recognition.lang="en-US",
    recognition.interimResults = false;

    recognitionRef.current = recognition;

    let isMouted = true;

    const startTimeout = setTimeout(() => {
      if(isMouted && !isSpeakingRef.current && !isRecognizingRef.current){
      try {
        recognition.start();
        console.log("Recognition requested to start");       
      }catch(err) {
        if(err.name !== "InvalidStateError"){
          console.log(err);
        }
      }
    }
   }, 1000);
  
    recognition.onstart= () => {
      isRecognizingRef.current = true;
      setListening(true);
    };

    recognition.onend = () => {
      isRecognizingRef.current = false;
      setListening(false);
      if(isMouted && !isSpeakingRef.current){
        setTimeout(() => {
          if(isMouted){
            try {
              recognition.start();
              console.log("Recognition restarted");
            } catch (err) {
              if(err.name !== "InvalidStateError") console.error(err);
            }
          }
        }, 1000);
      }
    };

  recognition.onerror = (event) => {
      console.warn("Recognition error:", event.error);
      isRecognizingRef.current = false;
      setListening(false);
      if(event.error !== "aborted" && isMouted &&   !isSpeakingRef.current){
        setTimeout(() => {
          if(isMouted){
           try {
            recognition.start();
            console.log("Recognition restarted after")
           } catch (err) {
            if(err.name !== "InavlidStateError") console.error(err);
           }
          }
        }, 1000);
      }
    };

 recognition.onresult=async(e)=>{
       const transcript = e.results[e.results.length -1 ][0].transcript.trim();
    if(transcript.toLowerCase().includes(userData.  assistantName.toLowerCase())){
        setAiText("");
        setUserText(transcript);
        recognition.stop();
        isRecognizingRef.current = false;
        setListening(false);

         const data =  await getGeminiResponse(transcript);
         if(!data || !data.type){
          speak("Something went wrong");
         }
         handleCommand(data);
         setAiText(data.response);
         setUserText("");                       
      }
    };

      const greeting = new SpeechSynthesisUtterance(`Hello ${userData.name}, what can I help you with?`);
      greeting.lang = 'hi-IN';

      window.speechSynthesis.speak(greeting);


    return () => {
      isMouted = false;
      clearTimeout(startTimeout);
      recognition.stop();
      setListening(false);
      isRecognizingRef.current = false;
    }
   },[]);

  return (
    <div className='w-full h-[100vh] bg-gradient-to-t from-[black] to-[#02023d] flex justify-center items-center flex-col gap-[15px]'>
      <CgMenuRight className='lg:hidden text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]' onClick={()=> setHam(true)} />
      <div className={`absolute top-0 w-full h-full bg-[#00000053]  lg:hidden backdrop-blur-lg p-[20px] flex flex-col gap-[20px] items-start ${ham?"translate-x-0":"translate-x-full"} transition-transform`}>
         <RxCross1 className=' text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]' onClick={()=> setHam(false)} />
       <button className="min-w-[150px]  h-[60px] bg-white rounded-full text-black  font-semibold  text-[19px]" onClick={handleLogOut}>Log Out</button>
        <button className="min-w-[150px] h-[60px] bg-white rounded-full text-black font-semibold text-[19px] px-[20px] py-[10px]" onClick={()=> navigate("/customize")}>Customize Your Assistant</button>
        <div className='w-full h-[2px] bg-gray-400'></div>
          <h1 className='text-white font-semibold text-[19px]'>History</h1>
          <div className='w-full h-[400px] gap-[20px] overflow-y-auto flex flex-col items-start'>
            {userData.history?.map((his)=>(
            <span className='text-gray-200 text-[18px] w-full'>{his}</span>
            ))}
        </div>
       </div>
      <div className='w-[300px] h-[400px] flex justify-center items-center overflow-hidden rounded-4xl shadow-lg'>
        <img src={userData.assistantImage} alt="Assistant" className="h-full w-full object-cover " />     
      </div>
      <h1 className='text-white text-[18px] font-semibold'>I'm {userData.assistantName}</h1>
      {!aiText && <img src={userImg} alt="" className='w-[200px]'/>}
      {aiText && <img src={aiImg} alt="" className='w-[200px]'/>}
      <h1 className = "text-white text-[18px] font-semibold text-wrap">{userText?userText:aiText?aiText:null}</h1>
    </div>
  )
}

export default Home;