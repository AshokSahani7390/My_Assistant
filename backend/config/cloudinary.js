import { v2 as cloudinary } from 'cloudinary';
import fs from "fs";


const uploadOnCloudinary = async (filePath) => {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET
    });

    try {
        const uploadResult = await cloudinary.uploader
            .upload(filePath);
        fs.unlinkSync(filePath);
        return uploadResult;
    } catch (err) {
        // Don't delete the file - controller may use it as local fallback
        throw new Error("Cloudinary upload failed: " + err.message);
    }
}

export default uploadOnCloudinary;