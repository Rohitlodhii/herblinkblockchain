


export interface LabModel {
    labId : string;
    processorId : string;
    species :string ;
    sampleWeight:string;
    batchId : string;
    receivedDate :string;
    testDone : string[];
    overallRating : number;
    desc : string;

    certificates :string[];
    labAgentID : string;
}
export interface LabModelInput {
    labId : string;
    processorId : string;
    species :string ;
    sampleWeight:string;
    batchId : string;
    receivedDate :string;
    testDone : string[];
    overallRating : number;
    desc : string;

    certificates :string[];
    labAgentID : string;
}

export interface LabRecord {
    batchID: string;
    sampleWeight: number;
    species: string;
    processorId: string;
    receivedTime: string;

    testPerformed: string[];
    desc: string;
    certificates: string[];

    labId: string;
    labAgentId: string;

    // auto-added by chaincode (trusted)
    labFabricId: string;
    labExternalId: string;
    timestamp: string;
    txID: string;
}
