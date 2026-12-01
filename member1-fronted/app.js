import { onAuthStateChanged, signOut } from "../member2-backend/auth-service.js";
import { auth, firebaseConfigured } from "../member2-backend/firebase.js";
import {
  createBid,
  createCrop,
  getFarmerProfile,
  getUserProfile,
  setBidStatus,
  subscribeCrops,
  subscribeUserBids,
  updateCrop,
  uploadImage
} from "../member2-backend/firestore-service.js";
import { mountMarketPrices } from "./market-prices.js";

const isFarmerDashboard = Boolean(document.getElementById("farmerCropGrid"));
const role = isFarmerDashboard ? "farmer" : "buyer";
const cropsGrid = document.getElementById(
  isFarmerDashboard ? "farmerCropGrid" : "buyerCropGrid"
);
const dashboardMessage = document.getElementById("dashboardMessage");
const cropForm = document.getElementById("cropForm");
const bidForm = document.getElementById("bidForm");
const editCropForm = document.getElementById("editCropForm");
let currentUser = null;
let currentProfile = null;
let crops = [];
let bids = [];
let selectedCrop = null;
let unsubscribeCrops = null;
let unsubscribeBids = null;

function showMessage(message, isError = false, target = dashboardMessage) {
  if (!target) return;
  target.textContent = message;
  target.classList.toggle("form-error", isError);
  target.classList.toggle("form-success", !isError);
}

function setButtonBusy(button, busy, busyText, idleText) {
  if (!button) return;
  button.disabled = busy;
  button.textContent = busy ? busyText : idleText;
}

function createTextElement(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function formatPrice(value) {
  const price = Number(value);
  return Number.isFinite(price) ? `₹${price.toFixed(2)}` : "—";
}

function handleDataError(error) {
  console.error("Could not load AgriConnect data:", error);
  showMessage(
    "Could not load data from Firebase. Check your connection and Firestore rules.",
    true
  );
}

function renderFarmerCrops() {
  if (!cropsGrid) return;
  const farmerCrops = crops.filter(
    (crop) => crop.farmerUid === currentUser?.uid && crop.active !== false
  );
  cropsGrid.replaceChildren();

  if (farmerCrops.length === 0) {
    cropsGrid.append(createTextElement("p", "You haven't listed any crops yet."));
  }

  for (const crop of farmerCrops) {
    const card = document.createElement("article");
    card.className = "crop-card";
    if (crop.photos?.length) {
      const photoList = document.createElement("div");
      photoList.className = "crop-listing-photos";
      crop.photos.forEach((url, index) => {
        const image = document.createElement("img");
        image.src = url;
        image.alt = `${crop.name} photo ${index + 1}`;
        image.loading = "lazy";
        image.className = "crop-listing-photo";
        photoList.append(image);
      });
      card.append(photoList);
    } else {
      card.append(createTextElement("div", crop.emoji || "🌱", "crop-emoji"));
    }

    const details = document.createElement("div");
    details.className = "crop-details";
    details.append(
      createTextElement("h3", crop.name),
      createTextElement("p", `Quantity: ${crop.quantity} kg`),
      createTextElement("p", `Quality: ${crop.quality}`),
      createTextElement("p", `Location: ${crop.location}`),
      createTextElement("p", `${formatPrice(crop.price)} / kg`, "crop-price"),
      createTextElement("span", "Active", "status")
    );
    const editButton = createTextElement("button", "✏️ Edit Crop", "secondary-btn");
    editButton.type = "button";
    editButton.dataset.editCrop = crop.id;
    details.append(editButton);
    card.append(details);
    cropsGrid.append(card);
  }

  const count = document.getElementById("listingCount");
  if (count) count.textContent = String(farmerCrops.length);
}

function renderBuyerCrops(searchText = "") {
  if (!cropsGrid) return;
  const term = searchText.trim().toLowerCase();
  const available = crops.filter(
    (crop) => crop.active !== false &&
      crop.farmerUid !== currentUser?.uid &&
      String(crop.name || "").toLowerCase().includes(term)
  );
  cropsGrid.replaceChildren();

  if (available.length === 0) {
    cropsGrid.append(createTextElement("p", "No matching crops are available."));
  }

  for (const crop of available) {
    const card = document.createElement("article");
    card.className = "crop-card";
    if (crop.photos?.length) {
      const image = document.createElement("img");
      image.src = crop.photos[0];
      image.alt = `${crop.name} photo`;
      image.loading = "lazy";
      image.className = "crop-listing-photo";
      card.append(image);
    } else {
      card.append(createTextElement("div", crop.emoji || "🌱", "crop-emoji"));
    }

    const details = document.createElement("div");
    details.className = "crop-details";
    details.append(
      createTextElement("h3", crop.name),
      createTextElement("p", `Farmer: ${crop.farmerName || "Farmer"}`)
    );
    const profileButton = createTextElement(
      "button",
      "👤 View Farmer Profile",
      "secondary-btn"
    );
    profileButton.type = "button";
    profileButton.dataset.farmerProfile = crop.farmerUid;
    details.append(profileButton);
    details.append(
      createTextElement("p", `Quantity: ${crop.quantity} kg`),
      createTextElement("p", `📍 ${crop.location || "Location not specified"}`),
      createTextElement("p", `Pickup Address: ${crop.address || "Contact farmer"}`),
      createTextElement("p", `Quality: ${crop.quality || "Not specified"}`),
      createTextElement("p", `${formatPrice(crop.price)} / kg`, "crop-price")
    );
    const bidButton = createTextElement("button", "Place Bid", "primary-btn");
    bidButton.type = "button";
    bidButton.dataset.placeBid = crop.id;
    details.append(bidButton);
    card.append(details);
    cropsGrid.append(card);
  }

  const count = document.getElementById("buyerCropCount");
  if (count) count.textContent = String(available.length);
}

function renderBuyerBids() {
  const list = document.getElementById("myBidsList");
  if (!list) return;
  list.replaceChildren();

  if (bids.length === 0) {
    list.append(createTextElement("p", "No bids placed yet."));
    return;
  }

  for (const bid of bids) {
    const card = document.createElement("article");
    card.className = "content-card buyer-bid-card";
    card.append(
      createTextElement("h3", `🌾 ${bid.cropName}`),
      createTextElement("p", `Bid Price: ${formatPrice(bid.amount)} / kg`),
      createTextElement("p", `Quantity: ${bid.quantity} kg`),
      createTextElement("p", `Status: ${bid.status || "Pending"}`)
    );
    list.append(card);
  }
}

function renderFarmerBids() {
  const list = document.getElementById("farmerBidsList");
  if (!list) return;
  list.replaceChildren();

  if (bids.length === 0) {
    list.append(createTextElement("p", "No bids received yet."));
    return;
  }

  for (const bid of bids) {
    const card = document.createElement("article");
    card.className = "crop-card";
    card.append(
      createTextElement("h3", `🌾 ${bid.cropName}`),
      createTextElement("p", `Buyer Offer: ${formatPrice(bid.amount)} / kg`),
      createTextElement("p", `Requested Quantity: ${bid.quantity} kg`),
      createTextElement("p", `Status: ${bid.status || "Pending"}`)
    );

    if (bid.status === "Pending") {
      for (const [status, label, className] of [
        ["Accepted", "✓ Accept Bid", "primary-btn"],
        ["Rejected", "✕ Reject Bid", "secondary-btn"]
      ]) {
        const button = createTextElement("button", label, className);
        button.type = "button";
        button.dataset.bidStatus = status;
        button.dataset.bidId = bid.id;
        card.append(button);
      }
    }
    list.append(card);
  }
}

function renderStats() {
  if (role === "farmer") {
    const acceptedCount = bids.filter((bid) => bid.status === "Accepted").length;
    const total = document.getElementById("bidCount");
    const accepted = document.getElementById("acceptedBidCount");
    if (total) total.textContent = String(bids.length);
    if (accepted) accepted.textContent = String(acceptedCount);
    return;
  }

  const acceptedCount = bids.filter((bid) => bid.status === "Accepted").length;
  const completedCount = bids.filter((bid) => bid.status === "Completed").length;
  const total = document.getElementById("buyerBidCount");
  const accepted = document.getElementById("buyerAcceptedCount");
  const completed = document.getElementById("buyerCompletedCount");
  if (total) total.textContent = String(bids.length);
  if (accepted) accepted.textContent = String(acceptedCount);
  if (completed) completed.textContent = String(completedCount);
}

function renderAll() {
  if (role === "farmer") {
    renderFarmerCrops();
    renderFarmerBids();
  } else {
    renderBuyerCrops(document.getElementById("searchCrop")?.value || "");
    renderBuyerBids();
  }
  renderStats();
}

function compressCropPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected photo."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("The selected photo could not be decoded."));
      image.onload = () => {
        const maxSize = 1000;
        const ratio = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * ratio);
        canvas.height = Math.round(image.height * ratio);
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Photo processing is not available in this browser."));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("The selected photo could not be compressed."));
        }, "image/jpeg", 0.75);
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

async function uploadPhotos(files, category, uid) {
  if (files.length > 5) throw new Error("You can upload a maximum of five photos.");
  if (files.some((file) => !file.type.startsWith("image/"))) {
    throw new Error("Please choose image files only.");
  }

  const urls = [];
  for (const file of files) {
    const compressed = await compressCropPhoto(file);
    urls.push(await uploadImage(uid, category, compressed));
  }
  return urls;
}

if (cropForm) {
  cropForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = cropForm.querySelector('button[type="submit"]');
    const message = document.getElementById("cropMessage");
    setButtonBusy(button, true, "Saving listing...", "Add Crop Listing");
    showMessage("", false, message);

    try {
      const files = Array.from(document.getElementById("cropPhotos").files);
      const photos = await uploadPhotos(files, "crop-photos", currentUser.uid);
      const village = document.getElementById("cropVillage").value.trim();
      const district = document.getElementById("cropDistrict").value.trim();
      const state = document.getElementById("cropState").value.trim();

      await createCrop({
        name: document.getElementById("cropName").value.trim(),
        quantity: Number(document.getElementById("cropQuantity").value),
        quality: document.getElementById("cropQuality").value,
        price: Number(document.getElementById("cropPrice").value),
        state,
        district,
        village,
        address: document.getElementById("cropAddress").value.trim(),
        location: [village, district, state].filter(Boolean).join(", "),
        farmerUid: currentUser.uid,
        farmerName: currentProfile.name,
        emoji: getCropEmoji(document.getElementById("cropName").value),
        photos
      });

      cropForm.reset();
      const preview = document.getElementById("cropPhotoPreview");
      if (preview) preview.replaceChildren();
      showMessage("Crop listing saved to the marketplace.", false, message);
    } catch (error) {
      console.error("Crop listing error:", error);
      showMessage(error.message || "Unable to save this listing.", true, message);
    } finally {
      setButtonBusy(button, false, "Saving listing...", "Add Crop Listing");
    }
  });
}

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

function openBidModal(cropId) {
  selectedCrop = crops.find((crop) => crop.id === cropId);
  if (!selectedCrop) {
    showMessage("That crop listing is no longer available.", true);
    return;
  }
  document.getElementById("bidCropName").textContent = selectedCrop.name;
  document.getElementById("bidExpectedPrice").textContent =
    `${formatPrice(selectedCrop.price)}/kg`;
  document.getElementById("bidAvailableQuantity").textContent =
    `${selectedCrop.quantity} kg`;
  document.getElementById("bidAmount").value = "";
  document.getElementById("bidQuantity").value = "";
  document.getElementById("bidQuantity").max = selectedCrop.quantity;
  document.getElementById("bidError").textContent = "";
  document.getElementById("bidModal").style.display = "flex";
}

function closeBidModal() {
  const modal = document.getElementById("bidModal");
  if (modal) modal.style.display = "none";
  selectedCrop = null;
}

function closeFarmerProfile() {
  const modal = document.getElementById("farmerProfileModal");
  if (modal) modal.style.display = "none";
}

async function viewFarmerProfile(uid) {
  const modal = document.getElementById("farmerProfileModal");
  const content = document.getElementById("farmerProfileContent");
  content.replaceChildren(createTextElement("p", "Loading farmer profile..."));
  modal.style.display = "flex";

  try {
    const profile = await getFarmerProfile(uid);
    content.replaceChildren();
    if (!profile) {
      content.append(createTextElement("p", "Farmer profile is not available yet."));
      return;
    }

    content.append(
      createTextElement("h3", profile.name || "Farmer"),
      createTextElement("p", `Farmer ID: ${profile.farmerId || "Not provided"}`),
      createTextElement("h4", "About the Farmer"),
      createTextElement("p", profile.about || "No description provided."),
      createTextElement("h4", "Farming Methods"),
      createTextElement("p", profile.methods || "Not provided."),
      createTextElement("h4", "Fertilizers and Inputs"),
      createTextElement("p", profile.inputs || "Not provided."),
      createTextElement("h4", "Contact"),
      createTextElement("p", profile.contact || "Not provided.")
    );
    if (profile.photos?.length) {
      const photos = document.createElement("div");
      photos.className = "crop-photo-preview";
      profile.photos.forEach((url, index) => {
        const image = document.createElement("img");
        image.src = url;
        image.alt = `Farm photo ${index + 1}`;
        image.loading = "lazy";
        photos.append(image);
      });
      content.append(createTextElement("h4", "Farm Photos"), photos);
    }
  } catch (error) {
    console.error("Farmer profile error:", error);
    content.replaceChildren(
      createTextElement("p", "Could not load this farmer profile.")
    );
  }
}

if (cropsGrid) {
  cropsGrid.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit-crop]");
    if (editButton) {
      const crop = crops.find((item) => item.id === editButton.dataset.editCrop);
      if (crop) openEditCropModal(crop);
      return;
    }

    const profileButton = event.target.closest("[data-farmer-profile]");
    if (profileButton) {
      await viewFarmerProfile(profileButton.dataset.farmerProfile);
      return;
    }

    const bidButton = event.target.closest("[data-place-bid]");
    if (bidButton) openBidModal(bidButton.dataset.placeBid);
  });
}

function openEditCropModal(crop) {
  document.getElementById("editCropId").value = crop.id;
  document.getElementById("editCropName").value = crop.name;
  document.getElementById("editCropQuantity").value = crop.quantity;
  document.getElementById("editCropQuality").value = crop.quality;
  document.getElementById("editCropPrice").value = crop.price;
  document.getElementById("editCropState").value = crop.state || "";
  document.getElementById("editCropDistrict").value = crop.district || "";
  document.getElementById("editCropVillage").value = crop.village || "";
  document.getElementById("editCropAddress").value = crop.address || "";

  const photoContainer = document.getElementById("editCurrentPhotos");
  photoContainer.replaceChildren();
  for (const [index, url] of (crop.photos || []).entries()) {
    const image = document.createElement("img");
    image.src = url;
    image.alt = `Crop photo ${index + 1}`;
    image.loading = "lazy";
    photoContainer.append(image);
  }
  document.getElementById("editCropPhotos").value = "";
  document.getElementById("removeOldPhotos").checked = false;
  document.getElementById("editCropModal").style.display = "flex";
}

function closeEditCropModal() {
  document.getElementById("editCropModal").style.display = "none";
}

if (editCropForm) {
  editCropForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = editCropForm.querySelector('button[type="submit"]');
    setButtonBusy(button, true, "Saving changes...", "Save Changes");

    try {
      const cropId = document.getElementById("editCropId").value;
      const crop = crops.find((item) => item.id === cropId);
      if (!crop || crop.farmerUid !== currentUser.uid) {
        throw new Error("Crop listing not found.");
      }

      const newFiles = Array.from(document.getElementById("editCropPhotos").files);
      const oldPhotos = document.getElementById("removeOldPhotos").checked
        ? []
        : (crop.photos || []);
      if (oldPhotos.length + newFiles.length > 5) {
        throw new Error("You can keep a maximum of five photos.");
      }
      const photos = [
        ...oldPhotos,
        ...await uploadPhotos(newFiles, "crop-photos", currentUser.uid)
      ];
      const name = document.getElementById("editCropName").value.trim();
      const village = document.getElementById("editCropVillage").value.trim();
      const district = document.getElementById("editCropDistrict").value.trim();
      const state = document.getElementById("editCropState").value.trim();

      await updateCrop(cropId, {
        name,
        quantity: Number(document.getElementById("editCropQuantity").value),
        quality: document.getElementById("editCropQuality").value,
        price: Number(document.getElementById("editCropPrice").value),
        village,
        district,
        state,
        address: document.getElementById("editCropAddress").value.trim(),
        location: [village, district, state].filter(Boolean).join(", "),
        emoji: getCropEmoji(name),
        photos
      });

      closeEditCropModal();
      editCropForm.reset();
    } catch (error) {
      console.error("Crop update error:", error);
      showMessage(error.message || "Unable to update crop.", true);
    } finally {
      setButtonBusy(button, false, "Saving changes...", "Save Changes");
    }
  });
}

if (bidForm) {
  bidForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = bidForm.querySelector('button[type="submit"]');
    const error = document.getElementById("bidError");
    error.textContent = "";

    try {
      if (!selectedCrop) throw new Error("Choose a crop before placing a bid.");
      const amount = Number(document.getElementById("bidAmount").value);
      const quantity = Number(document.getElementById("bidQuantity").value);
      if (!Number.isFinite(amount) || amount <= 0) {
        throw new Error("Enter a valid bid price.");
      }
      if (!Number.isFinite(quantity) || quantity <= 0 ||
          quantity > Number(selectedCrop.quantity)) {
        throw new Error("Enter a quantity within the available stock.");
      }

      setButtonBusy(button, true, "Submitting...", "Submit Bid");
      await createBid({
        cropId: selectedCrop.id,
        buyerUid: currentUser.uid,
        buyerName: currentProfile.name,
        farmerUid: selectedCrop.farmerUid,
        farmerName: selectedCrop.farmerName,
        amount,
        quantity,
        unit: "kg",
        total: amount * quantity
      });
      closeBidModal();
    } catch (submitError) {
      console.error("Bid submission error:", submitError);
      error.textContent = submitError.message || "Could not submit the bid.";
    } finally {
      setButtonBusy(button, false, "Submitting...", "Submit Bid");
    }
  });
}

const searchInput = document.getElementById("searchCrop");
if (searchInput) {
  searchInput.addEventListener("input", () => renderBuyerCrops(searchInput.value));
}

document.getElementById("farmerBidsList")?.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-bid-status]");
  if (!button) return;
  button.disabled = true;
  try {
    await setBidStatus(button.dataset.bidId, button.dataset.bidStatus);
  } catch (error) {
    console.error("Bid update error:", error);
    showMessage(error.message || "Could not update the bid.", true);
    button.disabled = false;
  }
});

const marketPricesContainer = document.getElementById("marketPriceContainer");
if (marketPricesContainer && firebaseConfigured) {
  mountMarketPrices(
    marketPricesContainer,
    document.getElementById("marketPriceSearch")
  );
} else if (marketPricesContainer) {
  marketPricesContainer.textContent =
    "Firebase is not configured. Add project settings to .env.local to load market prices.";
}

window.closeBidModal = closeBidModal;
window.closeEditCropModal = closeEditCropModal;
window.closeFarmerProfile = closeFarmerProfile;

document.getElementById("logoutButton")?.addEventListener("click", async () => {
  try {
    await signOut(auth);
    window.location.assign("index.html");
  } catch (error) {
    console.error("Sign out error:", error);
    showMessage("Could not sign out. Please try again.", true);
  }
});

if (!firebaseConfigured || !auth) {
  showMessage(
    "Firebase is not configured. Copy the project settings into .env.local before using the dashboard.",
    true
  );
} else {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      unsubscribeCrops?.();
      unsubscribeBids?.();
      window.location.replace(role === "farmer" ? "farmer-login.html" : "buyer-login.html");
      return;
    }

    try {
      const profile = await getUserProfile(user.uid);
      if (!profile || profile.role !== role) {
        window.location.replace("index.html");
        return;
      }
      currentUser = user;
      currentProfile = profile;
      const welcome = document.querySelector(".dashboard-header h1");
      if (welcome && profile.name) {
        welcome.textContent = `Welcome, ${profile.name}! ${role === "farmer" ? "👨‍🌾" : "🛍️"}`;
      }

      unsubscribeCrops?.();
      unsubscribeBids?.();
      unsubscribeCrops = subscribeCrops((records) => {
        crops = records;
        renderAll();
      }, handleDataError);
      unsubscribeBids = subscribeUserBids(user.uid, role, (records) => {
        bids = records;
        renderAll();
      }, handleDataError);
    } catch (error) {
      handleDataError(error);
    }
  });
}
