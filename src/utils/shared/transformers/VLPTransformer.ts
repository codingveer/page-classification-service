
import { encodeToVLP } from '../core/helpers';
export default class VLPTransformer {
    /**
  * Convert the Object Params into a VLP valid format
  *
  * @param {Object} params
  *
  * @returns {String}
  */
    convertToVLPFormat(params) {
        const urlItems = [];
        const year = this._get(params, 'year', '');
        const make = this._get(params, 'make', '');
        const model = this._get(params, 'model', '');
        const submodel = this._get(params, 'submodel', '');
        const cylinders = this._get(params, 'cylinders', '');
        const liter = this._get(params, 'liter', '');

        if (year !== '') {
            urlItems.push(encodeToVLP(year));
        }

        if (make !== '') {
            urlItems.push(encodeToVLP(make));
        }

        if (model !== '') {
            urlItems.push(encodeToVLP(model));
        }

        if (submodel !== '') {
            urlItems.push(encodeToVLP(submodel));
        }

        if (cylinders !== '' && liter !== '') {
            const cylLiter = `${cylinders} Cyl ${liter}L`;

            urlItems.push(encodeToVLP(cylLiter));
        }

        if (urlItems.length) {
            return `/vehicle/${urlItems.join('/')}`;
        }

        return '';
    }

    _get(object, path, defaultValue) {
        const keys = path.split('.');
        let result = object;
  
        for (const key of keys) {
            if (result && typeof result === 'object' && key in result) {
                result = result[key];
            } else {
                return defaultValue;
            }
        }
  
        return result !== undefined ? result : defaultValue;
    }
}
