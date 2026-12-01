import { speakText } from "./textToSpeech.js";
import getChatbotResponse from "./chatbot.js";
import { getMarketPrices } from "../../member2-backend/firestore-service.js";

const chatBody = document.getElementById("chatBody");
const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const micButton = document.getElementById("micButton");
const languageSelect = document.getElementById("languageSelect");
const roleSelect = document.getElementById("roleSelect");
const roleStatus = document.getElementById("roleStatus");

let selectedLanguage = "en";
const requestedRole = new URLSearchParams(window.location.search).get("role");
roleSelect.value = requestedRole === "buyer" ? "buyer" : "farmer";
let selectedRole = roleSelect.value;
let marketPriceRecords = [];
const marketPricesReady = getMarketPrices()
    .then(records => {
        marketPriceRecords = records;
    })
    .catch(error => {
        console.warn("Market prices are unavailable; using sample recommendations.", error);
    });

const dashboardLink = document.getElementById("dashboardLink");
dashboardLink.href = selectedRole === "farmer"
    ? "../../member1-fronted/farmer.html"
    : "../../member1-fronted/buyer.html";

function updateWelcomeMessage() {
    const message = selectedLanguage === "kn"
        ? selectedRole === "farmer"
            ? "ನಮಸ್ಕಾರ! ರೈತರಿಗೆ ಸ್ವಾಗತ. ಬೆಳೆಗಳ ಬೆಲೆ ಮತ್ತು ಮಾರಾಟದ ಬಗ್ಗೆ ಕೇಳಿ!"
            : "ನಮಸ್ಕಾರ! ಖರೀದಿದಾರರಿಗೆ ಸ್ವಾಗತ. ಬೆಳೆಗಳು ಮತ್ತು ಖರೀದಿಯ ಬಗ್ಗೆ ಕೇಳಿ!"
        : selectedRole === "farmer"
            ? "Hello Farmer! Welcome to AgriConnect AI. Ask me about crop prices and selling."
            : "Hello Buyer! Welcome to AgriConnect AI. Ask me about crops and purchasing.";
    document.getElementById("welcomeMessage").textContent = message;
    roleStatus.textContent = selectedRole === "farmer"
        ? "Farmer Assistant • Online"
        : "Buyer Assistant • Online";
    dashboardLink.href = selectedRole === "farmer"
        ? "../../member1-fronted/farmer.html"
        : "../../member1-fronted/buyer.html";
}

updateWelcomeMessage();

// Display messages

function addMessage(message, sender) {
    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message");
    messageDiv.classList.add(
        sender === "user" ? "user-message" : "bot-message"
    );

    // Message text
    const messageText = document.createElement("span");
    messageText.textContent = message;
    messageDiv.appendChild(messageText);

    // Add speaker button only to bot messages
    if (sender === "bot") {
        const speakerButton = document.createElement("button");

        speakerButton.textContent = "🔊";
        speakerButton.classList.add("speak-button");
        speakerButton.title = "Listen to response";

        speakerButton.addEventListener("click", function() {
            try {
                speakText(message, selectedLanguage);
            } catch (error) {
                console.error("Text-to-speech error:", error);
                document.getElementById("voiceStatus").textContent =
                    "Text-to-speech is not available in this browser.";
            }
        });

        messageDiv.appendChild(speakerButton);
    }

    chatBody.appendChild(messageDiv);
    chatBody.scrollTop = chatBody.scrollHeight;
}


// Send message
async function sendMessage() {
    const message = userInput.value.trim();

    if (message === "") return;

    addMessage(message, "user");

    await marketPricesReady;
    const response = getChatbotResponse(
        message,
        selectedLanguage,
        selectedRole,
        marketPriceRecords
    );

    addMessage(response, "bot");

    userInput.value = "";
}

// Language selection
languageSelect.addEventListener("change", function() {
    selectedLanguage = languageSelect.value;

    if (selectedLanguage === "kn") {
        addMessage(
            "ಭಾಷೆಯನ್ನು ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ. ಈಗ ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ!",
            "bot"
        );
    } else {
        addMessage(
            "Language changed to English. Ask your question!",
            "bot"
        );
    }
    updateWelcomeMessage();
});

// Farmer / Buyer selection

// Farmer / Buyer selection
roleSelect.addEventListener("change", function() {
    selectedRole = roleSelect.value;

    // Clear previous conversation
    chatBody.innerHTML = "";

    // Update role status
    roleStatus.textContent =
        selectedRole === "farmer"
            ? "Farmer Assistant • Online"
            : "Buyer Assistant • Online";

    updateWelcomeMessage();
    addMessage(
        selectedLanguage === "kn"
            ? selectedRole === "farmer"
                ? "ನಮಸ್ಕಾರ! ರೈತರಿಗೆ ಸ್ವಾಗತ. ಬೆಳೆಗಳ ಬೆಲೆ ಮತ್ತು ಮಾರಾಟದ ಬಗ್ಗೆ ಕೇಳಿ!"
                : "ನಮಸ್ಕಾರ! ಖರೀದಿದಾರರಿಗೆ ಸ್ವಾಗತ. ಬೆಳೆಗಳು ಮತ್ತು ಖರೀದಿಯ ಬಗ್ಗೆ ಕೇಳಿ!"
            : selectedRole === "farmer"
                ? "Hello Farmer! Welcome to AgriConnect AI. Ask me about crop prices and selling."
                : "Hello Buyer! Welcome to AgriConnect AI. Ask me about crops and purchasing.",
        "bot"
    );
});


// Button click
sendButton.addEventListener("click", sendMessage);

// Enter key
userInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        sendMessage();
    }
});
 
// Microphone - Speech to Text

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (!micButton) {
    console.error("Microphone button not found!");
} else if (!SpeechRecognition) {
    micButton.disabled = true;
    micButton.title = "Speech recognition is not supported in this browser.";
    document.getElementById("voiceStatus").textContent =
        "Voice input is not supported in this browser. You can still type your question.";
} else {

    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;

    micButton.addEventListener("click", function() {

        recognition.lang = selectedLanguage === "kn"
            ? "kn-IN"
            : "en-IN";

        try {
            recognition.start();
            micButton.textContent = "🔴";
        } catch (error) {
            console.error("Microphone error:", error);
            document.getElementById("voiceStatus").textContent =
                "Could not start microphone input. Check browser microphone permission.";
        }
    });

    recognition.onresult = function(event) {
        userInput.value =
            event.results[0][0].transcript;
    };

    recognition.onend = function() {
        micButton.textContent = "🎤";
    };

    recognition.onerror = function(event) {
        micButton.textContent = "🎤";
        console.error("Speech recognition error:", event.error);
        document.getElementById("voiceStatus").textContent =
            `Voice input error: ${event.error}. You can type your question instead.`;
    };
}