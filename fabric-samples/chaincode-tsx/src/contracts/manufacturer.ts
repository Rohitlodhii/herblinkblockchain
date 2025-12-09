// manufacturer.ts
import { Context, Contract } from "fabric-contract-api";
import { getAttribute, requireRole } from "../config/identity";
import { ProductComponentInput, ProductInput, ProductRecord } from "../models/manufacturer";


export class ManufacturerContract extends Contract {
  constructor() {
    super("ManufacturerContract");
  }

  /**
   * CreateProduct
   * Creates a new product record with all components (atomic) or you can create empty and add components later.
   * Only callers with hf.Type = "manufacturer" can call.
   */
  public async CreateProduct(ctx: Context, productJSON: string): Promise<string> {
    requireRole(ctx, ["manufacturer"]);

    const input: ProductInput = JSON.parse(productJSON);

    // basic validation
    if (!input.productId) throw new Error("productId required");
    if (!input.manufacturerId) throw new Error("manufacturerId required");
    if (!input.productType) throw new Error("productType required");
    if (!Array.isArray(input.components)) throw new Error("components must be an array");

    const productKey = ctx.stub.createCompositeKey("Product", [input.productId]);
    const existing = await ctx.stub.getState(productKey);
    if (existing && existing.length !== 0) {
      throw new Error(`Product already exists: ${input.productId}`);
    }

    const record: ProductRecord = {
      productId: input.productId,
      manufacturerId: input.manufacturerId,
      productType: input.productType,
      components: input.components,
      packaging: input.packaging,
      metadata: input.metadata || {},

      manufacturerFabricId: ctx.clientIdentity.getID(),
      manufacturerExternalId: getAttribute(ctx, "externalId"),
      finalized: false,
      timestamp: new Date().toISOString(),
      txID: ctx.stub.getTxID()
    };

    await ctx.stub.putState(productKey, Buffer.from(JSON.stringify(record)));
    return record.txID;
  }

  /**
   * AddProductComponent
   * Adds a component to an existing product (only allowed if not finalized)
   */
  public async AddProductComponent(
    ctx: Context,
    productId: string,
    componentJSON: string
  ): Promise<string> {
    requireRole(ctx, ["manufacturer"]);

    const productKey = ctx.stub.createCompositeKey("Product", [productId]);
    const data = await ctx.stub.getState(productKey);
    if (!data || data.length === 0) throw new Error(`Product not found: ${productId}`);

    const record: ProductRecord = JSON.parse(data.toString());
    if (record.finalized) throw new Error("Product already finalized; cannot add components");

    const comp: ProductComponentInput  = JSON.parse(componentJSON);

    // check component id uniqueness within product
    if (record.components.find((c) => c.componentId === comp.componentId)) {
      throw new Error(`Component already exists in product: ${comp.componentId}`);
    }

    record.components.push(comp);

    // update timestamp/txID
    record.timestamp = new Date().toISOString();
    record.txID = ctx.stub.getTxID();

    await ctx.stub.putState(productKey, Buffer.from(JSON.stringify(record)));
    return record.txID;
  }

  /**
   * FinalizeProduct
   * Mark the product as finalized (immutable). Only manufacturer role.
   */
  public async FinalizeProduct(ctx: Context, productId: string): Promise<string> {
    requireRole(ctx, ["manufacturer"]);

    const productKey = ctx.stub.createCompositeKey("Product", [productId]);
    const data = await ctx.stub.getState(productKey);
    if (!data || data.length === 0) throw new Error(`Product not found: ${productId}`);

    const record: ProductRecord = JSON.parse(data.toString());
    if (record.finalized) throw new Error("Product already finalized");

    record.finalized = true;
    record.timestamp = new Date().toISOString();
    record.txID = ctx.stub.getTxID();

    await ctx.stub.putState(productKey, Buffer.from(JSON.stringify(record)));
    return record.txID;
  }

  /**
   * GetProduct
   * Returns the stored product record.
   */
  public async GetProduct(ctx: Context, productId: string): Promise<string> {
    const productKey = ctx.stub.createCompositeKey("Product", [productId]);
    const data = await ctx.stub.getState(productKey);
    if (!data || data.length === 0) throw new Error(`Product not found: ${productId}`);
    return data.toString();
  }

  /**
   * GetProductProvenanceRefs
   * Returns the list of referenced IDs (processor batchIDs, farmerTxIDs, labTxIDs) needed to assemble full provenance.
   * This function intentionally returns references rather than traversing everything (so the on-chain backend can assemble),
   * making it efficient and safe.
   */
  public async GetProductProvenanceRefs(ctx: Context, productId: string): Promise<string> {
    const productKey = ctx.stub.createCompositeKey("Product", [productId]);
    const data = await ctx.stub.getState(productKey);
    if (!data || data.length === 0) throw new Error(`Product not found: ${productId}`);

    const record: ProductRecord = JSON.parse(data.toString());

    // collect source ids and lab tx ids
    const processingBatchIDs: string[] = [];
    const farmerTxIDs: string[] = [];
    const labTxIDs: string[] = [];

    for (const comp of record.components) {
      if (comp.sourceType === "ProcessingBatch") {
        processingBatchIDs.push(comp.sourceId);
      } else if (comp.sourceType === "FarmerEvent") {
        // if source is a direct farmer event we assume sourceId can be eventID or txID per your design
        farmerTxIDs.push(comp.sourceId);
      } else {
        // other source types - include as source ids
        processingBatchIDs.push(comp.sourceId);
      }
      if (Array.isArray(comp.labTestTxIDs)) {
        for (const l of comp.labTestTxIDs) if (l) labTxIDs.push(l);
      }
    }

    const refs = {
      productId: record.productId,
      productTxID: record.txID,
      processingBatchIDs,
      farmerTxIDs,
      labTxIDs
    };

    return JSON.stringify(refs);
  }
}
