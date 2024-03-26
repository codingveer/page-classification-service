export interface IQuerystring {
    topLevel?: string,
    secondLevel?:string,
    wos?:string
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
export enum AllowedCategoryKeys {
    categories = "categories",
    navigationCategories = "navigationCategories",
    categoryParts = "categoryParts",
    header = "header",
}
