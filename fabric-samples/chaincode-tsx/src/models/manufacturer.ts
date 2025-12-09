// types.ts
export interface ProductComponentInput {
    componentId: string;       // local id for component (unique within product)
    sourceType: "ProcessingBatch" ;
    sourceId: string;          // e.g., ProcessingBatch.batchID or farmer eventID or farmer txID as per your design
    species: string;
    quantityKg: number;
    labTestTxIDs?: string[];   // array of lab txIDs that validate this component
    certificates?: string[];   // ipfs/s3 links
  }
  
  export interface ProductInput {
    productId: string;
    manufacturerId: string;    // external manufacturer id
    productType: string;       // e.g., "AshwagandhaCapsuleMix"
    components: ProductComponentInput[];
    packaging: {
      lotId: string;
      unitsProduced?: number;
      unitWeightGrams?: number;
    };
    metadata?: { [key: string]: any };
  }
  
  export interface ProductRecord {
    productId: string;
    manufacturerId: string;
    productType: string;
    components: ProductComponentInput[];
    packaging: {
      lotId: string;
      unitsProduced?: number;
      unitWeightGrams?: number;
    };
    metadata?: { [key: string]: any };
  
    // automatically added
    manufacturerFabricId: string;
    manufacturerExternalId: string;
    finalized: boolean;        // true once finalized
    timestamp: string;
    txID: string;
  }
  