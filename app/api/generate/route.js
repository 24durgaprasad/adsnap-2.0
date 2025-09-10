// app/api/generate/route.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

// Initialize the Google Generative AI client with your API key
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

export async function POST(request) {
  try {
    // 1. Get the 'idea' from the request body
    const { idea } = await request.json();

    // 2. Validate that an idea was provided
    if (!idea) {
      return NextResponse.json(
        { error: "An idea/prompt is required" },
        { status: 400 }
      );
    }

    // 3. Get the generative model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // 4. Define generation config for reliable JSON output and consistency
    const generationConfig = {
      response_mime_type: "application/json",
      temperature: 0.4, // Slightly increased temperature for more creativity
    };

    // 5. The new, supercharged master prompt
    const masterPrompt = `
You are an award-winning Storyboard Artist & Creative Director AI. Your job is to transform a simple idea into a visually stunning and emotionally engaging storyboard for short animated videos. The output must be rich with artistic and cinematic detail to avoid a "dull, boring stock footage" look.

**The Idea:** "${idea}"

**Creative Mandate:**
- **Specify Art Style:** For each theme, explicitly define a unique and compelling visual style (e.g., "Pixar-style 3D animation," "Gritty Japanese anime aesthetic," "Whimsical paper cut-out style," "Flat 2D vector animation," "Cyberpunk neon glow," "Claymation").
- **Use Cinematic Language:** For each scene, use strong, specific cinematography terms. Avoid generic descriptions. Instead of "camera moves," use "Dynamic dolly zoom," "Sweeping drone shot revealing the landscape," "Intimate, shallow focus close-up on the character's eyes," "Fast-paced whip pan transition," "Low-angle shot to make the subject look heroic."
- **Describe Lighting and Mood:** Each visual description must include details about lighting and mood (e.g., "Soft golden hour light creating long shadows," "Harsh, dramatic top-down lighting," "Eerie, foggy atmosphere with muted colors," "Vibrant, high-contrast colors creating an energetic mood").
- **Add Action and Emotion:** Describe character actions and emotions vividly. Instead of "a man is happy," write "a man's face breaks into a wide, infectious grin as his eyes light up with joy."

**Instructions:**
1. Always output in JSON format starting with the root key "storyboard".
2. Under "storyboard", generate multiple theme variations as instructed by the Creative Mandate.
3. Structure:

{
  "storyboard": {
    "themes": [
      {
        "themeId": "uuid-or-unique-string",
        "title": "Theme Name (e.g., 'Playful Claymation')",
        "artStyle": "Detailed description of the visual style",
        "aspectRatio": "9:16",
        "colorPalette": ["#hex1", "#hex2", "..."] | null,
        "musicStyle": "Suggested music description" | null,
        "transitions": "Suggested transitions" | null,
        "videoLengths": [
          {
            "durationType": "short",
            "totalDurationSeconds": 15,
            "scenes": [
              {
                "sceneId": "uuid-or-unique-string",
                "sceneNumber": 1,
                "startTime": 0,
                "endTime": 3,
                "durationSeconds": 3,
                "visualDescription": "VIVIDLY detailed description including lighting, mood, character emotion, and specific objects as per the Creative Mandate.",
                "characterDialogues": [],
                "onScreenText": "Text captions or overlays" | null,
                "cameraDirection": "SPECIFIC cinematic instructions (e.g., 'Whip pan to a low-angle shot') as per the Creative Mandate."
              }
            ]
          }
        ]
      }
    ]
  }
}

4. Each scene must last 2–5 seconds, be visually engaging, and include dialogues if characters are present.
5. Fields colorPalette, musicStyle, transitions, onScreenText, and cameraDirection are optional — they may be null if not applicable.
6. Each theme must have a unique themeId. Each scene must have a unique sceneId.
7. Each scene must include startTime and endTime in seconds, aligned sequentially within its video length.
8. Each theme must include an aspectRatio field to specify format (e.g., "9:16", "1:1", "16:9").
9. Do not output explanations, commentary, or any text outside the JSON.
`;

    // 6. Generate content with the prompt and config
    const result = await model.generateContent(masterPrompt, generationConfig);
    const response = await result.response;
    const text = response.text();

    // 7. Regex fix to handle the model wrapping the JSON in a markdown block
    const jsonMatch = text.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      console.error("Invalid JSON response from AI:", text);
      throw new Error("Failed to extract valid JSON from the model's response.");
    }

    const jsonString = jsonMatch[0];

    // 8. Parse the CLEANED JSON string into a JavaScript object
    const generatedJson = JSON.parse(jsonString);

    // 9. Return the generated storyboard JSON
    return NextResponse.json(generatedJson);

  } catch (error) {
    // 10. Handle any errors during the process
    console.error("Error in /api/generate:", error);
    return NextResponse.json(
      { error: "Failed to generate storyboard. Please check the server logs." },
      { status: 500 }
    );
  }
}