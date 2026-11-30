
import getPriceRecommendation from "./priceAssistant.js";

const result = getPriceRecommendation("Tomato");

console.log("AI Price Recommendation:");
console.log("\nOnion Price Recommendation:");
console.log(getPriceRecommendation("Onion"));

console.log("\nPotato Price Recommendation:");
console.log(getPriceRecommendation("Potato"));

console.log("\nInvalid Crop Test:");
console.log(getPriceRecommendation("Mango"));
console.log(result);
