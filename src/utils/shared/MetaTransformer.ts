export interface MetaTransformerInterface {
    collection(item: MetaItem): object
}

export interface MetaItem {
    tags: {
        meta: string[],
        title: string
    }
}

export default class MetaTransformer implements MetaTransformerInterface {
    /**
     * Transform meta object.
     * "meta": {
     *   "title": "string",
     *   "tags": [{
     *     "properties": [{
     *       "key": "name",
     *       "value": "string"
     *     }]
     *   }]
     * }
     *
     * @param {Object} item
     *
     * @returns {Object}
     */
    collection(item: MetaItem): object {
        if (!item || !item.tags || !item.tags.meta) {
            return {};
        }

        const tags = item.tags.meta.map(properties => ({
            properties: this._transformTag(properties)
        }));

        return { title: item.tags.title, tags };
    }

    /**
     * Transform tag properties array.
     *
     * @param {Array} properties
     *
     * @return {Array}
     */
    _transformTag(properties) {
        return properties.map(({ key, value }) => ({ key, value }));
    }
}
