export default interface PageRequest {
    query:{
        domain: string;
        uri: string;
        blog?: number;
        bot?: number;
        section?: string;
        stk?: string;
        getTools?: number;
        getKits?: number;
        isHfr?: number;
        Apikey: string;
    // Add other properties as needed
    }  
}