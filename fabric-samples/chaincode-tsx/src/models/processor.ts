

type farmTxnQuantity =  {
    farmerId : string;
    farmerTxnId : string;
    quantity : string;
}

// export interface ProcessorModel {
//     processorId : string;
//     batchId : string;
//     firstItem : string; // Date to the first item of the batch
//     lastItem : string;

//     species : string;
//     grade :string;
//     quantity: string;
//     farmerIds : farmTxnQuantity[];
//     totalWeight : string;
// }


export interface ProcessorInput {
    batchId : string;
    processorId : string;
    address : string ;
    grade : string;
    species : string;

    farmerTxns : farmTxnQuantity[];
    totalQuantity : string;
    actualWeight : string;
}
export interface ProcessorLedgerRecord {
    batchId : string;
    processorId : string;
    address : string ;
    grade : string;
    species : string;

    farmerTxns : farmTxnQuantity[];
    totalQuantity : string;
    actualWeight : string;

    processorFabricId: string;
    processorExternalId: string;
    timestamp: string;
    txID: string;
}