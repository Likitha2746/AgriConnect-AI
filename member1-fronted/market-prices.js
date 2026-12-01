import { subscribeMarketPrices } from "../member2-backend/firestore-service.js";

function priceText(value) {
  const price = Number(value);
  return Number.isFinite(price) ? `₹${price.toFixed(2)}` : "—";
}

export function mountMarketPrices(container, searchInput) {
  let records = [];
  let search = "";

  function render() {
    const term = search.trim().toLowerCase();
    const matching = records.filter((record) =>
      [record.commodity, record.state, record.district]
        .some((value) => String(value || "").toLowerCase().includes(term))
    );

    container.replaceChildren();

    if (matching.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = records.length
        ? "No market prices match your search."
        : "No market price records are available yet.";
      container.append(empty);
      return;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "market-table-wrapper";
    const table = document.createElement("table");
    table.className = "market-table";
    const headings = [
      "Crop",
      "District",
      "Min (₹/kg)",
      "Max (₹/kg)",
      "Modal (₹/kg)",
      "Reported date"
    ];
    const head = document.createElement("thead");
    const headerRow = document.createElement("tr");

    for (const heading of headings) {
      const cell = document.createElement("th");
      cell.scope = "col";
      cell.textContent = heading;
      headerRow.append(cell);
    }
    head.append(headerRow);
    table.append(head);

    const body = document.createElement("tbody");
    for (const record of matching) {
      const row = document.createElement("tr");
      const values = [
        record.commodity,
        record.district,
        priceText(record.minPricePerKg),
        priceText(record.maxPricePerKg),
        priceText(record.modalPricePerKg),
        record.priceDate
      ];

      for (const value of values) {
        const cell = document.createElement("td");
        cell.textContent = String(value || "—");
        row.append(cell);
      }

      body.append(row);
    }

    table.append(body);
    wrapper.append(table);
    container.append(wrapper);

    const note = document.createElement("p");
    note.className = "price-note";
    note.textContent =
      "Historical wholesale reference prices from the reported market dataset; not live quotes.";
    container.append(note);
  }

  const unsubscribe = subscribeMarketPrices(
    (updatedRecords) => {
      records = updatedRecords;
      render();
    },
    (error) => {
      console.error("Could not load market prices:", error);
      container.textContent =
        "Market prices could not be loaded. Check Firebase configuration and Firestore access.";
    }
  );

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      search = searchInput.value;
      render();
    });
  }

  return unsubscribe;
}
