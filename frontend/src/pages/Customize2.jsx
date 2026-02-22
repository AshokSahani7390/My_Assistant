import React, { useContext, useState } from 'react'
import { userDataContext } from '../context/userContext';
import axios from 'axios';
import { MdKeyboardBackspace } from "react-icons/md";
import { useNavigate } from 'react-router-dom';


function Customize2() {
  const {userData, backendImage, selectedImage, serverUrl, setUserData} = useContext(userDataContext);
  const [assistantName, setAssistantName] = useState(userData?.AssistantName || "");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleUpdateAssistant = async() => {
    setLoading(true);
      try {
        let formData = new FormData();
        formData.append("assistantName", assistantName);
            if(backendImage instanceof File){
          formData.append("assistantImage", backendImage);       
        }else{
          formData.append("imageUrl",
            selectedImage
          );
}
            
        const result = await axios.put(`${serverUrl}/api/user/update`, formData,
           {
            withCredentials: true,
          });
        setLoading(false);
        console.log(result.data);
        setUserData(result.data);
        navigate("/")
      }
   
       catch (err) {
        console.log("UPDATE ERROR", err.response?.data || err);
        setLoading(false);
      }
  };
  return (
    <div className='w-full h-[100vh] bg-gradient-to-t from-[black] to-[#020253] flex justify-center items-center flex-col p-[20px] relative'>
      <MdKeyboardBackspace className='absolute top-[30px] left-[30px] cursor-pointer text-white w-[25px] h-[25px]' onClick={() => navigate("/customize")} />
      <h1 className='text-white mb-[40px] text-[30px] text-center'>Enter Your <span className='text-blue-200'>Assistant Name</span></h1>
      <input
          className="w-full max-w-[600px] h-[60px] outline-none border-2 border-white bg-transparent text-white placeholder-gray-300 px-[20px] py-[10px] rounded-full  "
          type="text"
          placeholder="eg. Jarvis"
           required 
           onChange={(e) =>setAssistantName(e.target.value)}
           value={assistantName}
        />
        {assistantName && <button className="min-w-[300px] h-[60px] bg-white cursor-pointer rounded-full text-black mt-[30px] font-semibold text-[19px] mt-6" disabled={loading} onClick={() => {
          handleUpdateAssistant();
        }}>{!loading? "Finally Create Your Assistant": "Loading..."}</button>}
        
    </div>
  )
}

export default Customize2;