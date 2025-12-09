import FabricCAServices from "fabric-ca-client";
import { Wallets } from "fabric-network";
import * as fs from "fs";
import * as path from "path";

export async function registerAndEnrollUser(userId: string, role: string) {
    const ccpPath = path.resolve(__dirname, "../../connection-org1.json");
    const ccp = JSON.parse(fs.readFileSync(ccpPath, "utf8"));

    const caInfo = ccp.certificateAuthorities["ca.org1.example.com"];
    const ca = new FabricCAServices(caInfo.url);

    const wallet = await Wallets.newFileSystemWallet(path.join(__dirname, "../../wallet"));

    const userExists = await wallet.get(userId);
    if (userExists) return;

    const adminIdentity = await wallet.get("admin");
    if (!adminIdentity) throw new Error("Admin not enrolled!");

    const provider = wallet.getProviderRegistry().getProvider(adminIdentity.type);
    const adminUser = await provider.getUserContext(adminIdentity, "admin");

    await ca.register(
        {
            affiliation: "org1.department1",
            enrollmentID: userId,
            role: "client",
            attrs: [
                { name: "role", value: role, ecert: true },
                { name: "externalId", value: userId, ecert: true }
            ]
        },
        adminUser
    );

    const enrollment = await ca.enroll({
        enrollmentID: userId,
        enrollmentSecret: userId
    });

    const x509Identity = {
        credentials: {
            certificate: enrollment.certificate,
            privateKey: enrollment.key.toBytes()
        },
        mspId: "Org1MSP",
        type: "X.509"
    };

    await wallet.put(userId, x509Identity);
    console.log(`User ${userId} enrolled with role ${role}`);
}
