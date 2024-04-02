interface NavigationCategory {

    text: string;
  
    image?: string;
  
    link: string;
  
    categories?: NavigationCategory[];
  
  }
  
  interface Data {
  
    navigationCategories?: NavigationCategory[];
  
    categories?: NavigationCategory[];
  
    categoryParts?: NavigationCategory[];
  
  }
  
  export interface ResponseData {
  
    data: Data;
  
  }