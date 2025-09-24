const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const fileUpload = require("express-fileupload");
const ethers = require("ethers");
const ABI = require("./abi");
const axios = require("axios");

const app = express();

// config
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config({ path: "backend/config/config.env" });
}

app.use(express.json());
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(fileUpload());

const user = require("./routes/userRoute");
const product = require("./routes/productRoute");
const order = require("./routes/orderRoute");
const payment = require("./routes/paymentRoute");

app.get("/abdurrahman-ramadhan/apitest", async (req, res) => {
  const rpc = new ethers.JsonRpcProvider("https://eth.llamarpc.com");
  const nftAddress = "0xbc4ca0eda7647a8ab7c2061c2e118a18a936f13d";
  const contract = new ethers.Contract(nftAddress, ABI, rpc);
  const total_supply = Number(await contract.totalSupply());
  const nfts = [];
  const base_uri = String(await contract.baseURI());
  const fetchNFTs = 10;

  for (let nft = 0; nft < fetchNFTs; nft++) {
    const uri = `${base_uri.replace("ipfs://", "https://ipfs.io/ipfs/")}${nft}`;
    console.log("uri", uri);
    const nft_data = await axios
      .get(uri, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "PostmanRuntime/7.43.3",
        },
      })
      .then((result) => {
        console.log("data", result);
        const nftImage = result.data.image.replace(
          "ipfs://",
          "https://ipfs.io/ipfs/"
        );
        return {
          ...result.data,
          image_uri: nftImage,
        };
      })
      .catch((err) => {
        console.log(err);
        return null;
      });

    nfts.push({
      id: nft,
      uri,
      nft_data,
    });
  }
  return res.json({
    name: await contract.name(),
    symbol: await contract.symbol(),
    total_supply,
    base_uri,
    nfts,
  });
});
app.use("/api/v1", user);
app.use("/api/v1", product);
app.use("/api/v1", order);
app.use("/api/v1", payment);

// deployment
__dirname = path.resolve();
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "/frontend/build")));

  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "frontend", "build", "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.send("Server is Running! 🚀");
  });
}

// error middleware
// app.use(errorMiddleware);

module.exports = app;

const errorPayment = require("./controllers/paymentController");
