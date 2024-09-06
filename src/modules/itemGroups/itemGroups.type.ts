export interface IQuerystring {
    topLevel?: string,
    secondLevel?: string,
    vehicle?: {
        year: string,
        make: string,
        model: string
    },
    wos?: string,
    userId?: string;
    force_index?: string;
}
export interface Categoires {
    text: string,
    link: string,
    image: string;
}
export interface TopLevelCategoires {
    text: string,
    link: string,
    categories: Categoires[];
}
export enum AllowedCategoryKeys {
    categories = "categories",
    navigationCategories = "navigationCategories",
    categoryParts = "categoryParts",
    header = "header",
}
