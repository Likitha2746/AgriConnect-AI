import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from "firebase/firestore";
import {
  getDownloadURL,
  ref,
  uploadBytes
} from "firebase/storage";
import { db, requireFirebase, requireStorage } from "./firebase.js";

function getDatabase() {
  requireFirebase();
  return db;
}

function getStorage() {
  return requireStorage();
}

function sortNewestFirst(records) {
  return records.sort((left, right) => {
    const leftTime = left.createdAt?.toMillis?.() || 0;
    const rightTime = right.createdAt?.toMillis?.() || 0;
    return rightTime - leftTime;
  });
}

export async function getUserProfile(uid) {
  const snapshot = await getDoc(doc(getDatabase(), "users", uid));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function saveUserProfile(uid, profile) {
  await setDoc(doc(getDatabase(), "users", uid), profile, { merge: true });
}

export async function getFarmerProfile(uid) {
  const snapshot = await getDoc(doc(getDatabase(), "farmer_profiles", uid));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function saveFarmerProfile(uid, profile) {
  await setDoc(
    doc(getDatabase(), "farmer_profiles", uid),
    { ...profile, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export function subscribeCrops(onUpdate, onError) {
  return onSnapshot(
    collection(getDatabase(), "crops"),
    (snapshot) => {
      onUpdate(sortNewestFirst(
        snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
      ));
    },
    onError
  );
}

export function subscribeUserBids(uid, role, onUpdate, onError) {
  const field = role === "farmer" ? "farmerUid" : "buyerUid";
  const bidsQuery = query(
    collection(getDatabase(), "bids"),
    where(field, "==", uid)
  );

  return onSnapshot(
    bidsQuery,
    (snapshot) => {
      onUpdate(sortNewestFirst(
        snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
      ));
    },
    onError
  );
}

export function subscribeMarketPrices(onUpdate, onError) {
  return onSnapshot(
    collection(getDatabase(), "market_prices"),
    (snapshot) => {
      const records = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data()
      }));
      records.sort((left, right) => {
        const commodity = String(left.commodity || "").localeCompare(
          String(right.commodity || "")
        );
        return commodity || String(left.district || "").localeCompare(
          String(right.district || "")
        );
      });
      onUpdate(records);
    },
    onError
  );
}

export async function getMarketPrices() {
  const snapshot = await getDocs(collection(getDatabase(), "market_prices"));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

export async function createCrop(crop) {
  const reference = await addDoc(collection(getDatabase(), "crops"), {
    ...crop,
    active: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return reference.id;
}

export async function updateCrop(cropId, changes) {
  await updateDoc(doc(getDatabase(), "crops", cropId), {
    ...changes,
    updatedAt: serverTimestamp()
  });
}

export async function deleteCrop(cropId) {
  await deleteDoc(doc(getDatabase(), "crops", cropId));
}

export async function uploadImage(uid, category, imageBlob) {
  const reference = ref(
    getStorage(),
    `${category}/${uid}/${crypto.randomUUID()}.jpg`
  );
  await uploadBytes(reference, imageBlob, { contentType: "image/jpeg" });
  return getDownloadURL(reference);
}

export async function createBid(bid) {
  const database = getDatabase();
  const cropReference = doc(database, "crops", bid.cropId);
  const bidReference = doc(collection(database, "bids"));

  await runTransaction(database, async (transaction) => {
    const cropSnapshot = await transaction.get(cropReference);

    if (!cropSnapshot.exists()) {
      throw new Error("This crop listing is no longer available.");
    }

    const crop = cropSnapshot.data();
    const requestedQuantity = Number(bid.quantity);

    if (!crop.active || requestedQuantity <= 0 ||
        requestedQuantity > Number(crop.quantity)) {
      throw new Error("The requested quantity exceeds the available crop.");
    }

    transaction.set(bidReference, {
      ...bid,
      cropName: crop.name,
      farmerUid: crop.farmerUid,
      farmerName: crop.farmerName,
      status: "Pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  });

  return bidReference.id;
}

export async function setBidStatus(bidId, status) {
  const database = getDatabase();
  const reference = doc(database, "bids", bidId);

  await runTransaction(database, async (transaction) => {
    const snapshot = await transaction.get(reference);

    if (!snapshot.exists()) {
      throw new Error("This bid no longer exists.");
    }

    const currentStatus = snapshot.data().status;
    const allowed =
      (currentStatus === "Pending" &&
        (status === "Accepted" || status === "Rejected")) ||
      (currentStatus === "Accepted" && status === "Completed");

    if (!allowed) {
      throw new Error("This bid has already been processed.");
    }

    transaction.update(reference, {
      status,
      updatedAt: serverTimestamp()
    });
  });
}
