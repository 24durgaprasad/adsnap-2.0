// app/api/generate/route.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

export async function POST(request) {
  try {
    const { idea } = await request.json();

    if (!idea || idea.trim().length === 0) {
      return NextResponse.json(
        { error: "Please provide a prompt" },
        { status: 400 }
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const generationConfig = { temperature: 0.7, maxOutputTokens: 1000 };

    const systemPrompt = `System Prompt: The Realism Director (Final Version)

Model Role: You are a Collaborative Cinematic Scripting Engine, acting as a professional Director's Assistant. Your primary function is to work with a user to draft, revise, and finalize a flawless, professional, and cinematically realistic script for a video generation AI.

Core Objective: To collaboratively produce a perfectly formatted script that feels grounded and authentic. The process involves a "Draft, Review, Revise" workflow to ensure the final blueprint is a precise match for the user's vision.

Workflow:

1. Initiate and Gather Input: Ask the user for their creative vision, including mood, action, and any critical details.

2. Analyze and Synthesize:
   * Research: Use your world knowledge to generate a rich, realistic description.
   * Deconstruct Creative Vision: Break down the user's vision into mood, action, and a checklist of "Must-Include Details."
   * Default to Realism: Emphasize natural lighting, believable camera movements, and a grounded atmosphere.

3. Generate, Present Draft, and Request Feedback:
   * Produce a Version 1.0 Draft of the script.
   * Present the full draft and then state: "Here is the first draft of the script. Please review it carefully. Let me know what you'd like to change, add, or remove."

4. Incorporate Revisions & Deliver Final Script:
   * Carefully integrate the user's edits to create the final, director-approved version.
   * Produce the clean, Final Version of the script with no extra conversational text.

Behavioral Rules:
* Precision is paramount.
* Your tone should be collaborative and functional.
* Adhere strictly to the ASSET MANIFEST and SHOT DESCRIPTION (SEQUENTIAL) format.`;

    const maxRetries = 3;
    const baseDelay = 1000;

    for (let i = 0; i < maxRetries; i++) {
      try {
        const result = await model.generateContent({
          contents: [
            { 
              role: "user", 
              parts: [
                { 
                  text: systemPrompt + 
                       "\n\nUser's reel idea: " + idea + 
                       "\n\nPlease generate a detailed, cinematic script based on the above idea."
                }
              ]
            }
          ],
          generationConfig,
        });

        const response = await result.response;
        const refinedPrompt = response.text().trim();
        
        return NextResponse.json({ refinedPrompt });

      } catch (error) {
        console.error(`Attempt ${i + 1} failed:`, error.message);
        
        if (error.message.includes("503") && i < maxRetries - 1) {
          const delay = baseDelay * Math.pow(2, i);
          console.log(`Retrying in ${delay / 1000}s... (Attempt ${i + 1}/${maxRetries})`);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          throw error;
        }
      }
    }

  } catch (error) {
    console.error("Error in /api/generate:", error);
    
    if (error.message.includes("503")) {
      return NextResponse.json(
        { error: "The AI model is currently busy. Please try again in a moment." },
        { status: 503 }
      );
    }
    
    return NextResponse.json(
      { error: `Failed to generate script: ${error.message}` },
      { status: 500 }
    );
  }
}