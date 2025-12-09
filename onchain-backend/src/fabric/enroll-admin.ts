import FabricCAServices from 'fabric-ca-client'
import { Wallets } from "fabric-network";
import * as path from "path";
import * as fs from "fs";

export async function enrollAdmin() {
    const ccpPath = path.resolve(__dirname, "../../connection-org1.json");
    const ccp = JSON.parse(fs.readFileSync(ccpPath, "utf8"));

    const caInfo = ccp.certificateAuthorities["ca.org1.example.com"];
    const ca = new FabricCAServices(caInfo.url);

    const wallet = await Wallets.newFileSystemWallet(path.join(__dirname, "../../wallet"));

    const adminExists = await wallet.get("admin");
    if (adminExists) return;

    const enrollment = await ca.enroll({
        enrollmentID: "admin",
        enrollmentSecret: "adminpw"
    });

    const x509Identity = {
        credentials: {
            certificate: enrollment.certificate,
            privateKey: enrollment.key.toBytes(),
        },
        mspId: "Org1MSP",
        type: "X.509"
    };

    await wallet.put("admin", x509Identity);
    console.log("Admin enrolled successfully");
}
