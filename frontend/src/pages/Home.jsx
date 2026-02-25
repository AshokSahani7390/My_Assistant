import React, { useContext, useRef, useState } from 'react'
import { userDataContext } from '../context/userContext';
import { useNavigate }
  from "react-router-dom";
import axios from 'axios';
import { useEffect } from 'react';
import aiImg from "../assets/ai.gif";
import userImg from "../assets/user.gif";
import { CgMenuRight } from "react-icons/cg";
import { RxCross1 } from "react-icons/rx";

function Home() {
  const { userData, serverUrl, setUserData, getGeminiResponse } = useContext(userDataContext);
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);
  const [userText, setUserText] = useState("");
  const [aiText, setAiText] = useState("");
  const isSpeakingRef = useRef(false);
  const recognitionRef = useRef(null);
  const [ham, setHam] = useState(false);
  const isRecognizingRef = useRef(false);
  const synth = window.speechSynthesis

  const handleLogOut = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/auth/logout`, { withCredentials: true });
      navigate("/signin");
      setUserData(null);
    } catch (err) {
      setUserData(null);
      console.log(err);
    }
  }

  const startRecognition = () => {
    if (!isSpeakingRef.current && !isRecognizingRef.current) {
      try {
        recognitionRef.current?.start();
        console.log("Recognition requested to start");
      } catch (err) {
        if (err.name !== "InvalidStateError") {
          console.log("Start error:", err);
        }
      }
    }
  };

  const speak = (text) => {
    console.log("Speaking:", text);

    // Stop recognition while speaking
    if (isRecognizingRef.current) {
      recognitionRef.current?.stop();
      isRecognizingRef.current = false;
      setListening(false);
    }

    isSpeakingRef.current = true;

    // Cancel any ongoing speech and wait for Chrome to process it
    synth.cancel();

    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.volume = 1;

      // Try to find a good voice
      const voices = synth.getVoices();
      console.log("Available voices:", voices.length);
      const hindiVoice = voices.find(v => v.lang === 'hi-IN');
      if (hindiVoice) {
        utterance.voice = hindiVoice;
        utterance.lang = 'hi-IN';
      } else {
        // Use default voice - don't force a language
        const defaultVoice = voices.find(v => v.default) || voices[0];
        if (defaultVoice) {
          utterance.voice = defaultVoice;
          utterance.lang = defaultVoice.lang;
        }
      }

      utterance.onend = () => {
        console.log("Speech ended, restarting recognition");
        setAiText("");
        isSpeakingRef.current = false;
        setTimeout(() => {
          startRecognition();
        }, 800);
      };

      utterance.onerror = (e) => {
        console.log("Speech error:", e?.error);
        isSpeakingRef.current = false;
        setTimeout(() => {
          startRecognition();
        }, 800);
      };

      synth.speak(utterance);
      console.log("synth.speaking:", synth.speaking);

      // Chrome bug workaround: Chrome pauses long utterances after ~15s
      const resumeInterval = setInterval(() => {
        if (!synth.speaking) {
          clearInterval(resumeInterval);
        } else {
          synth.resume();
        }
      }, 5000);

      // Fallback: if speech never ends, force restart after 20 seconds
      setTimeout(() => {
        clearInterval(resumeInterval);
        if (isSpeakingRef.current) {
          console.log("Speech timeout, forcing restart");
          synth.cancel();
          isSpeakingRef.current = false;
          startRecognition();
        }
      }, 20000);
    }, 250);
  };

  const handleCommand = (data) => {
    if (!data) return;
    const { type, userInput, response } = data;
    if (!type) return;
    if (type === "google_search") {
      const query = encodeURIComponent(userInput);
      window.open(`https://www.google.com/search?q=${query}`, "_blank");
    }
    if (type === "calculator_open") {
      window.open("https://www.online-calculator.com/", "_blank");
    }
    if (type === "instagram_open") {
      window.open("https://www.instagram.com/", "_blank");
    }
    if (type === "facebook_open") {
      window.open("https://www.facebook.com/", "_blank");
    }
    if (type === "weather_show") {
      window.open("https://www.google.com/search?q=weather", "_blank");
    }
    if (type === "youtube_search") {
      const query = encodeURIComponent(userInput);
      window.open(`https://www.youtube.com/results?search_query=${query}`, "_blank");
    }
    if (type === "youtube_play") {
      const query = encodeURIComponent(userInput);
      window.open(`https://www.youtube.com/results?search_query=${query}`, "_blank");
    }
  }

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn("SpeechRecognition is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognitionRef.current = recognition;

    let isMounted = true;

    const restartRecognition = (source, delay = 1000) => {
      setTimeout(() => {
        if (!isMounted || isSpeakingRef.current || isRecognizingRef.current) return;
        try {
          recognition.start();
          console.log(`Recognition started (${source})`);
        } catch (err) {
          if (err.name !== "InvalidStateError") {
            console.error("Start error:", err);
          }
        }
      }, delay);
    };

    // Start recognition after a short delay
    restartRecognition("initial", 1500);

    recognition.onstart = () => {
      isRecognizingRef.current = true;
      setListening(true);
    };

    recognition.onend = () => {
      isRecognizingRef.current = false;
      setListening(false);
      // Always try to restart unless speaking or unmounted
      if (isMounted && !isSpeakingRef.current) {
        restartRecognition("onend", 1000);
      }
    };

    recognition.onerror = (event) => {
      isRecognizingRef.current = false;
      setListening(false);
      if (event.error === "aborted") {
        // Don't log aborted errors, they're normal during speech
        // onend will fire after this and handle restart
        return;
      }
      if (event.error === "not-allowed") {
        console.error("Microphone access denied. Please allow microphone access.");
        return;
      }
      console.warn("Recognition error:", event.error);
    };

    recognition.onresult = async (e) => {
      const transcript = e.results[e.results.length - 1][0].transcript.trim();
      console.log("Heard:", transcript, "| Looking for:", userData.assistantName);
      if (transcript.toLowerCase().includes(userData.assistantName.toLowerCase())) {
        console.log("Assistant name detected! Processing command...");
        setAiText("");
        setUserText(transcript);
        recognition.stop();
        isRecognizingRef.current = false;
        setListening(false);

        const data = await getGeminiResponse(transcript);
        if (!data || !data.type) {
          speak("Something went wrong");
          setUserText("");
          return;
        }
        handleCommand(data);
        setAiText(data.response);
        setUserText("");
        speak(data.response);
      }
    };

    // Greeting - wait for voices to load
    setTimeout(() => {
      const greeting = new SpeechSynthesisUtterance(`Hello ${userData.name}, what can I help you with?`);
      const voices = synth.getVoices();
      const hindiVoice = voices.find(v => v.lang === 'hi-IN');
      if (hindiVoice) {
        greeting.voice = hindiVoice;
        greeting.lang = 'hi-IN';
      } else {
        const defaultVoice = voices.find(v => v.default) || voices[0];
        if (defaultVoice) {
          greeting.voice = defaultVoice;
          greeting.lang = defaultVoice.lang;
        }
      }
      greeting.rate = 1;
      greeting.pitch = 1;
      greeting.volume = 1;
      greeting.onstart = () => {
        isSpeakingRef.current = true;
        if (isRecognizingRef.current) {
          recognition.stop();
          isRecognizingRef.current = false;
          setListening(false);
        }
      };
      greeting.onend = () => {
        isSpeakingRef.current = false;
        restartRecognition("after-greeting", 800);
      };
      greeting.onerror = () => {
        isSpeakingRef.current = false;
        restartRecognition("after-greeting-error", 800);
      };
      synth.speak(greeting);
      console.log("Greeting queued, voices available:", voices.length);
    }, 500);

    // Fallback: if greeting never completes, force start recognition
    const greetingFallback = setTimeout(() => {
      if (isSpeakingRef.current) {
        isSpeakingRef.current = false;
      }
      if (!isRecognizingRef.current && isMounted) {
        restartRecognition("greeting-fallback", 0);
      }
    }, 6000);

    return () => {
      isMounted = false;
      clearTimeout(greetingFallback);
      recognition.stop();
      synth.cancel();
      setListening(false);
      isRecognizingRef.current = false;
    }
  }, []);

  return (
    <div className='w-full h-[100vh] bg-gradient-to-t from-[black] to-[#02023d] flex justify-center items-center flex-col gap-[15px] relative'>
      {/* Top buttons - always visible */}
      <div className='absolute top-[20px] right-[20px] flex gap-[10px] z-10'>
        <button className="px-[20px] py-[10px] bg-[#ffffff15] border border-white/30 backdrop-blur-md rounded-full text-white font-semibold text-[15px] hover:bg-white hover:text-black transition-all duration-300 cursor-pointer" onClick={() => navigate("/customize")}>Customize Your Assistant</button>
        <button className="px-[20px] py-[10px] bg-[#ffffff15] border border-red-400/50 backdrop-blur-md rounded-full text-red-300 font-semibold text-[15px] hover:bg-red-500 hover:text-white hover:border-red-500 transition-all duration-300 cursor-pointer" onClick={handleLogOut}>Log Out</button>
      </div>
      <CgMenuRight className='lg:hidden text-white absolute top-[80px] right-[20px] w-[25px] h-[25px]' onClick={() => setHam(true)} />
      <div className={`absolute top-0 w-full h-full bg-[#00000053]  lg:hidden backdrop-blur-lg p-[20px] flex flex-col gap-[20px] items-start ${ham ? "translate-x-0" : "translate-x-full"} transition-transform`}>
        <RxCross1 className=' text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]' onClick={() => setHam(false)} />
        <button className="min-w-[150px]  h-[60px] bg-white rounded-full text-black  font-semibold  text-[19px]" onClick={handleLogOut}>Log Out</button>
        <button className="min-w-[150px] h-[60px] bg-white rounded-full text-black font-semibold text-[19px] px-[20px] py-[10px]" onClick={() => navigate("/customize")}>Customize Your Assistant</button>
        <div className='w-full h-[2px] bg-gray-400'></div>
        <h1 className='text-white font-semibold text-[19px]'>History</h1>
        <div className='w-full h-[400px] gap-[20px] overflow-y-auto flex flex-col items-start'>
          {userData.history?.map((his, index) => (
            <span key={index} className='text-gray-200 text-[18px] w-full'>{his}</span>
          ))}
        </div>
      </div>
      <div className='w-[300px] h-[400px] flex justify-center items-center overflow-hidden rounded-4xl shadow-lg'>
        <img src={userData.assistantImage} alt="Assistant" className="h-full w-full object-cover " />
      </div>
      <h1 className='text-white text-[18px] font-semibold'>I'm {userData.assistantName}</h1>
      {!aiText && <img src={userImg} alt="" className='w-[200px]' />}
      {aiText && <img src={aiImg} alt="" className='w-[200px]' />}
      <h1 className="text-white text-[18px] font-semibold text-wrap">{userText ? userText : aiText ? aiText : null}</h1>
      {/* Status indicator */}
      <div className='absolute bottom-[20px] left-1/2 -translate-x-1/2 flex items-center gap-[10px] bg-[#ffffff10] backdrop-blur-md px-[20px] py-[10px] rounded-full border border-white/20'>
        <div className={`w-[12px] h-[12px] rounded-full ${listening ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}></div>
        <span className='text-white text-[14px]'>{listening ? `Listening... (say "${userData.assistantName}")` : 'Mic off'}</span>
      </div>
    </div>
  )
}

export default Home;