import genToken from "../config/token.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";

export const signUp = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existEmail = await User.findOne({ email });
        if (existEmail) {
            return res.status(400).json({ message: "email already exists!" });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "password must be atleast 6 characters!" });
        }
        const hashPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, password: hashPassword, email });

        const token = await genToken(user._id);
        res.cookie("token", token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000, sameSite: "strict", secure: false });

        return res.status(200).json({ user });

    } catch (err) {
        return res.status(500).json({ message: `sign up error ${err}` });
    }
}

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "email doesn't exists!" });
        }

        const isMatched = await bcrypt.compare(password, user.password);

        if (!isMatched) {
            return res.status(400).json({ message: "incorrect password!" });
        }


        const token = await genToken(user._id);
        res.cookie("token", token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000, sameSite: "strict", secure: false });

        return res.status(200).json({ user });

    } catch (err) {
        return res.status(500).json({ message: `log in  error ${err}` });
    }
}

export const logOut = async (req, res) => {
    try {
        res.clearCookie("token");
        return res.status(200).json({ message: "log out successfully" });
    } catch (err) {
        return res.status(500).json({ message: `log out  error ${err}` });
    }
}