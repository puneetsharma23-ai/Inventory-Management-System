const fmt = (n) => "₹" + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const BILL_STORAGE_KEY = "latestBill";
const billDate = document.getElementById("bill-date");
const billLines = document.getElementById("bill-lines");
const billTotal = document.getElementById("bill-total");
const btnPrint = document.getElementById("btn-print");
const btnBack = document.getElementById("btn-back");

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

function loadBill() {
  const raw = sessionStorage.getItem(BILL_STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

// DELETE FUNCTION
window.deleteItem = function(index) {
    const bill = loadBill();
    if (!bill) return;
    
    bill.items.splice(index, 1); // Remove item
    bill.total = bill.items.reduce((sum, item) => sum + item.amount, 0); // Recalculate
    
    sessionStorage.setItem(BILL_STORAGE_KEY, JSON.stringify(bill));
    renderBill(); // Refresh UI
};

function renderBill() {
  const bill = loadBill();
  if (!bill || !bill.items.length) {
    billLines.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:20px;">Bill is empty.</td></tr>';
    billTotal.textContent = fmt(0);
    if(btnPrint) btnPrint.disabled = true;
    return;
  }

  billDate.textContent = new Date(bill.date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  billLines.innerHTML = "";
  
  bill.items.forEach((item, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
        <td>${escapeHtml(item.name)}</td>
        <td>${item.qty}</td>
        <td>${fmt(item.price)}</td>
        <td>${fmt(item.amount)}</td>
        <td class="no-print">
            <button onclick="deleteItem(${index})" style="background:none; border:none; color:#f07178; cursor:pointer; font-size:1.2rem;">✕</button>
        </td>`;
    billLines.appendChild(tr);
  });
  
  billTotal.textContent = fmt(bill.total || 0);
  if(btnPrint) btnPrint.disabled = false;
}

if(btnPrint) btnPrint.addEventListener("click", () => window.print());
if(btnBack) btnBack.addEventListener("click", () => window.location.href = "/");

renderBill();
