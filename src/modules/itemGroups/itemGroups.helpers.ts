import { FastifyRequest } from "fastify";
import { Group, GetBrowseResultsResponse } from "@constructor-io/constructorio-node/src/types";
import { IQuerystring, Categoires, TopLevelCategoires, AllowedCategoryKeys } from "./itemGroups.type";

const subCategoryDataMapper = (req: FastifyRequest<{ Querystring: IQuerystring }>,
    constructorData: GetBrowseResultsResponse) => {
    const { topLevel, secondLevel, vehicle } = req.query
    const categoryResults: Partial<Group>[] | undefined = constructorData?.response?.groups;
    const resultValues = categoryResults?.map((res) => {
        if (topLevel && secondLevel) {
            let partcategories: Categoires[] = []

            if (vehicle) {
                res.children?.forEach(category => {
                    category.children?.forEach(subcategory => {
                        if (subcategory.display_name == secondLevel && subcategory?.group_id?.includes(topLevel)) {
                            partcategories = getData(subcategory, partcategories)
                        }
                    })
                });
            } else {
                res.children?.forEach(category => {
                    if (category.display_name == secondLevel && category?.group_id?.includes(topLevel)) {
                        partcategories = getData(category, partcategories)
                    }
                });
            }
            return { [AllowedCategoryKeys.categoryParts]: partcategories, [AllowedCategoryKeys.header]: secondLevel };
        } else if (topLevel) {
            let categories: Categoires[] = []
            if (vehicle) {
                res.children?.forEach(category => {
                    if (category.display_name == topLevel) {
                        categories = getData(category, categories)
                    }
                })
            } else {
                categories = getData(res, categories)
            }
            return { [AllowedCategoryKeys.categories]: categories, [AllowedCategoryKeys.header]: topLevel };
        } else {
            const Topcategories: TopLevelCategoires[] = []
            res.children?.forEach(topcategory => {
                let categories: Categoires[] = []
                categories = getData(topcategory, categories)
                Topcategories.push({
                    text: topcategory.display_name,
                    link: "/" + seoEncode(topcategory.display_name),
                    categories: categories
                });
            });

            return { [AllowedCategoryKeys.navigationCategories]: Topcategories };
        }
    });
    return resultValues?.length ? resultValues[0] : [];
};
const getData = (subcategory: Partial<Group>, partcategories: Categoires[]) => {

    const imageUrl = "https://cld.partsimg.com/image/upload/d_noimage.jpg/images/";
    subcategory.children?.forEach(partcategory => {
        partcategories.push({
            text: partcategory.display_name,
            link: "/" + seoEncode(partcategory.display_name),
            image: encodeImage(partcategory.display_name, imageUrl)
        })
    })
    return partcategories;
}

export const seoEncode = (content = "") => {
    let str = content.toString().trim().toLowerCase();

    str = str.replace(/l-r/g, "l-and-r");
    str = str.replace(/t-h/g, "t-and-h");
    str = str.replace(/b-g/g, "b-and-g");
    str = str.replace(/b-m/g, "b-and-m");
    str = str.replace(/k-n/g, "k-and-n");
    str = str.replace(/j-l/g, "j-and-l");
    str = str.replace(/-fs-/g, "-");
    str = str.replace(/-dot-/g, "");
    str = str.replace(/-qt-/g, "");
    str = str.replace(/-comma-/g, "");
    str = str.replace(/-openp-/g, "");
    str = str.replace(/-closep-/g, "");
    str = str.replace(/\.html/g, "");
    str = str.replace(/\/details/g, "");
    str = str.replace(/ & /g, "-and-");
    str = str.replace(/&/g, "-and-");
    str = str.replace(/_/g, "-");
    str = str.replace(/ /g, "-");
    str = str.replace(/\./g, "");
    str = str.replace(/\\'/g, "");
    str = str.replace(/,/g, "");
    str = str.replace(/\(/g, "");
    str = str.replace(/\)/g, "");
    str = str.replace(/---/g, "-");
    str = str.replace(/--/g, "-");
    str = str.replace(/\\"/g, "");
    str = str.replace(/\//g, "-");
    str = str.replace(/a---b/g, "a-and-b");
    str = str.replace(/apuro/g, "apa-uro");
    str = str.replace(/candm/g, "c-and-m");
    str = str.replace(/pop---lock/g, "pop-and-lock");
    str = str.replace(/vaip---vision/g, "vaip-vision");

    return str;
};

export const encodeImage = (text = "", imageUrl = "") => {
    let src = text.toString().trim().toLowerCase();
    src = src.replace(/&/g, "-and-");
    src = src.replace(/,/g, "-comma-");
    src = src.replace(/\./g, "-dot-");
    src = src.replace(/"/g, "-qt-");
    src = src.replace(/\(/g, "-openp-");
    src = src.replace(/\)/g, "-closep-");
    src = src.replace(/\+/g, "-plus-");
    src = src.replace(/;/g, "-semi-");
    src = src.replace(/\//g, "-fs-"); // this should come last as other substitutions might have unnecessary space.
    src = src.replace(/\s/g, "_");
    return imageUrl + src + '.jpg';
};

export {
    subCategoryDataMapper
}