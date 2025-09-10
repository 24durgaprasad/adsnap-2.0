// app/api/generate-image/route.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// IMPORTANT: This is a placeholder for how a future SDK might handle image generation.
// The actual method and response format from Google's SDK for a model like
// 'gemini-2.5-flash-image-preview' might differ upon its official release.
// We are modeling this based on common patterns for AI image generation APIs.

export async function POST(request) {
  const { prompt } = await request.json();

  if (!prompt) {
    return NextResponse.json(
      { error: "A detailed prompt is required" },
      { status: 400 }
    );
  }

  try {
    // 1. Get the new preview model
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-image-preview",
    });

    // 2. Call the image generation method with the detailed prompt
    // Note: The actual function name might be different, e.g., `generateImage` or `generateContent`
    // that returns image data. We'll assume `generateContent` for this example.
    const result = await model.generateContent([
        prompt,
        // You can often include additional parameters
        {
            "aspect_ratio": "16:9", // Common for YouTube thumbnails
            "quality": "hd",
            "style": "photorealistic"
        }
    ]);
    
    // 3. Process the response to get the image data
    // Image generation APIs typically return image data as a base64 encoded string.
    // The exact response structure can vary. We'll assume a structure for this example.
    const response = await result.response;
    
    // Assuming the API returns an array of generated images
    const firstImage = response.candidates[0].content.parts[0];

    if (!firstImage || !firstImage.inlineData) {
        throw new Error("API did not return valid image data.");
    }

    const imageData = firstImage.inlineData; // { mimeType, data }

    // 4. Send the base64 image data back to the client
    return NextResponse.json({
      image: {
        mimeType: imageData.mimeType,
        base64: imageData.data,
      },
      // You can also format it as a Data URL directly
      dataUrl: `data:${imageData.mimeType};base64,${imageData.data}`
    });

  } catch (error) {
    console.error("Error calling the Gemini Image API:", error);
    return NextResponse.json(
      { error: "Failed to generate image. The preview model might be unavailable or the API has changed." },
      { status: 500 }
    );
  }
}