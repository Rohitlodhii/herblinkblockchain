import { Context, Contract } from "fabric-contract-api";
import { getAttribute, requireRole } from "../config/identity";
import { LabModelInput } from "../models/lab";


export class LabContract extends Contract {

    constructor() {
        super("LabContract");
    }

    // 🟩 Create lab test report
    public async CreateLabTest(
        ctx: Context,
        labJSON: string
    ): Promise<string> {

        // Only lab users can write lab records
        requireRole(ctx, ["lab"]);

        const input : LabModelInput = JSON.parse(labJSON);

        const record = {
            batchID: input.batchId,
            sampleWeight: input.sampleWeight,
            species: input.species,
            processorId: input.processorId,
            receivedTime: input.receivedDate,

            testPerformed: input.testDone,
            desc: input.desc,
            certificates: input.certificates,

            labId: input.labId,
            labAgentId: input.labAgentID,

            // Added automatically from blockchain identity
            labFabricId: ctx.clientIdentity.getID(),
            labExternalId: getAttribute(ctx, "externalId"),

            timestamp: new Date().toISOString(),
            txID: ctx.stub.getTxID()
        };

        const key = ctx.stub.createCompositeKey("LabTest", [record.batchID]);
        await ctx.stub.putState(key, Buffer.from(JSON.stringify(record)));

        return record.txID;
    }

    // 🟦 Retrieve lab test by batchID
    public async GetLabTest(
        ctx: Context,
        batchID: string
    ): Promise<string> {

        const key = ctx.stub.createCompositeKey("LabTest", [batchID]);
        const data = await ctx.stub.getState(key);

        if (!data || data.length === 0) {
            throw new Error(`LabTest not found for batchID: ${batchID}`);
        }

        return data.toString();
    }
}
