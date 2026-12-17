const BILL_STORAGE_KEY = "latestBill";
let allProducts = [];

// Format currency
const fmt = (n) => "₹" + Number(n).toLocaleString("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Elements
const itemsBody = document.getElementById("items-body");
const loadStatus = document.getElementById("load-status");
const grandTotalEl = document.getElementById("grand-total");
const billLines = document.getElementById("bill-lines");
const billTotalEl = document.getElementById("bill-total");
const btnClear = document.getElementById("btn-clear");
const btnViewBill = document.getElementById("btn-view-bill");
const btnPrint = document.getElementById("btn-print");

// 1. Fetch Products from Database
async function init() {
  try {
    const res = await fetch("/api/products");
    if (!res.ok) throw new Error("Failed to fetch");
    allProducts = await res.json();
    
    // Add qty property to each product
    allProducts = allProducts.map(p => ({ ...p, qty: 0 }));
    
    renderTable(allProducts);
    loadStatus.style.display = "none";
  } catch (err) {
    console.error(err);
    loadStatus.textContent = "Error loading products. Check console.";
  }
}

// 2. Render the Items Table
function renderTable(products) {
  itemsBody.innerHTML = "";
  products.forEach((p) => {
    const tr = document.createElement("tr");
    const lineTotal = p.qty * p.price;
    
    tr.innerHTML = `
      <td>
        <span class="item-name">${p.name}</span>
        <span class="item-unit">${p.unit}</span>
      </td>
      <td class="price-cell">${fmt(p.price)}</td>
      <td>
        <input type="number" class="qty-input" min="0" value="${p.qty}" 
          onchange="updateQty(${p.id}, this.value)">
      </td>
      <td class="line-total">${fmt(lineTotal)}</td>
    `;
    itemsBody.appendChild(tr);
  });
}

// 3. Search / Filter Function
window.filterItems = function() {
    const term = document.getElementById('itemSearch').value.toLowerCase();
    const rows = itemsBody.getElementsByTagName('tr');
    
    for (let i = 0; i < rows.length; i++) {
        const name = rows[i].getElementsByClassName('item-name')[0].textContent.toLowerCase();
        rows[i].style.display = name.includes(term) ? "" : "none";
    }
};

// 4. Update Quantity & Recalculate
window.updateQty = function(id, val) {
  const product = allProducts.find(p => p.id === id);
  product.qty = Math.max(0, parseInt(val) || 0);
  
  renderTable(allProducts);
  filterItems(); // Keep filter applied if searching
  updateBill();
};

// 5. Update Bill Preview
function updateBill() {
  const selected = allProducts.filter(p => p.qty > 0);
  const total = selected.reduce((sum, p) => sum + (p.qty * p.price), 0);
  
  billLines.innerHTML = "";
  selected.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.name}</td>
      <td>${p.qty}</td>
      <td>${fmt(p.price)}</td>
      <td>${fmt(p.qty * p.price)}</td>
    `;
    billLines.appendChild(tr);
  });

  const formattedTotal = fmt(total);
  grandTotalEl.textContent = formattedTotal;
  billTotalEl.textContent = formattedTotal;
  
  // Enable buttons if items added
  btnViewBill.disabled = btnPrint.disabled = selected.length === 0;

  // Save to Session Storage for the Bill Page
  const billData = {
    date: new Date().toISOString(),
    items: selected.map(p => ({
      name: p.name,
      qty: p.qty,
      price: p.price,
      amount: p.qty * p.price
    })),
    total: total
  };
  sessionStorage.setItem(BILL_STORAGE_KEY, JSON.stringify(billData));
}

// 6. Clear Button
btnClear.addEventListener("click", () => {
  allProducts.forEach(p => p.qty = 0);
  renderTable(allProducts);
  updateBill();
});

// 7. Navigation
btnViewBill.addEventListener("click", () => window.location.href = "/bill.html");
btnPrint.addEventListener("click", () => window.print());

init();
