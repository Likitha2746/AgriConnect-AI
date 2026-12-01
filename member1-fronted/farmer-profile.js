import { onAuthStateChanged } from "../member2-backend/auth-service.js";
import { auth, firebaseConfigured } from "../member2-backend/firebase.js";
import {
  getFarmerProfile,
  getUserProfile,
  saveFarmerProfile,
  uploadImage
} from "../member2-backend/firestore-service.js";

const form = document.getElementById("farmerProfileForm");
const message = document.getElementById("profileMessage");

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("form-error", isError);
  message.classList.toggle("form-success", !isError);
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected photo."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("The selected photo could not be decoded."));
      image.onload = () => {
        const ratio = Math.min(1, 1000 / Math.max(image.width, image.height));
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

async function loadProfile(user) {
  const account = await getUserProfile(user.uid);
  if (!account || account.role !== "farmer") {
    window.location.replace("farmer-login.html");
    return;
  }

  document.getElementById("registeredName").textContent =
    `Name: ${account.name || ""}`;
  document.getElementById("registeredFarmerId").textContent =
    `Farmer ID: ${account.farmerId || ""}`;
  document.getElementById("registeredMobile").textContent =
    `Registered Mobile: ${account.mobile || ""}`;

  const profile = await getFarmerProfile(user.uid);
  if (profile) {
    document.getElementById("farmerAbout").value = profile.about || "";
    document.getElementById("farmingMethods").value = profile.methods || "";
    document.getElementById("farmingInputs").value = profile.inputs || "";
    document.getElementById("contactNumber").value = profile.contact || account.mobile || "";
  }

  form.onsubmit = async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const files = Array.from(document.getElementById("farmPhotos").files);
    const existingPhotos = document.getElementById("replacePhotos").checked
      ? []
      : (profile?.photos || []);

    if (files.length > 5 || existingPhotos.length + files.length > 5) {
      showMessage("You can keep a maximum of five farm photos.", true);
      return;
    }
    if (files.some((file) => !file.type.startsWith("image/"))) {
      showMessage("Please select image files only.", true);
      return;
    }

    if (button) button.disabled = true;
    showMessage("");
    try {
      const photos = [...existingPhotos];
      for (const file of files) {
        photos.push(await uploadImage(
          user.uid,
          "farmer-profile",
          await compressImage(file)
        ));
      }

      const updatedProfile = {
        name: account.name,
        farmerId: account.farmerId,
        about: document.getElementById("farmerAbout").value.trim(),
        methods: document.getElementById("farmingMethods").value.trim(),
        inputs: document.getElementById("farmingInputs").value.trim(),
        contact: document.getElementById("contactNumber").value.trim(),
        photos
      };
      if (!/^[0-9]{10}$/.test(updatedProfile.contact)) {
        throw new Error("Please enter a valid 10-digit mobile number.");
      }

      await saveFarmerProfile(user.uid, updatedProfile);
      document.getElementById("farmPhotos").value = "";
      document.getElementById("replacePhotos").checked = false;
      showMessage("Profile saved successfully.");
    } catch (error) {
      console.error("Farmer profile error:", error);
      showMessage(error.message || "Unable to save the profile.", true);
    } finally {
      if (button) button.disabled = false;
    }
  };
}

if (!firebaseConfigured || !auth) {
  showMessage("Firebase is not configured. Add the project settings to .env.local.", true);
} else {
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      window.location.replace("farmer-login.html");
      return;
    }
    loadProfile(user).catch((error) => {
      console.error("Could not load farmer profile:", error);
      showMessage("Could not load the profile. Check your Firebase connection and rules.", true);
    });
  });
}
