import express from "express";
import { enrollAdmin } from "./fabric/enroll-admin";
import { registerAndEnrollUser } from "./fabric/enroll-user";
import { getContract } from "./fabric/gateway";

const app = express();
app.use(express.json());

app.post("/init", async (req, res) => {
    await enrollAdmin();
    await registerAndEnrollUser("farmer1", "farmer");
    res.send("Admin + farmer created");
});

app.post("/farmer/create", async (req, res) => {
    const { contract, gateway } = await getContract("farmer1", "FarmerContract");
    const result = await contract.submitTransaction("CreateCollectionEvent", JSON.stringify(req.body));
    gateway.disconnect();
    res.json({ txID: result.toString() });
});

app.listen(3000, () => console.log("On-chain backend running on port 3000"));
