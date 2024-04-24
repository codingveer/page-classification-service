export default interface Pokedex {
    data: Data;
}

export interface Data {
    brandWidgets:       any[];
    heroshot:           Heroshot;
    summary:            Summary;
    articles:           Articles;
    breadcrumbs:        Breadcrumb[];
    header:             string;
    headings:           Headings;
    meta:               Meta;
    pageType:           string;
    products:           Products;
    dualPartDisplay:    boolean;
    isBrandStore:       boolean;
    shopByParts:        ShopByPart[];
    videos:             Video[];
    widgets:            Widget[];
    years:              number[];
    reviews:            Review[];
    attributes:         Attributes;
    structuredData:     StructuredDatum[];
    selectedAttributes: SelectedAttributes;
    canonicalUri:       string;
}

export interface Articles {
    data:    Datum[];
    header:  string;
    image:   string;
    altText: string;
}

export interface Datum {
    title:    string;
    text:     string;
    image:    boolean;
    position: number;
}

export interface Attributes {
    brand: Brand;
}

export interface Brand {
    brand_id:   string;
    brand_name: {};
    brand:      string;
}


export interface Breadcrumb {
    text:  string;
    value: string;
}

export interface Headings {
    summary:     {};
    products:    string;
    articles:    string;
    shopByParts: string;
    videos:      string;
    reviews:     string;
    page:        {};
}

export interface Heroshot {
    title:          {};
    description:    string;
    alt:            {};
    desktop:        string;
    mobile:         string;
    defaultDesktop: string;
    defaultMobile:  string;
}

export interface Meta {
    title: string;
    tags:  Tag[];
}

export interface Tag {
    properties: Property[];
}

export interface Property {
    key:   string;
    value: string;
}

export interface Products {
    items:           Item[];
    refinements:     Refinements;
    resultCount:     number;
    pagination:      Pagination;
    sortBy:          string;
    selectedPart:    string;
    selectedBrand:   {};
    selectedKeyword: string;
    selectedVehicle: any[];
    vehicleKeyword:  boolean;
    searchKeyword:   string;
    allDirectFit:    string;
    allUniversal:    boolean;
    isVehicleFit:    boolean;
    fallback:        SelectedAttributes;
    productIds:      string[];
    lowestPrice:     number;
}

export interface SelectedAttributes {
}

export interface Item {
    id:                string;
    sku:               string;
    mfrNumber:         string;
    description:       string;
    brand:             string;
    part:              string;
    isUniversal:       boolean;
    isActive:          number;
    isNew:             number;
    publishChannelId:  number;
    pricing:           Pricing;
    productUri:        string;
    productImageUrl:   string;
    skuTitle:          string;
    productAttributes: ProductAttribute[];
    skuStatus:         string;
    bestSeller:        boolean;
    isMadeToOrder:     boolean;
    isPlBrand:         boolean;
    topLevelCategory:  {};
    category:          Category;
    subCategory:       {};
    fitNotes:          FitNote[];
    isVendor:          boolean;
    team_id:           number;
    averageRating:     string;
    reviewCount:       string;
    hasFitNote:        null;
    seRequired:        null;
}

export enum Category {
    FendersComponents = "Fenders & Components",
    HeadlightsComponentsAccessories = "Headlights, Components & Accessories",
    TailLightsBackUpLightsAccessories = "Tail Lights, Back Up Lights & Accessories",
}

export interface FitNote {
    year:     string;
    make:     {};
    model:    string;
    submodel: string;
    engine:   {};
}

export interface Pricing {
    regularPrice:   number;
    saveAmount:     number;
    savePercent:    number;
    listPrice:      number;
    shipping:       number;
    handling:       number;
    specialPrice:   number;
    corePrice:      number;
    shippingFactor: number;
}

export interface ProductAttribute {
    label: string;
    value: string;
}

export interface Pagination {
    numberOfPages:   number;
    currentPage:     number;
    productsPerPage: number;
}

export interface Refinements {
    available: Available[];
    selected:  Selected[];
}

export interface Available {
    name:   string;
    values: Value[];
}

export interface Value {
    text:   string;
    link:   string;
    numRec: number;
}

export interface Selected {
    link:  string;
    name:  string;
    treat: string;
    value: string;
}

export interface Review {
    productId:        string;
    link:             string;
    rating:           number;
    reviewTitle:      string;
    reviewText:       string;
    reviewerName:     string;
    purchaserTags:    any[];
    purchaseDate:     string;
    ratingsFor:       any[];
    productTitle:     string;
    productAutoTitle: string;
    hasVehicle:       boolean;
    image:            string;
    price:            string;
    numberOfReviews:  number;
}

export interface ShopByPart {
    image:       string;
    link:        string;
    text:        string;
    isNew:       boolean;
    description: string;
}

export interface StructuredDatum {
    "@context":       string;
    "@type":          string;
    itemListElement?: ItemListElement[];
    name?:            string;
    offers?:          Offers;
    aggregateRating?: AggregateRating;
}

export interface AggregateRating {
    ratingValue: number;
    bestRating:  number;
    ratingCount: number;
}

export interface ItemListElement {
    position: number;
    "@type":  string;
    name:     string;
    item:     string;
}

export interface Offers {
    priceCurrency: string;
    availability:  string;
    "@type":       string;
    lowPrice:      number;
    highPrice:     number;
}

export interface Summary {
    data: string;
}

export interface Video {
    config: Config;
    jsSrc:  string;
}

export interface Config {
    playlist: string;
    channel:  Channel;
    targetEl: string;
}

export interface Channel {
    id: string;
}

export interface Widget {
    name:         string;
    widget:       string;
    aboveFold:    boolean;
    layoutParams: SelectedAttributes;
    apiDetails:   APIDetails;
    serverSide:   boolean;
    abTesting:    string;
    staticHTML:   string;
}

export interface APIDetails {
    props?:       APIDetailsProps;
    mapping?:     string[] | string;
    fields?:      string;
    bannerData?:  { [key: string]: BannerDatum };
    sortOptions?: ProductAttribute[];
    garageImage?: string;
    footerData?:  FooterData;
}

export interface BannerDatum {
    name:   string;
    uri:    string;
    target: Target;
}

export enum Target {
    Blank = "_blank",
}

export interface FooterData {
    siteLinks:   SiteLinks;
    socialLinks: SocialLinks;
    appDownload: AppDownload;
}

export interface AppDownload {
    target: string;
    links:  AppDownloadLinks;
}

export interface AppDownloadLinks {
    android: string;
    ios:     string;
}

export interface SiteLinks {
    contactUs:        ContactUs;
    customerService:  CustomerService;
    aboutUs:          AboutUs;
    resources:        AboutUs;
    featuredCatalogs: AboutUs;
}

export interface AboutUs {
    position: number;
    heading:  string;
    links:    AboutUsLink[];
}

export interface AboutUsLink {
    linkText:   string;
    link:       string;
    newWindow:  boolean;
    applyHref?: boolean;
    newTab?:    boolean;
    props?:     LinkProps;
}

export interface LinkProps {
    target: Target;
}

export interface ContactUs {
    position: number;
    name:     string;
    info:     ContactUsInfo[];
}

export interface ContactUsInfo {
    key:          string;
    value:        string[];
    link?:        string;
    newWindow?:   boolean;
    applyHref?:   boolean;
    newTab?:      boolean;
    newTabProps?: string;
    props?:       InfoProps;
}

export interface InfoProps {
    rel: string;
}

export interface CustomerService {
    position: number;
    heading:  string;
    links:    CustomerServiceLink[];
}

export interface CustomerServiceLink {
    linkText:  string;
    link:      string;
    newWindow: boolean;
}

export interface SocialLinks {
    blogs:  any[];
    social: Social[];
}

export interface Social {
    id:   string;
    icon: string;
    link: string;
}

export interface APIDetailsProps {
    title?:           string;
    helpText?:        string;
    cell?:            string;
    links?:           PropsLink[];
    mobileAppBanner?: MobileAppBanner;
    cart?:            string;
    sePostalCode?:    string;
    liveChatUrl?:     string;
    logo?:            string;
    about?:           About[];
    urlSequence?:     string[];
    car?:             string;
    person?:          string;
    sdBarContent?:    SDBarContent[];
    catMapping?:      CatMapping[];
    seCity?:          string;
    dashBoardData?:   DashBoardDatum[];
    seState?:         string;
    top?:             string;
    url?:             string;
    defaultProps?:    DefaultProps;
    selectBoxes?:     SelectBox[];
    brands?:          string[];
    core?:            Core;
    parts?:           string[];
    contact?:         Contact;
    resources?:       Customer;
    information?:     Customer;
    social?:          Social[];
    customer?:        Customer;
}

export interface About {
    name: string;
    link: string;
}

export interface CatMapping {
    key:          string;
    name:         string;
    order:        number;
    description?: string;
    imgUrl?:      string;
}

export interface Contact {
    name: string;
    info: ContactInfo[];
}

export interface ContactInfo {
    key:    string;
    value?: string[];
    link?:  string;
}

export interface Core {
    message: string;
}

export interface Customer {
    name: string;
    info: About[];
}

export interface DashBoardDatum {
    icon:  string;
    lable: string;
    link:  string;
}

export interface DefaultProps {
    pipeDelimited: string;
    catalogSource: string;
    site:          string;
}

export interface PropsLink {
    label:            string;
    icon:             string;
    uri:              string;
    action:           string;
    requiredDisplay?: boolean;
}

export interface MobileAppBanner {
    enable:    boolean;
    messaging: Messaging;
    links:     MobileAppBannerLinks;
}

export interface MobileAppBannerLinks {
    android: string;
    apple:   string;
}

export interface Messaging {
    title:    string;
    appText:  string;
    getText:  string;
    viewText: string;
}

export interface SDBarContent {
    name:             string;
    icon:             string;
    action:           string;
    requiredLogin:    boolean;
    requiredDisplay?: boolean;
}

export interface SelectBox {
    open:      boolean;
    isMobile:  boolean;
    text:      string;
    next:      boolean | string;
    api:       string;
    disabled:  boolean;
    options:   any[];
    key:       string;
    required:  boolean;
    apiProps?: string[];
}
