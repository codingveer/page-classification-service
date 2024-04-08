class Debugger {
    _data: object;
    /**
     * Create debugger instance.
     */
    constructor() {
        this.reset();
        this._data
    }
  
    /**
     * Add the data to the current this._data object.
     * Note: This uses a shallow merge. For deep merge, you need a custom implementation.
     *
     * @param {Object} data
     *
     * @returns {Debugger}
     */
    collect(data) {
        // Shallow merge
        this._data = { ...this._data, ...data };
  
        return this;
    }
  
    /**
     * Reset the data collected.
     *
     * @returns {Debugger}
     */
    reset() {
        this._data = {};
  
        return this;
    }
  
    /**
     * Collected debug data getter.
     *
     *
     * @returns {Object}
     */
    data() {
        return this._data;
    }
}
  
export default new Debugger();
  