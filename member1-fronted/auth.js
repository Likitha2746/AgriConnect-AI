import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut
} from "../member2-backend/auth-service.js";
import { auth, requireFirebase } from "../member2-backend/firebase.js";
import {
  getUserProfile,
  saveFarmerProfile,
  saveUserProfile
} from "../member2-backend/firestore-service.js";

function setMessage(element, message, isError = false) {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("form-error", isError);
  element.classList.toggle("form-success", !isError);
}

function getErrorMessage(error) {
  const messages = {
    "auth/email-already-in-use": "That email is already registered. Try signing in.",
    "auth/invalid-credential": "The email or password is incorrect.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/network-request-failed": "Network error. Check your connection and try again.",
    "auth/too-many-requests": "Too many attempts. Wait a little and try again.",
    "auth/weak-password": "Choose a password with at least 6 characters."
  };
  return messages[error.code] || error.message || "The request could not be completed.";
}

async function submitForm(form, handler) {
  const button = form.querySelector('button[type="submit"]');
  const message = document.getElementById("message");

  if (button) button.disabled = true;
  setMessage(message, "");

  try {
    requireFirebase();
    await handler();
  } catch (error) {
    console.error("Authentication error:", error);
    setMessage(message, getErrorMessage(error), true);
  } finally {
    if (button) button.disabled = false;
  }
}

const registerForm = document.getElementById("registerForm");

if (registerForm) {
  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    void submitForm(registerForm, async () => {
      const role = registerForm.dataset.role;
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim();
      const mobile = document.getElementById("mobile").value.trim();
      const password = document.getElementById("password").value;
      const confirmation = document.getElementById("confirmPassword").value;

      if (!/^[0-9]{10}$/.test(mobile)) {
        throw new Error("Enter a valid 10-digit mobile number.");
      }
      if (password.length < 6) {
        throw new Error("Password must contain at least 6 characters.");
      }
      if (password !== confirmation) {
        throw new Error("Passwords do not match.");
      }

      const { user } = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const profile = {
        uid: user.uid,
        email: user.email,
        name,
        mobile,
        role,
        createdAt: new Date().toISOString()
      };
      if (role === "farmer") {
        profile.farmerId = document.getElementById("farmerId").value.trim();
      }

      await saveUserProfile(user.uid, profile);
      if (role === "farmer") {
        await saveFarmerProfile(user.uid, {
          name,
          farmerId: profile.farmerId,
          contact: mobile,
          about: "",
          methods: "",
          inputs: "",
          photos: []
        });
      }

      window.location.assign(role === "farmer" ? "farmer.html" : "buyer.html");
    });
  });
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    void submitForm(loginForm, async () => {
      const expectedRole = loginForm.dataset.role;
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      const profile = await getUserProfile(user.uid);

      if (!profile || profile.role !== expectedRole) {
        await signOut(auth);
        throw new Error("This account is not registered for this dashboard.");
      }

      window.location.assign(
        expectedRole === "farmer" ? "farmer.html" : "buyer.html"
      );
    });
  });
}

const forgotForm = document.getElementById("forgotForm");
const forgotToggle = document.getElementById("forgotToggle");

if (forgotToggle && forgotForm) {
  forgotToggle.addEventListener("click", () => {
    forgotForm.hidden = !forgotForm.hidden;
    if (!forgotForm.hidden) {
      document.getElementById("resetEmail").focus();
    }
  });

  forgotForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = document.getElementById("resetMessage");
    const button = forgotForm.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    setMessage(message, "");

    try {
      requireFirebase();
      await sendPasswordResetEmail(
        auth,
        document.getElementById("resetEmail").value.trim()
      );
      setMessage(message, "If an account exists for that email, a reset link has been sent.");
    } catch (error) {
      console.error("Password reset error:", error);
      setMessage(message, getErrorMessage(error), true);
    } finally {
      if (button) button.disabled = false;
    }
  });
}
