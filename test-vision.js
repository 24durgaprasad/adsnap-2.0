// vision_test.js

// --- 1. Replace these placeholders with your details ---
const OPENROUTER_API_KEY = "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"; // IMPORTANT: Use your key from OpenRouter
const YOUR_SITE_URL = "http://localhost:3000";             // Optional: Your app's URL
const YOUR_SITE_NAME = "My Thumbnail Generator";            // Optional: Your app's name

async function analyzeImage() {
  console.log("Sending request to OpenRouter to analyze an image...");

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": YOUR_SITE_URL,
        "X-Title": YOUR_SITE_NAME,
      },
      body: JSON.stringify({
        "model": "google/gemini-2.5-flash-image-preview:free",
        "messages": [
          {
            "role": "user",
            "content": [
              {
                "type": "text",
                "text": "What is in this image? Describe it for a person who cannot see it."
              },
              {
                "type": "image_url",
                "image_url": {
                  "url": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Gfp-wisconsin-madison-the-nature-boardwalk.jpg/2560px-Gfp-wisconsin-madison-the-nature-boardwalk.jpg"
                }
              }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
        // If the server response is not OK, read the error body for more details
        const errorBody = await response.text();
        throw new Error(`HTTP error! Status: ${response.status}. Body: ${errorBody}`);
    }

    const data = await response.json();
    const message = data.choices[0].message.content;

    console.log("\n✅ Success! Model Response:");
    console.log(message);

  } catch (error) {
    console.error("\n❌ An error occurred:", error.message);
  }
}

// --- 2. Run the function ---
analyzeImage();