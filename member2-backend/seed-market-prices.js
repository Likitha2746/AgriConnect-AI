
import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import { parse } from "csv-parse/sync";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const expectedProjectId = "agriconnect-ai-d3023";

if (process.env.AGRI_FIREBASE_PROJECT_ID !== expectedProjectId) {
  throw new Error(
    `Set AGRI_FIREBASE_PROJECT_ID=${expectedProjectId} after verifying the target project.`
  );
}

if (process.env.AGRI_CONFIRM_MARKET_PRICE_IMPORT !== "yes") {
  throw new Error(
    "Set AGRI_CONFIRM_MARKET_PRICE_IMPORT=yes only after confirming write authorization."
  );
}

console.log(`Starting market price import for ${expectedProjectId}...`);

initializeApp({
  credential: applicationDefault(),
  projectId: expectedProjectId
});

const db = getFirestore();

const csvPath = fileURLToPath(new URL(
  "./data-20261201T024107Z-1-001/data/agriconnect_karnataka_vegetable_mandi_prices.csv",
  import.meta.url
));

if (!fs.existsSync(csvPath)) {
  throw new Error("CSV file not found inside the data folder!");
}

const csvText = fs.readFileSync(csvPath, "utf8");

const records = parse(csvText, {
  columns: true,
  skip_empty_lines: true,
  trim: true
});

async function importPrices() {
  console.log("CSV records found:", records.length);

  if (records.length === 0) {
    throw new Error("The CSV file contains no records.");
  }

  let imported = 0;

  for (let i = 0; i < records.length; i += 400) {
    const batch = db.batch();

    for (const row of records.slice(i, i + 400)) {
      const docId = [
        row.commodity,
        row.district,
        row.price_date
      ].join("_").toLowerCase().replaceAll(" ", "_");

      const ref = db.collection("market_prices").doc(docId);

      batch.set(ref, {
        commodity: row.commodity,
        state: row.state,
        district: row.district,
        averagePricePerKg: Number(row.reported_average_price_inr_per_kg),
        minPricePerKg: Number(row.min_price_inr_per_kg),
        maxPricePerKg: Number(row.max_price_inr_per_kg),
        modalPricePerKg: Number(row.modal_price_inr_per_kg),
        priceDate: row.price_date,
        source: "AGMARKNET-derived district market report",
        sourceNote: row.source_note,
        importedAt: FieldValue.serverTimestamp()
      });
    }

    await batch.commit();
    imported += Math.min(400, records.length - i);
  }

  console.log(`Successfully imported ${imported} market price records!`);
}

importPrices().catch((error) => {
  console.error("Import failed:", error);
  process.exitCode = 1;
});
