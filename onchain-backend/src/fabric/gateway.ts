import { Gateway, Wallets } from "fabric-network";
import * as path from "path";
import * as fs from "fs";

const ccpPath = path.resolve(__dirname, "../../connection-org1.json");
const ccp = JSON.parse(fs.readFileSync(ccpPath, "utf8"));

export async function getContract(userId: string, contractName: string) {
    const wallet = await Wallets.newFileSystemWallet(path.join(__dirname, "../../wallet"));

    const exists = await wallet.get(userId);
    if (!exists) {
        throw new Error(`Identity for ${userId} does not exist in wallet`);
    }

    const gateway = new Gateway();
    await gateway.connect(ccp, {
        wallet,
        identity: userId,
        discovery: { enabled: true, asLocalhost: true }
    });

    const network = await gateway.getNetwork("mychannel");
    const contract = network.getContract("herbalcc", contractName);

    return { contract, gateway };
}
