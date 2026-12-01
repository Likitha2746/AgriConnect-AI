import { onAuthStateChanged } from "../member2-backend/auth-service.js";
import { auth, firebaseConfigured } from "../member2-backend/firebase.js";
import {
  getUserProfile,
  setBidStatus,
  subscribeUserBids
} from "../member2-backend/firestore-service.js";

const tableBody = document.getElementById("transactionList");
const message = document.getElementById("transactionMessage");
let currentRole = null;
let bids = [];
let unsubscribeBids = null;

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("form-error", isError);
  message.classList.toggle("form-success", !isError);
}

function addCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = String(value ?? "—");
  row.append(cell);
  return cell;
}

function updateCounts() {
  document.getElementById("totalTransactions").textContent = String(bids.length);
  document.getElementById("transactionPending").textContent =
    String(bids.filter((bid) => bid.status === "Pending").length);
  document.getElementById("transactionAccepted").textContent =
    String(bids.filter((bid) => bid.status === "Accepted").length);
  document.getElementById("transactionCompleted").textContent =
    String(bids.filter((bid) => bid.status === "Completed").length);
}

function renderTransactions() {
  tableBody.replaceChildren();
  if (bids.length === 0) {
    const row = document.createElement("tr");
    const empty = addCell(row, "No transactions found for this account.");
    empty.colSpan = 7;
    row.className = "empty";
    tableBody.append(row);
    updateCounts();
    return;
  }

  for (const bid of bids) {
    const row = document.createElement("tr");
    addCell(row, bid.cropName);
    addCell(row, bid.buyerName);
    addCell(row, bid.farmerName);
    addCell(row, `${bid.quantity} ${bid.unit || "kg"}`);
    addCell(row, `₹${Number(bid.amount).toFixed(2)}`);
    addCell(row, bid.status);
    const actions = document.createElement("td");

    if (currentRole === "farmer" && bid.status === "Pending") {
      actions.append(
        createActionButton(bid, "Accepted", "Accept"),
        createActionButton(bid, "Rejected", "Reject")
      );
    } else if (currentRole === "farmer" && bid.status === "Accepted") {
      actions.append(createActionButton(bid, "Completed", "Mark completed"));
    } else {
      actions.textContent = "—";
    }

    row.append(actions);
    tableBody.append(row);
  }
  updateCounts();
}

function createActionButton(bid, status, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "secondary-btn";
  button.textContent = label;
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      await setBidStatus(bid.id, status);
      showMessage(`Bid marked ${status.toLowerCase()}.`);
    } catch (error) {
      console.error("Transaction update error:", error);
      showMessage(error.message || "Could not update this bid.", true);
      button.disabled = false;
    }
  });
  return button;
}

if (!firebaseConfigured || !auth) {
  showMessage("Firebase is not configured. Add the project settings to .env.local.", true);
} else {
  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      unsubscribeBids?.();
      window.location.replace("../member1-fronted/index.html");
      return;
    }
    try {
      const profile = await getUserProfile(user.uid);
      if (!profile || !["farmer", "buyer"].includes(profile.role)) {
        window.location.replace("../member1-fronted/index.html");
        return;
      }
      currentRole = profile.role;
      document.querySelector("h1").textContent =
        `📦 ${profile.role === "farmer" ? "Farmer" : "Buyer"} Transactions`;
      unsubscribeBids?.();
      unsubscribeBids = subscribeUserBids(user.uid, currentRole, (records) => {
        bids = records;
        renderTransactions();
      }, (error) => {
        console.error("Transaction loading error:", error);
        showMessage("Could not load transactions. Check Firestore access.", true);
      });
    } catch (error) {
      console.error("Transaction setup error:", error);
      showMessage("Could not load your account. Check Firebase configuration.", true);
    }
  });
}
