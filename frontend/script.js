const API_URL = "https://agri-blockchain-project-1.onrender.com";

document.getElementById("addProductForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  const product = {
    productName: document.getElementById("productName").value,
    farmerName: document.getElementById("farmerName").value,
    location: document.getElementById("location").value,
    quantity: document.getElementById("quantity").value
  };

  const res = await fetch(`${API_URL}/add-product`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(product)
  });

  const data = await res.json();
  alert(`Product Added! Product ID: ${data.productId}`);
  this.reset();
  loadBlockchain();
});

document.getElementById("updateStatusForm").addEventListener("submit", async function (e) {
  e.preventDefault();

  const update = {
    productId: document.getElementById("updateProductId").value,
    currentOwner: document.getElementById("currentOwner").value,
    status: document.getElementById("status").value,
    currentLocation: document.getElementById("currentLocation").value
  };

  const res = await fetch(`${API_URL}/update-status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(update)
  });

  const data = await res.json();

  if (data.error) {
    alert(data.error);
    return;
  }

  alert("Supply status updated successfully!");
  this.reset();
  loadBlockchain();
});

async function trackProduct() {
  const productId = document.getElementById("trackProductId").value.trim();
  const result = document.getElementById("trackResult");

  if (!productId) {
    result.innerHTML = "<p>Please enter product ID.</p>";
    return;
  }

  const res = await fetch(`${API_URL}/track/${productId}`);
  const data = await res.json();

  if (data.error) {
    result.innerHTML = `<p>${data.error}</p>`;
    return;
  }

  let html = `
    <h3>${data.product.productName} - ${data.product.productId}</h3>
    <p><b>Farmer:</b> ${data.product.farmerName}</p>
    <p><b>Quantity:</b> ${data.product.quantity}</p>
    <p><b>Farm Location:</b> ${data.product.location}</p>
    <h3 style="margin-top:18px;">Journey History</h3>
  `;

  data.history.forEach((item, index) => {
    html += `
      <div class="timeline-item">
        <b>Step ${index + 1}: ${item.status}</b>
        <p>Owner: ${item.currentOwner}</p>
        <p>Location: ${item.currentLocation}</p>
        <p>Date: ${new Date(item.timestamp).toLocaleString()}</p>
        <small>Block Hash: ${item.hash}</small>
      </div>
    `;
  });

  result.innerHTML = html;
}

async function loadBlockchain() {
  const res = await fetch(`${API_URL}/blockchain`);
  const blocks = await res.json();
  const container = document.getElementById("blockchainRecords");

  container.innerHTML = "";

  blocks.forEach((block) => {
    container.innerHTML += `
      <div class="block-card">
        <small>Block #${block.index}</small>
        <h3>${block.data.status || "Genesis Block"}</h3>
        <p><b>Product:</b> ${block.data.productId || "System"}</p>
        <p><b>Previous Hash:</b> ${block.previousHash}</p>
        <p><b>Current Hash:</b> ${block.hash}</p>
      </div>
    `;
  });
}

loadBlockchain();
