export default {
    PAGE_HEADER_KEY: 'apiKey',
    VLP_PATTERN_QUERY: 'year/make/model/submodel/engine',
    PAGETYPE: {
        vlp: 'vlp',
        home: 'home',
        staticPages: 'staticPages',
    },
    SHIPPING_METHODS: {
        ECONOMY: 'Economy',
        GROUND: 'Ground',
        TWO_DAYS: '2 Day',
        OVERNIGHT: 'Overnight',
    },
    VEHICLE_SPECS_HEADER: [
        {
            title: 'Sub-Model',
            key: 'submodel',
        },
        {
            title: 'Engine Type',
            key: 'engine',
            subKey: 'type',
        },
        {
            title: 'Horse Power',
            key: 'engine',
            subKey: 'hp',
        },
        {
            title: 'Transmission',
            key: 'transmission',
        },
        {
            title: 'Fuel',
            key: 'engine',
            subKey: 'fuelType',
        },
        {
            title: 'Body',
            key: 'body',
            subKey: 'bodyType',
        },
        {
            title: 'Drivetrain',
            key: 'drive',
            subKey: 'driveType',
        },
        {
            title: 'Wheelbase',
            key: 'wheelBase',
        },
        {
            title: 'Bed Length',
            key: 'bed',
            subKey: 'bedLength',
        },
        {
            title: 'Rear Spring Type',
            key: 'spring',
            subKey: 'rearSpringTypeName',
        },
    ],
    IMAGE_URL: "https://cld.partsimg.com/image/upload/d_noimage.jpg/images/",
};
