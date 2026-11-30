
import marketPrices from "./marketPrices.js";

function getPriceRecommendation(crop) {
    const cropPrices = marketPrices.filter(
        item => item.crop.toLowerCase() === crop.toLowerCase()
    );

    if (cropPrices.length === 0) {
        return {
            success: false,
            message: "Sorry, price information is not available for this crop."
        };
    }

    const prices = cropPrices.map(item => item.price);

    const minimumPrice = Math.min(...prices);
    const maximumPrice = Math.max(...prices);

    const total = prices.reduce(
        (sum, price) => sum + price,
        0
    );

    const averagePrice = total / prices.length;

    const suggestedPrice = averagePrice * 1.05;

    return {
        success: true,
        crop: crop,
        minimumPrice: minimumPrice.toFixed(2),
        maximumPrice: maximumPrice.toFixed(2),
        averagePrice: averagePrice.toFixed(2),
        suggestedPrice: suggestedPrice.toFixed(2),
        unit: "kg",
        message: `For ${crop}, the minimum market price is ₹${minimumPrice.toFixed(2)}, maximum is ₹${maximumPrice.toFixed(2)}, and average is ₹${averagePrice.toFixed(2)} per kg. Suggested listing price: ₹${suggestedPrice.toFixed(2)} per kg.`
    };
}

export default getPriceRecommendation;

