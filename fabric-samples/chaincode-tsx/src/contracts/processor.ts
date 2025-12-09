import { Context, Contract } from "fabric-contract-api";
import { getAttribute, requireRole } from "../config/identity";
import { ProcessorInput } from "../models/processor";



export class ProcessorContract extends Contract {
    constructor() {
        super("ProcessorContract")
    }

    public async createProcessingBatch(
        ctx : Context ,
        batchJson : string
    ) : Promise<string> {
        requireRole(ctx,['processor']);
        const input : ProcessorInput= JSON.parse(batchJson);

        const record = {
            batchID: input.batchId,
            processorId: input.processorId,
            address: input.address,
            grade: input.grade,
            species: input.species,

            farmerTxns: input.farmerTxns,
            totalQuantity: input.totalQuantity,
            actualWeight: input.actualWeight,

            // Added by chaincode:
            processorFabricId: ctx.clientIdentity.getID(),
            processorExternalId: getAttribute(ctx, "externalId"),
            timestamp: new Date().toISOString(),
            txID: ctx.stub.getTxID()
        }
        const key = ctx.stub.createCompositeKey("ProcessingBatch", [record.batchID]);

        await ctx.stub.putState(key, Buffer.from(JSON.stringify(record)));

        return record.txID;
    }

    public async GetProcessingBatch(
        ctx: Context,
        batchID: string
    ): Promise<string> {

        const key = ctx.stub.createCompositeKey("ProcessingBatch", [batchID]);
        const data = await ctx.stub.getState(key);

        if (!data || data.length === 0) {
            throw new Error(`Batch not found: ${batchID}`);
        }

        return data.toString();
    }
}