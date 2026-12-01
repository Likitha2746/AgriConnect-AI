// =====================================
// AGRICONNECT AI - FRONTEND JAVASCRIPT
// =====================================

// Sample crop data
const defaultCrops = [
    {
        id: 1,
        name: "Tomatoes",
        quantity: 500,
        quality: "Premium",
        price: 20,
        location: "Shivamogga",
        farmer: "Ravi",
        emoji: "🍅"
    },
    {
        id: 2,
        name: "Rice",
        quantity: 200,
        quality: "Good",
        price: 35,
        location: "Shivamogga",
        farmer: "Suresh",
        emoji: "🌾"
    },
    {
        id: 3,
        name: "Maize",
        quantity: 300,
        quality: "Premium",
        price: 22,
        location: "Davanagere",
        farmer: "Kumar",
        emoji: "🌽"
    }
];

// Read saved crops or create sample data
function getCrops() {
    const saved = localStorage.getItem("agriCrops");

    if (saved) {
        return JSON.parse(saved);
    }

    localStorage.setItem(
        "agriCrops",
        JSON.stringify(defaultCrops)
    );

    return defaultCrops;
}

// Save crops
function saveCrops(crops) {
    localStorage.setItem(
        "agriCrops",
        JSON.stringify(crops)
    );
}

// Choose an emoji for a crop
function getCropEmoji(name) {
    const crop = name.toLowerCase();

    if (crop.includes("tomato")) return "🍅";
    if (crop.includes("rice")) return "🌾";
    if (crop.includes("maize")) return "🌽";
    if (crop.includes("potato")) return "🥔";
    if (crop.includes("onion")) return "🧅";
    if (crop.includes("apple")) return "🍎";
    if (crop.includes("mango")) return "🥭";

    return "🌱";
}

// Display farmer's crop listings
function displayFarmerCrops() {
    const grid = document.getElementById("farmerCropGrid");

    if (!grid) return;

    const crops = getCrops();

    const farmerMobile = localStorage.getItem("loggedInFarmer");

    // Show only this farmer's listings
    const farmerCrops = crops.filter(crop =>
        crop.farmerMobile === farmerMobile
    );

    grid.innerHTML = "";

    if (farmerCrops.length === 0) {
        grid.innerHTML = "<p>You haven't listed any crops yet.</p>";
    }

    farmerCrops.forEach(crop => {
        grid.innerHTML += `
            <div class="crop-card">

                ${
                    crop.photos && crop.photos.length > 0
                    ? `
                        <div class="crop-listing-photos">
                            ${crop.photos.map((photo, index) => `
                                <img
                                    src="${photo}"
                                    alt="${crop.name} photo ${index + 1}"
                                    class="crop-listing-photo"
                                >
                            `).join("")}
                        </div>
                    `
                    : `
                        <div class="crop-emoji">
                            ${crop.emoji}
                        </div>
                    `
                }

                <div class="crop-details">

                    <h3>${crop.name}</h3>

                    <p>Quantity: ${crop.quantity} kg</p>

                    <p>Quality: ${crop.quality}</p>

                    <p>Location: ${crop.location}</p>

                    <p class="crop-price">
                        ₹${crop.price} / kg
                    </p>

                    <span class="status">Active</span>
                    <button class="secondary-btn"
    onclick="editCrop(${crop.id})">
    ✏️ Edit Crop
</button>

                </div>
            </div>
        `;
    });

    const count = document.getElementById("listingCount");

    if (count) {
        count.textContent = farmerCrops.length;
    }
}
function displayFarmerBids() {

    const bidsContainer = document.getElementById("farmerBidsList");

    if (!bidsContainer) return;

    const farmerMobile = localStorage.getItem("loggedInFarmer");

    if (!farmerMobile) {
        bidsContainer.innerHTML = "<p>Please login to view bids.</p>";
        return;
    }

    const bids = JSON.parse(
        localStorage.getItem("agriBids") || "[]"
    );

    const farmerBids = bids.filter(
        bid => bid.farmerMobile === farmerMobile
    );

    if (farmerBids.length === 0) {
        bidsContainer.innerHTML = `
            <p>No bids received yet.</p>
        `;
        return;
    }

    bidsContainer.innerHTML = "";

    farmerBids.forEach(bid => {

        const card = document.createElement("div");
        card.className = "crop-card";

        const title = document.createElement("h3");
        title.textContent = "🌾 " + bid.cropName;

        const price = document.createElement("p");
        price.textContent = "Buyer Offer: ₹" + bid.amount + " / kg";

        const quantity = document.createElement("p");
        quantity.textContent = "Requested Quantity: " + bid.quantity + " kg";

        const status = document.createElement("p");
        status.textContent = "Status: " + (bid.status || "Pending");

        card.appendChild(title);
        card.appendChild(price);
        card.appendChild(quantity);
        card.appendChild(status);

        if (!bid.status || bid.status === "Pending") {

            const acceptBtn = document.createElement("button");
            acceptBtn.textContent = "✓ Accept Bid";
            acceptBtn.className = "primary-btn";

            acceptBtn.onclick = function() {
                updateBidStatus(bid.id, "Accepted");
            };

            const rejectBtn = document.createElement("button");
            rejectBtn.textContent = "✕ Reject Bid";
            rejectBtn.className = "secondary-btn";

            rejectBtn.onclick = function() {
                updateBidStatus(bid.id, "Rejected");
            };

            card.appendChild(acceptBtn);
            card.appendChild(rejectBtn);
        }

        bidsContainer.appendChild(card);
    });
}
function updateBidStatus(bidId, newStatus) {

    const farmerMobile = localStorage.getItem("loggedInFarmer");

    const bids = JSON.parse(
        localStorage.getItem("agriBids") || "[]"
    );

    const bid = bids.find(item => item.id === bidId);

    if (!bid || bid.farmerMobile !== farmerMobile) {
        alert("Bid not found or access denied.");
        return;
    }

    if (bid.status !== "Pending") {
        alert("This bid has already been processed.");
        return;
    }

    const confirmation = confirm(
        "Are you sure you want to " +
        newStatus.toLowerCase() + " this bid?"
    );

    if (!confirmation) return;

    bid.status = newStatus;

    localStorage.setItem(
        "agriBids",
        JSON.stringify(bids)
    );

    displayFarmerBids();
}

// Compress crop photos before saving
function compressCropPhoto(file) {
    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = function(event) {

            const img = new Image();

            img.onload = function() {

                const canvas = document.createElement("canvas");

                const maxSize = 1000;

                let width = img.width;
                let height = img.height;

                if (width > maxSize || height > maxSize) {
                    const ratio = Math.min(
                        maxSize / width,
                        maxSize / height
                    );

                    width *= ratio;
                    height *= ratio;
                }

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);

                resolve(
                    canvas.toDataURL("image/jpeg", 0.7)
                );
            };

            img.onerror = reject;
            img.src = event.target.result;
        };

        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}


// Add new crop
const cropForm = document.getElementById("cropForm");

if (cropForm) {

    cropForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("cropName").value.trim();

        const quantity = Number(
            document.getElementById("cropQuantity").value
        );

        const quality = document.getElementById("cropQuality").value;

        const price = Number(
            document.getElementById("cropPrice").value
        );

        const state = document.getElementById("cropState").value.trim();
        const district = document.getElementById("cropDistrict").value.trim();
        const village = document.getElementById("cropVillage").value.trim();
        const address = document.getElementById("cropAddress").value.trim();

        const photoInput = document.getElementById("cropPhotos");
        const photoFiles = photoInput ? Array.from(photoInput.files) : [];

        const location = `${village}, ${district}, ${state}`;

        if (
            !name || !state || !district || !village ||
            quantity <= 0 || price <= 0
        ) {
            alert("Please enter valid crop details.");
            return;
        }

        if (photoFiles.length > 5) {
            alert("You can upload a maximum of 5 crop photos.");
            return;
        }

        if (photoFiles.some(file => !file.type.startsWith("image/"))) {
            alert("Please select image files only.");
            return;
        }

        const submitButton = cropForm.querySelector(
            'button[type="submit"]'
        );

        try {

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Uploading Photos...";
            }

            // Compress and convert photos
            const photos = await Promise.all(
                photoFiles.map(file => compressCropPhoto(file))
            );

            const crops = getCrops();

            const farmerMobile = localStorage.getItem("loggedInFarmer");

            const farmerData = farmerMobile
                ? JSON.parse(
                    localStorage.getItem("farmer_" + farmerMobile) || "null"
                )
                : null;

            const newCrop = {
                id: Date.now(),
                name: name,
                quantity: quantity,
                quality: quality,
                price: price,
                state: state,
                district: district,
                village: village,
                address: address,
                location: location,
                farmer: farmerData ? farmerData.name : "Demo Farmer",
                farmerMobile: farmerMobile,
                emoji: getCropEmoji(name),
                photos: photos
            };

            crops.push(newCrop);

            saveCrops(crops);

            alert("Your crop has been listed successfully!");

            cropForm.reset();

            const preview = document.getElementById("cropPhotoPreview");
            if (preview) preview.innerHTML = "";

            displayFarmerCrops();
            displayBuyerCrops();

        } catch (error) {

            console.error("Crop upload error:", error);

            alert(
                "Unable to save this listing. Try selecting fewer or smaller photos."
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Add Crop Listing";
            }
        }
    });
}

// Display crops in buyer marketplace
function displayBuyerCrops(searchText = "") {

    const grid = document.getElementById("buyerCropGrid");

    if (!grid) return;

    const crops = getCrops();

    const filteredCrops = crops.filter(crop =>
        crop.name.toLowerCase().includes(searchText.toLowerCase())
    );

    grid.innerHTML = "";

    if (filteredCrops.length === 0) {
        grid.innerHTML = "<p>No matching crops found.</p>";
        return;
    }

    filteredCrops.forEach(crop => {

        grid.innerHTML += `
            <div class="crop-card">

                ${crop.photos && crop.photos.length > 0 ? `
    <div class="crop-listing-photos">
        ${crop.photos.map((photo, index) => `
            <img
                src="${photo}"
                alt="${crop.name} photo ${index + 1}"
                class="crop-listing-photo"
            >
        `).join("")}
    </div>
` : `
    <div class="crop-emoji">
        ${crop.emoji}
    </div>
`}

                <div class="crop-details">

                    <h3>${crop.name}</h3>

                    <p>Farmer: ${crop.farmer}</p>
                    ${crop.farmerMobile ? `
                        <button class="secondary-btn"
                            onclick="viewFarmerProfile('${crop.farmerMobile}')">
                        👤 View Farmer Profile
                    </button>
                ` : `
                    <p>Farmer profile not linked</p>
                `}

                    <p>Quantity: ${crop.quantity} kg</p>

                    <p>📍 ${crop.location}</p>
                    <p>Pickup Address: ${crop.address || "Contact farmer"}</p>

                    <p>Quality: ${crop.quality}</p>

                    <p class="crop-price">
                        ₹${crop.price} / kg
                    </p>

                    <button
                        class="primary-btn"
                        onclick="placeBid(${crop.id})">
                        Place Bid
                    </button>

                </div>
            </div>
        `;
    });

    const count = document.getElementById("buyerCropCount");

    if (count) {
        count.textContent = crops.length;
    }
}

// Search crops
const searchInput = document.getElementById("searchCrop");

if (searchInput) {
    searchInput.addEventListener("input", function() {
        displayBuyerCrops(this.value);
    });
}

let selectedBidCrop = null;

function placeBid(cropId) {

    const crops = getCrops();

    const crop = crops.find(item => item.id === cropId);

    if (!crop) return;

    selectedBidCrop = crop;

    document.getElementById("bidCropName").innerText =
        crop.name;

    document.getElementById("bidExpectedPrice").innerText =
        "₹" + crop.price + "/kg";

    document.getElementById("bidAvailableQuantity").innerText =
        crop.quantity + " kg";

    document.getElementById("bidAmount").value = "";

    document.getElementById("bidQuantity").value = "";

    document.getElementById("bidQuantity").max = crop.quantity;

    document.getElementById("bidError").innerText = "";

    document.getElementById("bidModal").style.display = "flex";
}

function closeBidModal() {

    document.getElementById("bidModal").style.display = "none";

    selectedBidCrop = null;
}

// Handle bid submission
const bidForm = document.getElementById("bidForm");

if (bidForm) {
    bidForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        if (!selectedBidCrop) return;

        const amount = Number(
            document.getElementById("bidAmount").value
        );

        const quantity = Number(
            document.getElementById("bidQuantity").value
        );

        const crop = selectedBidCrop;

        if (!Number.isFinite(amount) || amount <= 0) {
            document.getElementById("bidError").innerText =
                "Please enter a valid bid price.";
            return;
        }

        if (
            !Number.isFinite(quantity) ||
            quantity <= 0 ||
            quantity > Number(crop.quantity)
        ) {
            document.getElementById("bidError").innerText =
                "Enter a valid quantity within the available stock.";
            return;
        }

        const bids = JSON.parse(
            localStorage.getItem("agriBids") || "[]"
        );

        bids.push({
            id: Date.now(),
            cropId: crop.id,
            cropName: crop.name,
            amount: amount,
            quantity: quantity,
            farmerMobile: crop.farmerMobile || null,
            farmerName: crop.farmer || "Unknown Farmer",
            status: "Pending"
        });

        localStorage.setItem(
            "agriBids",
            JSON.stringify(bids)
        );

        closeBidModal();

        alert("Your bid has been submitted successfully!");

        displayMyBids();
    }
);
}

// Display buyer's bids
function displayMyBids() {

    const list = document.getElementById("myBidsList");

    if (!list) return;

    const bids = JSON.parse(
        localStorage.getItem("agriBids") || "[]"
    );

    if (bids.length === 0) {
        list.innerHTML = "<p>No bids placed yet.</p>";
        return;
    }

    list.innerHTML = bids.map(bid => {

        const status = bid.status || "Pending";

        let statusClass = "pending";

        if (status === "Accepted") {
            statusClass = "accepted";
        } else if (status === "Rejected") {
            statusClass = "rejected";
        }

        return `
            <div class="content-card buyer-bid-card">

                <h3>🌾 ${bid.cropName}</h3>

                <p>Bid Price: ₹${bid.amount} / kg</p>

                <p>Quantity: ${bid.quantity} kg</p>

                <div class="bid-status ${statusClass}">
                    ${status === "Accepted" ? "✓ " : ""}
                    ${status === "Rejected" ? "✕ " : ""}
                    ${status}
                </div>

                ${
                    status === "Accepted"
                    ? "<p>🎉 The farmer has accepted your offer!</p>"
                    : status === "Rejected"
                    ? "<p>The farmer has declined your offer.</p>"
                    : "<p>Waiting for the farmer's response...</p>"
                }

            </div>
        `;
    }).join("");
}

// Run the functions when the page loads
displayFarmerCrops();
displayBuyerCrops();
displayMyBids();
displayFarmerBids();
function farmerLogin(event) {
    event.preventDefault();

    const phone = document.getElementById("farmerPhone").value;
    const password = document.getElementById("farmerPassword").value;

    if (phone.trim() && password.trim()) {
        // Demo-only login. Replace with Firebase authentication later.
        localStorage.setItem("loggedInUser", "farmer");
        window.location.href = "farmer.html";
    }
}

function buyerLogin(event) {
    event.preventDefault();

    const email = document.getElementById("buyerEmail").value;
    const password = document.getElementById("buyerPassword").value;

    if (email.trim() && password.trim()) {
        // Demo-only login. Replace with Firebase authentication later.
        localStorage.setItem("loggedInUser", "buyer");
        window.location.href = "buyer.html";
    }
}
function viewFarmerProfile(mobile) {

    const farmerData = JSON.parse(
        localStorage.getItem("farmer_" + mobile) || "null"
    );

    const profile = JSON.parse(
        localStorage.getItem("farmerProfile_" + mobile) || "null"
    );

    if (!farmerData || !profile) {
        alert("Farmer profile is not available yet.");
        return;
    }

    const profileWindow = window.open("", "_blank");

    if (!profileWindow) {
        alert("Please allow pop-ups to view the farmer profile.");
        return;
    }

    profileWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Farmer Profile | AgriConnect AI</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background: #f8faf7;
                    color: #263b2d;
                    padding: 30px;
                }

                .profile-card {
                    max-width: 600px;
                    margin: 30px auto;
                    background: white;
                    padding: 30px;
                    border-radius: 15px;
                    box-shadow: 0 5px 20px rgba(0,0,0,0.1);
                }

                h1 {
                    color: #246b45;
                }

                h3 {
                    color: #246b45;
                    margin-top: 25px;
                }

                .contact {
                    background: #eaf3e8;
                    padding: 15px;
                    border-radius: 8px;
                }
                .farm-photos {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 12px;
                    margin-top: 15px;
                }

                .farm-photos img {
                    width: 150px;
                    height: 130px;
                    object-fit: cover;
                    border-radius: 10px;
                    border: 2px solid #eaf3e8;
                }
            </style>
        </head>

        <body>
            <div class="profile-card">

                <h1>👨‍🌾 ${farmerData.name}</h1>

                <p><b>Farmer ID:</b> ${farmerData.farmerId}</p>

                <h3>About the Farmer</h3>
                <p>${profile.about}</p>

                <h3>Farming Methods</h3>
                <p>${profile.methods}</p>

                <h3>Fertilizers and Inputs Used</h3>
                <p>${profile.inputs}</p>
                <h3>🌿 Farm Photos</h3>

<div class="farm-photos">
    ${
        profile.photos && profile.photos.length > 0
        ? profile.photos.map((photo, index) => `
    <img src="${photo}" alt="Farm photo ${index + 1}">
`).join("")
        : '<p>No farm photos uploaded yet.</p>'
    }
</div>

                <h3>Contact Information</h3>

                <div class="contact">
                    📞 ${profile.contact}
                </div>

            </div>
        </body>
        </html>
    `);

    profileWindow.document.close();
}
window.addEventListener("storage", function(event) {
    if (event.key === "agriBids") {
        displayMyBids();
    }
});
// =====================================
// EDIT CROP FUNCTIONALITY
// =====================================

function editCrop(cropId) {

    const crops = getCrops();

    const farmerMobile = localStorage.getItem("loggedInFarmer");

    const crop = crops.find(item =>
        item.id === cropId &&
        item.farmerMobile === farmerMobile
    );

    if (!crop) {
        alert("Crop listing not found.");
        return;
    }

    document.getElementById("editCropId").value = crop.id;
    document.getElementById("editCropName").value = crop.name;
    document.getElementById("editCropQuantity").value = crop.quantity;
    document.getElementById("editCropQuality").value = crop.quality;
    document.getElementById("editCropPrice").value = crop.price;
    document.getElementById("editCropState").value = crop.state || "";
    document.getElementById("editCropDistrict").value = crop.district || "";
    document.getElementById("editCropVillage").value = crop.village || "";
    document.getElementById("editCropAddress").value = crop.address || "";

    // Display existing photos
    const photoContainer = document.getElementById("editCurrentPhotos");

    photoContainer.innerHTML = "";

    if (crop.photos && crop.photos.length > 0) {

        photoContainer.innerHTML = crop.photos.map((photo, index) => `
            <img src="${photo}" alt="Crop photo ${index + 1}">
        `).join("");

    } else {
        photoContainer.innerHTML = "<p>No photos uploaded.</p>";
    }

    document.getElementById("editCropPhotos").value = "";
    document.getElementById("removeOldPhotos").checked = false;

    document.getElementById("editCropModal").style.display = "flex";
}


// Close popup
function closeEditCropModal() {
    document.getElementById("editCropModal").style.display = "none";
}


// Save edited crop
const editCropForm = document.getElementById("editCropForm");

if (editCropForm) {

    editCropForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const cropId = Number(
            document.getElementById("editCropId").value
        );

        const crops = getCrops();

        const index = crops.findIndex(crop =>
            crop.id === cropId &&
            crop.farmerMobile === localStorage.getItem("loggedInFarmer")
        );

        if (index === -1) {
            alert("Crop listing not found.");
            return;
        }

        const name = document.getElementById("editCropName").value.trim();
        const quantity = Number(document.getElementById("editCropQuantity").value);
        const quality = document.getElementById("editCropQuality").value;
        const price = Number(document.getElementById("editCropPrice").value);

        const state = document.getElementById("editCropState").value.trim();
        const district = document.getElementById("editCropDistrict").value.trim();
        const village = document.getElementById("editCropVillage").value.trim();
        const address = document.getElementById("editCropAddress").value.trim();

        if (!name || !state || !district || !village ||
            quantity <= 0 || price <= 0) {

            alert("Please enter valid crop details.");
            return;
        }

        const photoInput = document.getElementById("editCropPhotos");
        const newFiles = photoInput ? Array.from(photoInput.files) : [];

        if (newFiles.length > 5) {
            alert("You can select a maximum of 5 photos.");
            return;
        }

        if (newFiles.some(file => !file.type.startsWith("image/"))) {
            alert("Please select image files only.");
            return;
        }

        try {

            const oldPhotos = document.getElementById("removeOldPhotos").checked
                ? []
                : (crops[index].photos || []);

            if (oldPhotos.length + newFiles.length > 5) {
                alert(
                    "You can keep a maximum of 5 photos. Remove old photos or select fewer new ones."
                );
                return;
            }

            const compressedPhotos = await Promise.all(
                newFiles.map(file => compressCropPhoto(file))
            );

            const updatedPhotos = [
                ...oldPhotos,
                ...compressedPhotos
            ];

            crops[index] = {
                ...crops[index],
                name: name,
                quantity: quantity,
                quality: quality,
                price: price,
                state: state,
                district: district,
                village: village,
                address: address,
                location: `${village}, ${district}, ${state}`,
                emoji: getCropEmoji(name),
                photos: updatedPhotos
            };

            saveCrops(crops);

            alert("Crop listing updated successfully!");

            closeEditCropModal();
            editCropForm.reset();

            displayFarmerCrops();
            displayBuyerCrops();

        } catch (error) {

            console.error("Edit crop error:", error);

            alert("Unable to update crop. Try smaller photos.");

        }
    });
}