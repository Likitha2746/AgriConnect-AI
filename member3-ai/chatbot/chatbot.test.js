import assert from "node:assert/strict";
import test from "node:test";
import getChatbotResponse from "./chatbot.js";

const marketRecords = [
  {
    commodity: "Tomato",
    district: "Mysuru",
    minPricePerKg: 28,
    maxPricePerKg: 44,
    averagePricePerKg: 35.5
  },
  {
    commodity: "Tomato",
    district: "Shivamogga",
    minPricePerKg: 30,
    maxPricePerKg: 40,
    averagePricePerKg: 34
  }
];

test("English crop price answers use Firestore market records", () => {
  const response = getChatbotResponse(
    "What is the tomato price?",
    "en",
    "farmer",
    marketRecords
  );

  assert.match(response, /reported market data/i);
  assert.match(response, /₹28\.00\/kg/);
  assert.match(response, /₹44\.00\/kg/);
  assert.match(response, /₹34\.75\/kg/);
});

test("Kannada crop price answers stay in Kannada with market values", () => {
  const response = getChatbotResponse(
    "ಟೊಮೇಟೊ ಬೆಲೆ ಎಷ್ಟು?",
    "kn",
    "farmer",
    marketRecords
  );

  assert.match(response, /ಟೊಮೇಟೊ ಬೆಲೆ ವಿವರಗಳು/);
  assert.match(response, /₹28\.00\/ಕೆಜಿ/);
  assert.match(response, /₹44\.00\/ಕೆಜಿ/);
});

test("price recommendations retain the explicit sample-data fallback", () => {
  const response = getChatbotResponse("What is the onion price?");

  assert.match(response, /sample data/i);
  assert.match(response, /Suggested listing price/);
});

test("Kannada price replies remain localized when market data lacks a crop", () => {
  const response = getChatbotResponse(
    "ಈರುಳ್ಳಿ ಬೆಲೆ ಎಷ್ಟು?",
    "kn",
    "buyer",
    marketRecords
  );

  assert.match(response, /ಈರುಳ್ಳಿ ಬೆಲೆ ವಿವರಗಳು/);
  assert.match(response, /ಮಾದರಿ ಡೇಟಾ/);
});
