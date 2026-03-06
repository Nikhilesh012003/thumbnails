import User from "../models/User.js";
import bcrypt from "bcrypt";
// Controller For User Registration
export const registerUser = async (req, res) => {
    try {
        const { email, name, password } = req.body;
        if (!password) {
            return res.status(400).json({ message: "Password is required" });
        }
        console.log("Incoming password:", password);
        // Find User By Email
        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: "User already Exists" });
        }
        // Encrypt Password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();
        // setting User data in session
        req.session.isLoggedIn = true;
        req.session.userId = newUser._id;
        return res.json({
            message: "Account created Successfully",
            user: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
            },
        });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};
// Controller for User Login
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid Email or Password" });
        }
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect)
            return res.status(400).json({ message: "Invalid Email or Password" });
        // setting User data in session
        req.session.isLoggedIn = true;
        req.session.userId = user._id;
        return res.json({
            message: "Login Successfully",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
            },
        });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};
// Controllers For User Logout
export const logoutUser = async (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.log(error);
            return res.status(500).json({ message: error.message });
        }
    });
    return res.json({
        message: "Logout Successfully",
    });
};
// Controllers For Verifying User
export const verifyUser = async (req, res) => {
    try {
        const { userId } = req.session;
        const user = await User.findById(userId).select("-password");
        if (!user) {
            return res.status(400).json({ message: "Invalid User" });
        }
        return res.json({ user });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};
