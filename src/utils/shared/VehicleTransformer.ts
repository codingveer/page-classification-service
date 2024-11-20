import { VehicleResponse } from "../../modules/vehicle/vehicle.types";
import _ from 'lodash';
import Image from './core/Image';
import { decode, getLinkByPageAttr, getTextByPageAttr } from './core/helpers';

export interface VehicleTransformerInterface {
    elsYears(result: VehicleResponse): number[]
}
export default class VehicleTransformer implements VehicleTransformerInterface {

    /**
   * Transform top parts api response.
   *
   * @param {Object} parts
   * @param {String} domain
   * @param {Object} pageAttr
   *
   * @returns {Array}
   */
    topParts(parts, domain, pageAttr) {
        return this._transformTop(parts, 'part', domain, pageAttr);
    }

    /**
   * Transform top parts api response, sorted alphabetical manner.
   *
   * @param {Object} parts
   * @param {String} domain
   * @param {Object} pageAttr
   *
   * @returns {Array}
   */
    sortedTopParts(parts, domain, pageAttr) {
        return this._transformSortedTop(parts, 'part', domain, pageAttr);
    }

    /**
   * Transform top makes api response.
   *
   * @param {Object} make
   * @param {String} domain
   *
   * @returns {Array}
   */
    topMakes(makes, domain) {
        return this._transformTop(makes, 'make', domain);
    }

    /**
   * Transform years from api response.
   *
   * @param {Object} result
   *
   * @returns {Object}
   */
    elsYears(result: VehicleResponse): number[] {
        const data = result?.data?._payload?.result?.getYears?.value || '';
        const years = data ? (data as string).split('|').map(year => parseInt(year, 10)) : [];
        return years;
    }

    getElasticShopByParts(result) {
        return _.get(result, 'data.data.shopByParts', []);
    }

    getElasticShopByMakeModel(result) {
        return _.get(result, 'data.data.yearMakeModel', []);
    }

    getElasticSubmodels(result) {
        const data = _.get(result, 'data._payload.result.getSubModels.value', []);
        const subModels = data ? _.split(data, '|') : [];

        return subModels;
    }

    /**
   * Transform top collection.
   *
   * @param {Object<Array>} collection
   * @param {String} key
   * @param {String} domain
   * @param {Object} pageAttr
   *
   * @returns {Array}
   */
    _transformTop(collection, key, domain, pageAttr?) {
        if (!_.isObject(collection)) {
            return [];
        }

        const result = [];
        const attr = pageAttr;

        _.each(collection, (item) => {
            const text = item.tags[key];
            attr[key] = _.get(item.tags, key, '');

            result.push({
                text: getTextByPageAttr(attr),
                link: getLinkByPageAttr(attr),
                image: Image.url(text, domain),
            });
        });

        return result;
    }

    /**
   * Transform top collection in sorted order.
   *
   * @param {Object<Array>} collection
   * @param {String} key
   * @param {String} domain
   * @param {Object} pageAttr
   *
   * @returns {Array}
   */
    _transformSortedTop(collection, key, domain, pageAttr) {
        if (!_.isObject(collection)) {
            return [];
        }

        const result = [];
        const attr = pageAttr;

        _.each(collection, (part) => {
            attr[key] = part;

            result.push({
                text: getTextByPageAttr(attr),
                link: getLinkByPageAttr(attr),
                image: Image.url(part, domain),
            });

            return true;
        });

        return result;
    }

    /**
   * Transform Vehicle ID
   * @param {Object<Array>}data
   * @returns {Array}
   */
    _transformVehicleId(data) {
        if (!_.isObject(data)) {
            return [];
        }

        return {
            vehicle_id: data.value.VEHICLE_ID,
        };
    }

    _determineSucceedingData(vsDataRecord, header) {
        const data = JSON.parse(JSON.stringify(vsDataRecord));
        const colSpanData = [];
        header.forEach((headerData) => {
            let iteration = 1;
            let indexFound = '';
            vsDataRecord.forEach((vsData, index) => {
                let matchFound = false;
                if (headerData.subKey && index < vsDataRecord.length - 1) {
                    // Check if next data is still the same
                    if (vsData[headerData.key][headerData.subKey]
              === vsDataRecord[index + 1][headerData.key][headerData.subKey]) {
                        iteration += 1;
                        // Determine first index to encounter same value
                        if (indexFound === '') {
                            indexFound = index;
                        }
                        // Remove repeating data
                        data[index + 1][headerData.key][headerData.subKey] = '';
                        matchFound = true;
                    }
                }
                if (!headerData.subKey && index < vsDataRecord.length - 1) {
                    // Check if next data is still the same
                    if (vsData[headerData.key]
              === vsDataRecord[index + 1][headerData.key]) {
                        iteration += 1;
                        // Determine first index to encounter same value
                        if (indexFound === '') {
                            indexFound = index;
                        }
                        // Remove repeating data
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
    // Remove duplicate data
        const distinctData = _.uniqWith(vsData.data, _.isEqual);

        return this._determineSucceedingData(distinctData, headerData);
    }

    /**
   * Transform Vehicle ID
   * @param {Object<Array>}data
   * @returns {Array}
   */
    _transformPldbByYmm(data) {
        if (!_.isObject(data)) {
            return [];
        }

        // Split PLDB ID
        const splitData = data.value.PLDB_ID.split('-');

        return {
            year: typeof splitData[0] !== 'undefined' ? splitData[0] : '',
            make: typeof splitData[1] !== 'undefined' ? splitData[1] : '',
            model: typeof splitData[2] !== 'undefined' ? splitData[2] : '',
            submodel: typeof splitData[3] !== 'undefined' ? splitData[3] : '',
            engine: typeof splitData[4] !== 'undefined' ? splitData[4] : '',
        };
    }

    _transformVehicleSelector(data) {
        if (!_.isObject(data)) {
            return [];
        }
        const key = Object.keys(data.value[0])[0];
        const dataValue = [];
        _.map(data.value, (value) => {
            if (key === 'year') {
                // Convert to Integer
                dataValue.push(parseInt(value[key], 10));
            } else {
                dataValue.push(value[key]);
            }
        });

        return dataValue;
    }

    /**
   * Transform Vehicle ID
   * @param data
   * @returns {array}
   */
    transformVehicleInfo(data) {
        if (!_.isObject(data)) {
            return [];
        }
        let record = [];
        let ctr = 0;
        _.each(data, (value, keys) => {
            record = [{
                pid: ctr,
                vehicle_id: keys,
                year: value.year.id,
                make: decode(value.make.name),
                model: decode(value.model.name),
                submodel: decode(value.submodel.name),
                engine: decode(value.engine.name),
                site: value.site.name,
            }];
            ctr += 1;
        });

        return {
            vehicle_info: record,
        };
    }

    /**
   * Transform PLDB ID YMM
   * @param data
   * @returns {*}
   */
    transformYMMPldbId(data) {
        if (!_.isObject(data)) {
            return [];
        }

        return {
            vehiclePldbIdByYMM: data.value,
        };
    }

    /**
   * Transform Shop Vehicle
   * @param data
   * @returns {array}
   * @private
   */
    _transformIsShopVehicle(data) {
        if (!_.isObject(data)) {
            return [];
        }

        return {
            vehicle_info: data,
        };
    }
    
  

}
