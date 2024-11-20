const PART = 'part';
const MAKE = 'make';
const BRAND = 'brand';
const BRAND_PART = 'brand_part';
const MAKE_MODEL = 'make_model';
const MAKE_MODEL_PART = 'make_model_part';
const MAKE_PART = 'make_part';
const YEAR_MAKE_MODEL = 'year_make_model';
const PART_MAKE_MODEL_YEAR = 'part_make_model_year';
const FIRST_LEVEL_CATEGORY = 'first_level_category';
const SECOND_LEVEL_CATEGORY = 'second_level_category';

export const template = {
    part: [PART],
    brand: [BRAND, BRAND_PART],
    make: [MAKE, MAKE_MODEL],
    brandPart: [BRAND_PART, PART],
    makeModel: [MAKE_MODEL, MAKE],
    makePart: [MAKE_PART, PART],
    makeModelPart: [MAKE_MODEL_PART, MAKE_PART, PART],
    partMakeModelYear: [PART_MAKE_MODEL_YEAR, MAKE_MODEL_PART, MAKE_PART, PART],
    yearMakeModelPart: [PART_MAKE_MODEL_YEAR, MAKE_MODEL_PART, MAKE_PART, PART],
    yearMakeModel: [YEAR_MAKE_MODEL, MAKE_MODEL, MAKE],
    firstLevelCategory: [FIRST_LEVEL_CATEGORY, SECOND_LEVEL_CATEGORY],
    secondLevelCategory: [FIRST_LEVEL_CATEGORY, SECOND_LEVEL_CATEGORY],
    default: [BRAND_PART, BRAND, PART],
};

export const randomization = {
    default: 1,
    part: 1,
    brand: 1,
    make: 1,
    brandPart: 2,
    makeModel: 2,
    makePart: 2,
    makeModelPart: 3,
    yearMakeModelPart: 4,
    partMakeModelYear: 4,
    yearMakeModel: 4,
    firstLevelCategory: 1,
    secondLevelCategory: 1,
};

export const killSwitch = {
    SKU: true,
    MAKE: true,
    PART: true,
    BRAND: true,
    MAKE_PART: true,
    MAKE_MODEL: true,
    BRAND_PART: true,
    MAKE_MODEL_PART: true,
    YEAR_MAKE_MODEL: true,
    YEAR_MAKE_MODEL_PART: true,
    FIRST_LEVEL_CATEGORY: true,
    SECOND_LEVEL_CATEGORY: true,
    PART_MAKE_MODEL_YEAR: true,
};

export const config = {
    url: process.env.BLOG_BASE_URL,
};
