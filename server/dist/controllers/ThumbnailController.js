import Thumbnail from "../models/Thumbnail.js";
import ai from "../config/ai.js";
import path from "path";
import fs from "fs";
import { v2 as cloudinary } from "cloudinary";
const stylePrompts = {
    "Bold & Graphic": "eye-catching thumbnail, bold typography, vibrant colors, expressive facial reaction, dramatic lighting, high contrast, click-worthy composition, professional style",
    "Tech/Futuristic": "futuristic thumbnail, sleek modern design, digital UI elements, glowing accents, holographic effects, cyber-tech aesthetic, sharp lighting, high-tech atmosphere",
    Minimalist: "minimalist thumbnail, clean layout, simple shapes, limited color palette, plenty of negative space, modern flat design, clear focal point",
    Photorealistic: "photorealistic thumbnail, ultra-realistic lighting, natural skin tones, candid moment, DSLR-style photography, lifestyle realism, shallow depth of field",
    Illustrated: "illustrated thumbnail, custom digital illustration, stylized characters, bold outlines, vibrant colors, creative cartoon or vector art style",
};
const colorSchemeDescriptions = {
    vibrant: "vibrant and energetic colors, high saturation, bold contrasts, eye-catching palette",
    sunset: "warm sunset tones, orange pink and purple hues, soft gradients, cinematic glow",
    forest: "natural green tones, earthy colors, calm and organic palette, fresh atmosphere",
    neon: "neon glow effects, electric blues and pinks, cyberpunk lighting, high contrast glow",
    purple: "purple-dominant color palette, magenta and violet tones, modern and stylish mood",
    monochrome: "black and white color scheme, high contrast, dramatic lighting, timeless aesthetic",
    ocean: "cool blue and teal tones, aquatic color palette, fresh and clean atmosphere",
    pastel: "soft pastel colors, low saturation, gentle tones, calm and friendly aesthetic",
};
export const generateThumbnail = async (req, res) => {
    try {
        const { userId } = req.session;
        const { title, prompt: user_prompt, style, aspect_ratio, color_scheme, text_overlay, } = req.body;
        const thumbnail = await Thumbnail.create({
            userId,
            title,
            prompt_used: user_prompt,
            user_prompt,
            style,
            aspect_ratio,
            color_scheme,
            text_overlay,
            isGenerating: true,
        });
        const model = "gemini-3-pro-image-preview";
        const generationConfig = {
            maxOutputTokens: 32768,
            temperature: 1,
            topP: 0.95,
            responseModalities: ["IMAGE"],
            imageConfig: {
                aspectRatio: aspect_ratio,
                imageSize: "1K",
            },
        };
        let prompt = ` Create a ${stylePrompts[style]} for: "${title}"`;
        if (color_scheme) {
            prompt += `Use a ${colorSchemeDescriptions[color_scheme]} color scheme.`;
        }
        if (user_prompt) {
            prompt += `Additional details: ${user_prompt}.`;
        }
        prompt += `The Thumbnail should be ${aspect_ratio}, visually stunning, and designed to maxmize click-through rate. Make it bold, professional and impossible to ignore.`;
        // Generate the image using the ai model
        const response = await ai.models.generateContent({
            model,
            contents: [prompt],
            config: generationConfig,
        });
        // Check if the response is valid
        if (!response?.candidates?.[0].content?.parts) {
            throw new Error("Unexpected response");
        }
        const parts = response.candidates[0].content.parts;
        let finalBuffer = null;
        for (const part of parts) {
            if (part.inlineData) {
                finalBuffer = Buffer.from(part.inlineData.data, "base64");
            }
        }
        const filename = `final-output-${Date.now()}.png`;
        const filePath = path.join("images", filename);
        // Create the images directory if it doesn't exists
        fs.mkdirSync("images", { recursive: true });
        //Write the final images to the File
        fs.writeFileSync(filePath, finalBuffer);
        const uploadResult = await cloudinary.uploader.upload(filePath, {
            resource_type: "image",
        });
        thumbnail.image_url = uploadResult.url;
        thumbnail.isGenerating = false;
        await thumbnail.save();
        res.json({ message: "Thumnail is Generated", thumbnail });
        // remove image file from disk
        fs.unlinkSync(filePath);
    }
    catch (error) {
        console.error("Thumbnail generation error:", error);
        const { title, prompt, style, aspect_ratio, color_scheme, text_overlay } = req.body;
        // Instead of hitting Gemini, just serve a random placeholder
        const dummyThumbnail = await Thumbnail.create({
            userId: req.session.userId,
            title,
            prompt_used: prompt,
            user_prompt: prompt,
            style: style || "Minimalist",
            aspect_ratio: aspect_ratio || "16:9",
            color_scheme: color_scheme || "blue",
            text_overlay,
            image_url: `https://picsum.photos/seed/${Date.now()}/600/400`, // random image each time
            isGenerating: false,
        });
        return res.json({
            message: "Gemini quota exceeded, served random placeholder thumbnail",
            thumbnail: dummyThumbnail,
        });
    }
};
// export const generateThumbnail = async (req: Request, res: Response) => {
//   try {
//     const { title, prompt, style, aspect_ratio, color_scheme, text_overlay } =
//       req.body;
//     const dummyThumbnail = {
//       _id: "dummy123",
//       userId: "testUser",
//       title,
//       prompt_used: prompt,
//       user_prompt: prompt,
//       style,
//       aspect_ratio,
//       color_scheme,
//       text_overlay,
//       image_url:
//         "https://dummyimage.com/600x400/000/fff.png&text=Dummy+Thumbnail",
//       isGenerating: false,
//     };
//     const thumbnail = await Thumbnail.create(dummyThumbnail);
//     res.json({
//       message: "Thumbnail generated (dummy)",
//       thumbnail: dummyThumbnail,
//     });
//   } catch (error: any) {
//     res.status(500).json({ message: error.message });
//   }
// };
// Delete Thumbnail
export const deleteThumbnail = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = req.session;
        await Thumbnail.findByIdAndDelete({ _id: id, userId });
        res.json({ message: "Thumbnail Deleted Successfully" });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};
