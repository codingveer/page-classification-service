export interface IQuerystring {
    topLevel?: string,
    secondLevel?:string
}
export interface Categoires {
    text: string,
    url: string,
    image:string;
}
export interface TopLevelCategoires {
    text: string,
    url: string,
    categories: Categoires[];
}
