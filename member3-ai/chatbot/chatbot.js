//import { getPriceRecommendation } from "../price-assistant/priceAssistant.js";
import getPriceRecommendation from "../price-assistant/priceAssistant.js";

// English and Kannada responses
const translations = {
    en: {
        greeting: "Hello! Welcome to AgriConnect AI. How can I help you today?",

        farmerHelp: `As a Farmer, you can:
1. Check crop market prices.
2. Get suggested listing prices.
3. List your crops on AgriConnect.
4. Receive and review buyer offers.
5. Explore agricultural markets.`,

        buyerHelp: `As a Buyer, you can:
1. Explore available crops.
2. Check crop prices.
3. View farmer listings.
4. Place bids and make purchase offers.
5. Contact farmers.`,

        farmerFeatures: "AgriConnect offers farmers crop price information, suggested listing prices, crop listings, buyer offers and agricultural market guidance.",

        buyerFeatures: "As a Buyer, you can explore available crops, check prices, view farmer listings, place bids, make purchase offers and connect with farmers.",

        availableCrops: "The currently supported sample crops are Tomato, Onion and Potato. More crops can be added when the market dataset is updated.",

        farmerMarket: "You can explore nearby agricultural markets (Mandis) to compare crop prices and find suitable places to sell your produce. You can also list your crops on AgriConnect and receive offers from buyers.",

        buyerMarket: "You can compare crop prices in agricultural markets (Mandis) and explore farmer listings on AgriConnect to find crops to purchase.",

        farmerSelling: "You can list your crops on AgriConnect and receive offers from buyers.",

        buyerSelling: "You can explore listed crops on AgriConnect and contact farmers to purchase them.",
        buyerContact: "You can browse available crop listings on AgriConnect, select a crop and use the farmer's provided contact details to discuss price, quantity and purchase arrangements.",
        farmerBidding: "Buyers can place bids on your listed crops. You can review the offers and choose one.",

        buyerBidding: "You can place bids on listed crops and make offers to farmers.",

        askCrop: "Which crop price would you like to know: Tomato, Onion or Potato?",

        fallbackFarmer: "I can help you with crop prices, agricultural markets, crop listings, suggested prices and buyer offers. Try asking me a specific question!",

        fallbackBuyer: "I can help you explore crops, check prices, view listings, purchase crops and place bids. Try asking me a specific question!"
    },

    kn: {
        greeting: "ನಮಸ್ಕಾರ! AgriConnect AI ಗೆ ಸ್ವಾಗತ. ಇಂದು ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?",

        farmerHelp: `ರೈತರಾಗಿ ನೀವು:
1. ಬೆಳೆಗಳ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ತಿಳಿಯಬಹುದು.
2. ಶಿಫಾರಸು ಮಾಡಿದ ಮಾರಾಟ ಬೆಲೆ ಪಡೆಯಬಹುದು.
3. ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ಪಟ್ಟಿ ಮಾಡಬಹುದು.
4. ಖರೀದಿದಾರರ ಕೊಡುಗೆಗಳನ್ನು ಪಡೆಯಬಹುದು.
5. ಕೃಷಿ ಮಾರುಕಟ್ಟೆಗಳನ್ನು ಪರಿಶೀಲಿಸಬಹುದು.`,

        buyerHelp: `ಖರೀದಿದಾರರಾಗಿ ನೀವು:
1. ಲಭ್ಯವಿರುವ ಬೆಳೆಗಳನ್ನು ಪರಿಶೀಲಿಸಬಹುದು.
2. ಬೆಳೆಗಳ ಬೆಲೆ ತಿಳಿಯಬಹುದು.
3. ರೈತರ ಬೆಳೆ ಪಟ್ಟಿಗಳನ್ನು ವೀಕ್ಷಿಸಬಹುದು.
4. ಬಿಡ್ ಮತ್ತು ಖರೀದಿ ಕೊಡುಗೆಗಳನ್ನು ನೀಡಬಹುದು.
5. ರೈತರನ್ನು ಸಂಪರ್ಕಿಸಬಹುದು.`,

        farmerFeatures: "AgriConnect ನಲ್ಲಿ ರೈತರು ಬೆಳೆಗಳ ಬೆಲೆ, ಶಿಫಾರಸು ಮಾಡಿದ ಮಾರಾಟ ಬೆಲೆ, ಬೆಳೆ ಪಟ್ಟಿ, ಖರೀದಿದಾರರ ಕೊಡುಗೆಗಳು ಮತ್ತು ಕೃಷಿ ಮಾರುಕಟ್ಟೆಗಳ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಬಹುದು.",

        buyerFeatures: "AgriConnect ನಲ್ಲಿ ಖರೀದಿದಾರರು ಲಭ್ಯವಿರುವ ಬೆಳೆಗಳನ್ನು ಪರಿಶೀಲಿಸಬಹುದು, ಬೆಲೆ ತಿಳಿಯಬಹುದು, ರೈತರ ಪಟ್ಟಿಗಳನ್ನು ವೀಕ್ಷಿಸಬಹುದು, ಬಿಡ್ ಮಾಡಬಹುದು ಮತ್ತು ರೈತರನ್ನು ಸಂಪರ್ಕಿಸಬಹುದು.",

        availableCrops: "ಪ್ರಸ್ತುತ ಬೆಂಬಲಿತ ಮಾದರಿ ಬೆಳೆಗಳು: ಟೊಮೇಟೊ, ಈರುಳ್ಳಿ ಮತ್ತು ಆಲೂಗಡ್ಡೆ. ಮಾರುಕಟ್ಟೆ ಡೇಟಾವನ್ನು ನವೀಕರಿಸಿದಂತೆ ಹೆಚ್ಚಿನ ಬೆಳೆಗಳನ್ನು ಸೇರಿಸಬಹುದು.",

        farmerMarket: "ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ಮಾರಾಟ ಮಾಡಲು ಹತ್ತಿರದ ಕೃಷಿ ಮಾರುಕಟ್ಟೆಗಳನ್ನು (ಮಂಡಿಗಳನ್ನು) ಪರಿಶೀಲಿಸಿ ಬೆಲೆಗಳನ್ನು ಹೋಲಿಸಬಹುದು. AgriConnect ನಲ್ಲಿ ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ಪಟ್ಟಿ ಮಾಡಿ ಖರೀದಿದಾರರಿಂದ ಕೊಡುಗೆಗಳನ್ನು ಪಡೆಯಬಹುದು.",

        buyerMarket: "ಕೃಷಿ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ (ಮಂಡಿಗಳಲ್ಲಿ) ಬೆಲೆಗಳನ್ನು ಹೋಲಿಸಿ AgriConnect ನಲ್ಲಿ ರೈತರ ಬೆಳೆ ಪಟ್ಟಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಖರೀದಿಸಬಹುದು.",

        farmerSelling: "ನೀವು AgriConnect ನಲ್ಲಿ ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ಪಟ್ಟಿ ಮಾಡಿ ಖರೀದಿದಾರರಿಂದ ಕೊಡುಗೆಗಳನ್ನು ಪಡೆಯಬಹುದು.",

        buyerSelling: "AgriConnect ನಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಲಾದ ಬೆಳೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ರೈತರನ್ನು ಸಂಪರ್ಕಿಸಿ ಖರೀದಿಸಬಹುದು.",
        buyerContact: "AgriConnect ನಲ್ಲಿ ಲಭ್ಯವಿರುವ ಬೆಳೆಗಳ ಪಟ್ಟಿಯನ್ನು ಪರಿಶೀಲಿಸಿ, ನಿಮಗೆ ಬೇಕಾದ ಬೆಳೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ರೈತರು ನೀಡಿರುವ ಸಂಪರ್ಕ ವಿವರಗಳ ಮೂಲಕ ಬೆಲೆ ಮತ್ತು ಪ್ರಮಾಣದ ಬಗ್ಗೆ ಚರ್ಚಿಸಬಹುದು.",
        farmerBidding: "ಖರೀದಿದಾರರು ನಿಮ್ಮ ಬೆಳೆಗಳಿಗೆ ಬಿಡ್ ಮಾಡಬಹುದು. ನೀವು ಕೊಡುಗೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಆಯ್ಕೆ ಮಾಡಬಹುದು.",

        buyerBidding: "ನೀವು ಪಟ್ಟಿ ಮಾಡಲಾದ ಬೆಳೆಗಳಿಗೆ ಬಿಡ್ ಮಾಡಿ ರೈತರಿಗೆ ಖರೀದಿ ಕೊಡುಗೆಗಳನ್ನು ನೀಡಬಹುದು.",

        askCrop: "ಯಾವ ಬೆಳೆಯ ಬೆಲೆ ತಿಳಿಯಬೇಕು? ಟೊಮೇಟೊ, ಈರುಳ್ಳಿ ಅಥವಾ ಆಲೂಗಡ್ಡೆ?",

        fallbackFarmer: "ಬೆಳೆಗಳ ಬೆಲೆ, ಕೃಷಿ ಮಾರುಕಟ್ಟೆಗಳು, ಬೆಳೆ ಪಟ್ಟಿ, ಮಾರಾಟ ಬೆಲೆ ಮತ್ತು ಖರೀದಿದಾರರ ಕೊಡುಗೆಗಳ ಬಗ್ಗೆ ನಾನು ಸಹಾಯ ಮಾಡಬಹುದು. ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ!",

        fallbackBuyer: "ಬೆಳೆಗಳು, ಬೆಲೆಗಳು, ರೈತರ ಪಟ್ಟಿಗಳು, ಖರೀದಿ ಮತ್ತು ಬಿಡ್ಡಿಂಗ್ ಬಗ್ಗೆ ನಾನು ಸಹಾಯ ಮಾಡಬಹುದು. ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ!"
    }
};

// Check whether a question contains any matching keyword
function containsAny(text, keywords) {
    return keywords.some(keyword => text.includes(keyword));
}

// Identify crop price
function getCropName(text) {
    if (containsAny(text, ["tomato", "ಟೊಮೇಟೊ", "ಟೊಮಾಟೊ"])) {
        return "Tomato";
    }

    if (containsAny(text, ["onion", "ಈರುಳ್ಳಿ"])) {
        return "Onion";
    }

    if (containsAny(text, ["potato", "ಆಲೂಗಡ್ಡೆ"])) {
        return "Potato";
    }

    return null;
}

// Generate crop price response
function getPriceMessage(crop, language, marketPriceRecords) {
    let hasMarketData = marketPriceRecords.length > 0;
    let result = getPriceRecommendation(
        crop,
        hasMarketData ? marketPriceRecords : undefined
    );

    if (!result.success && hasMarketData) {
        result = getPriceRecommendation(crop);
        hasMarketData = false;
    }

    if (!result.success) {
        if (language === "kn") {
            return "ಕ್ಷಮಿಸಿ, ಈ ಬೆಳೆಗೆ ಬೆಲೆ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.";
        }
        return result.message;
    }

    const kannadaCropNames = {
        Tomato: "ಟೊಮೇಟೊ",
        Onion: "ಈರುಳ್ಳಿ",
        Potato: "ಆಲೂಗಡ್ಡೆ"
    };

    if (language === "kn") {
        return `${kannadaCropNames[crop]} ಬೆಲೆ ವಿವರಗಳು (${hasMarketData ? "ಮಾರುಕಟ್ಟೆ ದತ್ತಾಂಶ" : "ಮಾದರಿ ಡೇಟಾ"}):

ಕನಿಷ್ಠ ಬೆಲೆ: ₹${result.minimumPrice}/ಕೆಜಿ
ಗರಿಷ್ಠ ಬೆಲೆ: ₹${result.maximumPrice}/ಕೆಜಿ
ಸರಾಸರಿ ಬೆಲೆ: ₹${result.averagePrice}/ಕೆಜಿ
ಶಿಫಾರಸು ಮಾಡಿದ ಪಟ್ಟಿ ಬೆಲೆ: ₹${result.suggestedPrice}/ಕೆಜಿ`;
    }

    return `Based on ${hasMarketData ? "reported market data" : "sample data"}, here are the ${crop} price details:

Minimum price: ₹${result.minimumPrice}/kg
Maximum price: ₹${result.maximumPrice}/kg
Average price: ₹${result.averagePrice}/kg
Suggested listing price: ₹${result.suggestedPrice}/kg`;
}

// Main chatbot function
function getChatbotResponse(
    message,
    language = "en",
    role = "farmer",
    marketPriceRecords = []
) {

    // Normalize message
    const text = message
        .toLowerCase()
        .trim()
        .replace(/[?!.,]/g, "");

    const response = translations[language] || translations.en;
    const selectedRole = role === "buyer" ? "buyer" : "farmer";

    // 1. Greetings
    
// 1. Greetings
const isGreeting =
    /\b(hi|hey|hello)\b/.test(text) ||
    /\b(good morning|good afternoon|good evening)\b/.test(text) ||
    text.includes("ನಮಸ್ಕಾರ");

if (isGreeting) {
    return response.greeting;
}

    // 2. Help and features
    if (containsAny(text, [
        "help", "what can you do", "how does this work",
        "features", "what are your features",
        "what can i do", "how can you help",
        "ಸಹಾಯ", "ಏನು ಮಾಡಬಹುದು"
    ])) {
        return selectedRole === "farmer"
            ? response.farmerHelp
            : response.buyerHelp;
    }

    // 3. What is available on AgriConnect?
    if (containsAny(text, [
        "things available",
        "what is available",
        "what are available",
        "what all is available",
        "tell me the things",
        "available options",
        "what can i explore",
        "what do you offer",
        "services available",
        "ಎಲ್ಲಾ ಸೌಲಭ್ಯ",
        "ಏನು ಲಭ್ಯವಿದೆ"
    ])) {
        return selectedRole === "farmer"
            ? response.farmerFeatures
            : response.buyerFeatures;
    }

    // 4. Crop price questions
    if (containsAny(text, [
        "price", "rate", "cost", "market price",
        "how much", "ಬೆಲೆ", "ದರ", "ಎಷ್ಟು"
    ])) {
        const crop = getCropName(text);

        if (crop) {
            return getPriceMessage(crop, language, marketPriceRecords);
        }

        return response.askCrop;
    }

    // 5. Available crops
    if (containsAny(text, [
        "available crops",
        "which crops",
        "what crops",
        "list of crops",
        "crops available",
        "show me crops",
        "available vegetables",
        "ಯಾವ ಬೆಳೆ",
        "ಲಭ್ಯವಿರುವ ಬೆಳೆ"
    ])) {
        return response.availableCrops;
    }

    // 6. Market and Mandi questions
    if (containsAny(text, [
        "where can i sell",
        "where to sell",
        "where should i sell",
        "where can we sell",
        "selling market",
        "agricultural market",
        "market near",
        "nearby market",
        "mandi",
        "markets",
        "market",
        "ಮಾರುಕಟ್ಟೆ",
        "ಮಂಡಿ",
        "ಎಲ್ಲಿ ಮಾರಾಟ",
        "ಎಲ್ಲಿ ಮಾರಬಹುದು"
    ])) {
        return selectedRole === "farmer"
            ? response.farmerMarket
            : response.buyerMarket;
    }

    // 7. Listing crops and receiving buyer offers
    if (containsAny(text, [
        "list my crops",
        "list crops",
        "how can i list",
        "how do i list",
        "upload my crops",
        "add my crops",
        "post my crops",
        "receive buyer offers",
        "get buyer offers",
        "how can i receive offers",
        "how to receive offers",
        "buyer offers",
        "offers from buyers",
        "sell on agriconnect",
        "list on agriconnect",
        "ರೈತರ ಕೊಡುಗೆ",
        "ಬೆಳೆಗಳನ್ನು ಪಟ್ಟಿ"
    ])) {
        return selectedRole === "farmer"
            ? response.farmerSelling
            : response.buyerSelling;
    }

    // Contact farmers
if (containsAny(text, [
    "contact farmer",
    "contact farmers",
    "how can i contact",
    "farmer contact",
    "talk to farmer",
    "speak to farmer",
    "ರೈತರನ್ನು ಸಂಪರ್ಕ"
])) {
    return response.buyerContact;
}

    // 8. Buying and purchasing
    if (containsAny(text, [
        "how can i buy",
        "how do i buy",
        "where can i buy",
        "purchase crops",
        "buy crops",
        "buy produce",
        "purchase produce",
        "contact farmers",
        "ಖರೀದಿಸ",
        "ಖರೀದಿ"
    ])) {
        return response.buyerSelling;
    }

    // 9. Selling questions
    if (containsAny(text, [
        "how can i sell",
        "how do i sell",
        "sell my crops",
        "selling my crops",
        "sell produce",
        "ಮಾರಾಟ"
    ])) {
        return selectedRole === "farmer"
            ? response.farmerMarket
            : response.buyerSelling;
    }

    // 10. Bidding questions
    if (containsAny(text, [
        "bid", "bidding", "place an offer",
        "make an offer", "how to offer",
        "ಹರಾಜು", "ಬಿಡ್"
    ])) {
        return selectedRole === "farmer"
            ? response.farmerBidding
            : response.buyerBidding;
    }

    // 11. Role-specific fallback
    return selectedRole === "farmer"
        ? response.fallbackFarmer
        : response.fallbackBuyer;
}

export default getChatbotResponse;
