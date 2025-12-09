import { Context, Contract } from "fabric-contract-api";
import { getAttribute, requireRole } from "../config/identity";
import { FarmerInputData } from "../models/farmer";

export class FarmerContract extends Contract {

    constructor() {
        super("FarmerContract");
    }

    // 🟩 Add Farmer Event (write)
    public async CreateCollectionEvent(
        ctx: Context,
        eventJSON: string
    ): Promise<string> {

        // Only farmers can write
        requireRole(ctx, ["farmer"]);

        // Parse input
        const input : FarmerInputData = JSON.parse(eventJSON);

        const record = {
            eventID: input.eventId,
            farmerId: input.farmerExternalId,                    // from external system

            // added automatically:
            farmerFabricId: ctx.clientIdentity.getID(),  // x509 identity
            farmerExternalId: getAttribute(ctx, "externalId"),
            txID: ctx.stub.getTxID(),
            timestamp: new Date().toISOString(),

            // business fields
            species: input.species,
            lat: input.lat,
            long: input.long,
            harvestDate: input.harvestDate,
            quantity: input.quantity
        };

        const key = ctx.stub.createCompositeKey("CollectionEvent", [record.eventID]);

        await ctx.stub.putState(key, Buffer.from(JSON.stringify(record)));

        
        return record.txID;
    }

    // 🟦 Get Event by eventID (read)
    public async GetCollectionEvent(
        ctx: Context,
        eventID: string
    ): Promise<string> {

        const key = ctx.stub.createCompositeKey("CollectionEvent", [eventID]);
        const data = await ctx.stub.getState(key);

        if (!data || data.length === 0) {
            throw new Error(`CollectionEvent not found: ${eventID}`);
        }

        return data.toString();
    }
}
