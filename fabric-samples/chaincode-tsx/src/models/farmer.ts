


export interface FarmerModel {
    farmerExternalId : string ;
    farmerFabricId : string;
    species : string;
    lat : string ;
    long : string;
    harvestDate : string;
    creationDate : string;
    quantity : string;
}


export interface FarmerInputData {
    eventId : string;
    farmerExternalId : string;
    species : string;
    lat : string;
    long : string;
    harvestDate : string;
    quantity : string;
}