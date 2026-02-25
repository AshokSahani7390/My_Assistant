import React, { createContext } from 'react'
import { useState } from 'react';
import axios from "axios"
import { useEffect } from 'react';

export const userDataContext = createContext();

function UserContext({ children }) {
  const serverUrl = "http://localhost:8000";
  const [userData, setUserData] = useState(null);
  const [frontendImage, setFrontendImage] = useState(null);
  const [backendImage, setBackendImage] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleCurrentUser = async () => {
    try {
      const result = await axios.get(`${serverUrl}/api/user/current`, { withCredentials: true });
      setUserData(result.data.user);
      console.log(result.data)
    } catch (err) {
      console.log(err);
      setUserData(null);
    } finally {
      setLoading(false);
    }
  }

  const getGeminiResponse = async (command) => {
    try {
      const result = await axios.post(`${serverUrl}/api/user/asktoassistant`, { command }, { withCredentials: true });
      return result.data;
    } catch (err) {
      console.log("API Error :", err.response?.data || err.message);
      return {
        type: "error",
        response: "Api error occurred"
      };
    }
  }

  useEffect(() => {
    handleCurrentUser();
  }, [])
  const value = {
    serverUrl, userData, setUserData, frontendImage, setFrontendImage, backendImage, setBackendImage, selectedImage, setSelectedImage,
    getGeminiResponse, loading
  }
  return (
    <div>
      <userDataContext.Provider value={value}>
        {loading ? (
          <div style={{ width: '100vw', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'linear-gradient(to top, black, #020253)' }}>
            <p style={{ color: 'white', fontSize: '20px' }}>Loading...</p>
          </div>
        ) : children}
      </userDataContext.Provider>
    </div>
  )
}

export default UserContext;