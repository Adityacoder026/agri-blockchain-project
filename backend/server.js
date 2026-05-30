const express = require("express");
const cors = require("cors");
const Blockchain = require("./blockchain");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const agriChain = new Blockchain();
const products = [];

function generateProductId() {
  return "P" + Math.floor(100 + Math.random() * 900);
}

app.get("/", (req, res) => {
  res.send("AgriChain backend is running.");
});

app.post("/add-product", (req, res) => {
  const { productName, farmerName, location, quantity } = req.body;

  if (!productName || !farmerName || !location || !quantity) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const productId = generateProductId();

  const product = {
    productId,
    productName,
    farmerName,
    location,
    quantity,
    createdAt: new Date().toISOString()
  };

  products.push(product);

  agriChain.addBlock({
    productId,
    status: "Product Added by Farmer",
    currentOwner: farmerName,
    currentLocation: location,
    timestamp: new Date().toISOString()
  });

  res.json({
    message: "Product added successfully.",
    productId,
    product
  });
});

app.post("/update-status", (req, res) => {
  const { productId, currentOwner, status, currentLocation } = req.body;

  const product = products.find(p => p.productId === productId);

  if (!product) {
    return res.status(404).json({ error: "Product not found. Please enter correct Product ID." });
  }

  const block = agriChain.addBlock({
    productId,
    status,
    currentOwner,
    currentLocation,
    timestamp: new Date().toISOString()
  });

  res.json({
    message: "Status updated successfully.",
    block
  });
});

app.get("/track/:productId", (req, res) => {
  const { productId } = req.params;
  const product = products.find(p => p.productId === productId);

  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }

  const blocks = agriChain.getBlocksByProductId(productId);

  const history = blocks.map(block => ({
    status: block.data.status,
    currentOwner: block.data.currentOwner,
    currentLocation: block.data.currentLocation,
    timestamp: block.data.timestamp,
    hash: block.hash,
    previousHash: block.previousHash
  }));

  res.json({
    product,
    history
  });
});

app.get("/blockchain", (req, res) => {
  res.json(agriChain.getAllBlocks());
});

app.get("/validate-chain", (req, res) => {
  res.json({
    valid: agriChain.isChainValid()
  });
});

app.listen(PORT, () => {
  console.log(`AgriChain backend running on http://localhost:${PORT}`);
});
