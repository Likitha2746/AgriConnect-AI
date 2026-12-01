
import marketPrices from "./marketPrices.js";

function getPriceRecommendation(crop, sourcePrices = marketPrices) {
    const normalizeCrop = (value) => String(value || "")
        .toLowerCase()
        .replace(/oes$/, "o")
        .replace(/s$/, "");
    const cropPrices = sourcePrices.filter((item) =>
        normalizeCrop(item.crop || item.commodity) === normalizeCrop(crop)
    );

    if (cropPrices.length === 0) {
        return {
            success: false,
            message: "Sorry, price information is not available for this crop."
        };
    }

    const minimumPrice = Math.min(...cropPrices.map((item) =>
        Number(item.minPricePerKg ?? item.price)
    ));
    const maximumPrice = Math.max(...cropPrices.map((item) =>
        Number(item.maxPricePerKg ?? item.price)
    ));
    const averagePrice = cropPrices.reduce((sum, item) => {
        const average = Number(item.averagePricePerKg ?? item.price);
        const minimum = Number(item.minPricePerKg ?? item.price);
        const maximum = Number(item.maxPricePerKg ?? item.price);
        return sum + (Number.isFinite(average)
            ? average
            : (minimum + maximum) / 2);
    }, 0) / cropPrices.length;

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

