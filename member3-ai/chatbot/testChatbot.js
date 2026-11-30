
import getChatbotResponse from "./chatbot.js";

console.log("AgriConnect AI - Multilingual Chatbot\n");

// English tests
console.log("User: What is the tomato price?");
console.log("Bot:", getChatbotResponse("What is the tomato price?"));

console.log("\nUser: What is the onion price?");
console.log("Bot:", getChatbotResponse("What is the onion price?"));

// Kannada tests
console.log("\nUser: ಟೊಮೇಟೊ ಬೆಲೆ ಎಷ್ಟು?");
console.log("Bot:", getChatbotResponse("ಟೊಮೇಟೊ ಬೆಲೆ ಎಷ್ಟು?"));

console.log("\nUser: ಈರುಳ್ಳಿ ಬೆಲೆ ಎಷ್ಟು?");
console.log("Bot:", getChatbotResponse("ಈರುಳ್ಳಿ ಬೆಲೆ ಎಷ್ಟು?"));

console.log("\nUser: ಆಲೂಗಡ್ಡೆ ಬೆಲೆ ಎಷ್ಟು?");
console.log("Bot:", getChatbotResponse("ಆಲೂಗಡ್ಡೆ ಬೆಲೆ ಎಷ್ಟು?"));

console.log(getChatbotResponse("What is the tomato price?", "en"));

console.log(getChatbotResponse("ಟೊಮೇಟೊ ಬೆಲೆ ಎಷ್ಟು?", "kn"));