// import Image from '../core/Image';
// import { decode, getLinkByPageAttr, getTextByPageAttr } from '../core/helpers';

import decode from "./decode";

export default class VehicleTransformer {
    // topParts(parts, domain, pageAttr) {
    //   return this._transformTop(parts, 'part', domain, pageAttr);
    // }

    // sortedTopParts(parts, domain, pageAttr) {
    //   if (!Array.isArray(parts) || !parts.length) return [];
    //   parts.sort((a, b) => (a.part > b.part) ? 1 : -1);
    //   return this._transformTop(parts, 'part', domain, pageAttr);
    // }

    // topMakes(makes, domain) {
    //   return this._transformTop(makes, 'make', domain);
    // }

    elsYears(result) {
        const data = result?.data?._payload?.result?.getYears?.value || '';
        const years = data ? data.split('|').map(year => parseInt(year, 10)) : [];
        return years;
    }

    getElasticShopByParts(result) {
        return result?.data?.data?.shopByParts || [];
    }

    getElasticShopByMakeModel(result) {
        return result?.data?.data?.yearMakeModel || [];
    }

    getElasticSubmodels(result) {
        const data = result?.data?._payload?.result?.getSubModels?.value || '';
        const subModels = data ? data.split('|') : [];
        return subModels;
    }

    // _transformTop(collection, key, domain, pageAttr = {}) {
    //   if (typeof collection !== 'object' || collection === null) {
    //     return [];
    //   }

    //   const result = [];

    //   collection.forEach(item => {
    //     const text = item.tags[key];
    //     pageAttr[key] = item.tags[key] || '';

    //     result.push({
    //       text: getTextByPageAttr(pageAttr),
    //       link: getLinkByPageAttr(pageAttr),
    //       image: Image.url(text, domain),
    //     });
    //   });

    //   return result;
    // }

    // _transformSortedTop(collection, key, domain, pageAttr = {}) {
    //   if (!Array.isArray(collection)) {
    //     return [];
    //   }

    //   const sortedCollection = [...collection].sort((a, b) => a[key].localeCompare(b[key]));

    //   return sortedCollection.map(part => {
    //     pageAttr[key] = part[key];
    //     return {
    //       text: getTextByPageAttr(pageAttr),
    //       link: getLinkByPageAttr(pageAttr),
    //       image: Image.url(part[key], domain),
    //     };
    //   });
    // }

    _transformVehicleId(data) {
        if (typeof data !== 'object' || data === null) {
            return [];
        }

        return {
            vehicle_id: data.value.VEHICLE_ID,
        };
    }

    _determineSucceedingData(vsDataRecord, header) {
        const data = JSON.parse(JSON.stringify(vsDataRecord));
        const colSpanData = [];
        header.forEach(headerData => {
            let iteration = 1;
            let indexFound = '';
            vsDataRecord.forEach((vsData, index) => {
                let matchFound = false;
                if (headerData.subKey && index < vsDataRecord.length - 1) {
                    if (vsData[headerData.key][headerData.subKey] === vsDataRecord[index + 1][headerData.key][headerData.subKey]) {
                        iteration += 1;
                        if (indexFound === '') {
                            indexFound = index;
                        }
                        data[index + 1][headerData.key][headerData.subKey] = '';
                        matchFound = true;
                    }
                }
                if (!headerData.subKey && index < vsDataRecord.length - 1) {
                    if (vsData[headerData.key] === vsDataRecord[index + 1][headerData.key]) {
                        iteration += 1;
                        if (indexFound === '') {
                            indexFound = index;
                        }
                        data[index + 1][headerData.key] = '';
                        matchFound = true;
                    }
                }

                if (!matchFound) {
                    colSpanData.push({
                        main: headerData.key,
                        sub: headerData.subKey,
                        iteration,
                        index: indexFound,
                    });
                    indexFound = '';
                    iteration = 1;
                }
            });
        });

        return {
            data,
            vehicleSpan: colSpanData,
            headerData: header,
        };
    }

    _transformVehicleSpecs(vsData, headerData) {
    // Remove duplicate data using Set for deep equality checks
        const distinctData = Array.from(new Set(vsData.data.map(item => JSON.stringify(item)))).map((item: any) => JSON.parse(item));

        return this._determineSucceedingData(distinctData, headerData);
    }

    _transformPldbByYmm(data) {
        if (typeof data !== 'object' || data === null) {
            return [];
        }

        const splitData = data.value.PLDB_ID.split('-');

        return {
            year: splitData[0] ?? '',
            make: splitData[1] ?? '',
            model: splitData[2] ?? '',
            submodel: splitData[3] ?? '',
            engine: splitData[4] ?? '',
        };
    }

    _transformVehicleSelector(data) {
        if (typeof data !== 'object' || data === null) {
            return [];
        }
        const key = Object.keys(data.value[0])[0];
        const dataValue = data.value.map(value => {
            return key === 'year' ? parseInt(value[key], 10) : value[key];
        });

        return dataValue;
    }

    transformVehicleInfo(data) {
        if (typeof data !== 'object' || data === null) {
            return [];
        }
        const record = [];
        let ctr = 0;
        Object.entries(data).forEach(([keys, value]: any) => {
            record.push({
                pid: ctr,
                vehicle_id: keys,
                year: value.year.id,
                make: decode(value.make.name),
                model: decode(value.model.name),
                submodel: decode(value.submodel.name),
                engine: decode(value.engine.name),
                site: value.site.name,
            });
            ctr += 1;
        });

        return {
            vehicle_info: record,
        };
    }

    transformYMMPldbId(data) {
        if (typeof data !== 'object' || data === null) {
            return [];
        }

        return {
            vehiclePldbIdByYMM: data.value,
        };
    }

    _transformIsShopVehicle(data) {
        if (typeof data !== 'object' || data === null) {
            return [];
        }

        return {
            vehicle_info: data,
        };
    }
}
