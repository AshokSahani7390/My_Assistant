import React from "react";
import bg from "../assets/authBg.png";
import { IoEye } from "react-icons/io5";
import { IoEyeOff } from "react-icons/io5";
import { useState } from "react";
import { useNavigate} from "react-router-dom";
import { useContext } from "react";
import { userDataContext } from "../context/userContext";
import axios from "axios";

function SignUp() {
    const [showpassword, setShowPassword] = useState(false);
    const {serverUrl,userData, setUserData}=useContext(userDataContext);
    const navigate =useNavigate();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const [err, setErr] = useState("");
    const handleSignUp = async (e) => {
        e.preventDefault();
        setErr("");
        setLoading(true);
          try {
            let result = await axios.post(`${serverUrl}/api/auth/signup`, {name, email, password}, {withCredentials: true});
            setUserData(result.data)
            setLoading(false);
            navigate("/customize");
          } catch (err) {
            console.log(err);
            setUserData(null);
            setLoading(false);
            setErr(err.response.data.message)
          }
    }
  return (
    <div
      className="w-full h-[100vh] bg-cover flex justify-center items-center"
      style={{ backgroundImage: `url(${bg})` }}
    >
      <form className="w-[90%] h-[600px] max-w-[500px] bg-[#00000062] backdrop-blur shadow-lg shadow-black flex flex-col items-center justify-center gap-[20px] px-[20px]" onSubmit={handleSignUp}>
        <h1 className="text-white text-[30px] font-semibold mb-[30px] ">
          Register to <span className="text-blue-400">Virtual Assistant</span>
        </h1>
        <input
          className="w-full h-[60px] outline-none border-2 border-white bg-transparent text-white placeholder-gray-300 px-[20px] py-[10px] rounded-full  "
          type="text"
          placeholder="Enter your Name"
          required onChange={(e) => setName(e.target.value)}
          value={name}
        />
        <input
          className="w-full h-[60px] outline-none border-2 border-white bg-transparent text-white placeholder-gray-300 px-[20px] py-[10px] rounded-full  "
          type="email"
          placeholder="Email"
           required onChange={(e) => setEmail(e.target.value)}
          value={email}
        />
        <div className="w-full h-[60px] border-2 border-white bg-transparent text-white rounded-full text-[18px] relative">
            <input type={showpassword?"text":"password"} placeholder="password" className="w-full h-full rounded-full outline-none bg-transparent  placeholder-gray-300 px-[20px] py-[10px]"
             required onChange={(e) => setPassword(e.target.value)}
          value={password}
             />
            {!showpassword && 
            <IoEye className="absolute top-[18px] right-[20px] h-[25px] w-[25px] text-white cursor-pointer" onClick={()=> setShowPassword(true)} />
            }
            {showpassword && 
            <IoEyeOff  className="absolute top-[18px] right-[20px] h-[25px] w-[25px] text-white cursor-pointer" onClick={()=> setShowPassword(false)} />
            }
        </div>
        {err.length>0 && <p className="text-red-500 text-[17px]" >
            *{err}
            </p>}
        <button className="min-w-[150px] h-[60px] bg-white rounded-full text-black mt-[30px]font-semibold text-[19px]" disabled={loading} >{ loading? "Loading...":"Sign Up"}</button>
        <p className="text-white text-[18px] cursor-pointer" onClick={()=>navigate("/signin")}>Already have an account ? <span className="text-blue-400">Sign In</span></p>
      </form>
    </div>
  );
}

export default SignUp;
