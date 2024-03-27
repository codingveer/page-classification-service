export interface WidgetTransformerInterface {
    collection(widgets: object[]): object[]
}

export default class WidgetTransformer implements WidgetTransformerInterface {
    /**
   * Transform widget response.
   *
   * @param {Object|Array} widgets
   *
   * @returns {Object}
   */
    collection(widgets: object[]): object[] {
        if (!widgets) {
            return [];
        }

        if (!Array.isArray(widgets)) {
            return this._trimNodes([widgets]);
        }

        return this._trimNodes(widgets);
    }

    /**
   * Trim down unnecessary nodes
   *
   * @param {Array<Object>} widgets
   *
   * @returns {Array<Object>}
   */
    _trimNodes(widgets: object[]): object[] {
        widgets.map((widget) => {
            delete widget['active'];
            delete widget['createdAt'];
            delete widget['updatedAt'];
            delete widget['__v'];
            delete widget['_id'];
            delete widget['env'];
            delete widget['id'];
            delete widget['order'];
            delete widget['pages'];
            delete widget['sites'];

            return null;
        });

        return widgets;
    }
}
