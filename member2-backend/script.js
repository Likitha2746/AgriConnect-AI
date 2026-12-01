
import { auth, db } from "./src/firebase.js";
import { signInAnonymously } from "firebase/auth";
import {
  doc,
  setDoc,
  collection,
  getDocs
} from "firebase/firestore";

// Firebase Anonymous Login
signInAnonymously(auth)
  .then(async (userCredential) => {
    const user = userCredential.user;

    console.log("Login successful!");
    console.log("User ID:", user.uid);

    await setDoc(
      doc(db, "users", user.uid),
      {
        userId: user.uid,
        name: "Test User"
      },
      { merge: true }
    );

    console.log("Data saved successfully to Firestore!");

    loadMarketPrices();
  })
  .catch((error) => {
    console.error("Login error:", error.message);
  });

// Show website sections
window.showSection = function (sectionId) {
  document.querySelectorAll(".section").forEach((section) => {
    section.classList.add("hidden");
  });

  document.getElementById(sectionId).classList.remove("hidden");

  if (sectionId === "marketPrices") {
    loadMarketPrices();
  }
};

// Load prices from Firestore
async function loadMarketPrices() {
  const container = document.getElementById("marketPriceContainer");

  if (!container) return;

  container.innerHTML = "<p>Loading market prices...</p>";

  try {
    const snapshot = await getDocs(collection(db, "market_prices"));

    if (snapshot.empty) {
      container.textContent = "No market prices available.";
      return;
    }

    const records = snapshot.docs.map((document) => document.data());

    container.innerHTML = `
      <table class="market-table">
        <thead>
          <tr>
            <th>Vegetable</th>
            <th>District</th>
            <th>Min Price (₹/kg)</th>
            <th>Max Price (₹/kg)</th>
            <th>Modal Price (₹/kg)</th>
            <th>Reported Date</th>
          </tr>
        </thead>
        <tbody>
          ${records.map((item) => `
            <tr>
              <td>${escapeHTML(item.commodity)}</td>
              <td>${escapeHTML(item.district)}</td>
              <td>₹${Number(item.minPricePerKg).toFixed(2)}</td>
              <td>₹${Number(item.maxPricePerKg).toFixed(2)}</td>
              <td>₹${Number(item.modalPricePerKg).toFixed(2)}</td>
              <td>${escapeHTML(item.priceDate)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <p class="price-note">
        Reference wholesale prices. These are reported historical
        values, not live market quotes. Source: AGMARKNET-derived
        district market report.
      </p>
    `;
  } catch (error) {
    console.error("Market price error:", error);
    container.textContent =
      "Unable to load prices. Please check your Firebase connection and Firestore rules.";
  }
}

// Escape database text before displaying it
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}
