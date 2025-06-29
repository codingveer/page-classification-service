const getProductVehicleTitle = (vehicle) => {
    if (!vehicle) return "";

    const { make, model, submodel, year, engine, cylinders, liter } = vehicle;
    let title = `${year} ${make} ${model}`;

    if (submodel) {
        title += ` ${submodel}`;
    }

    if (cylinders && liter) {
        title += ` ${cylinders} Cyl ${liter}L`;
    } else if (engine) {
        title += ` ${engine}`;
    }

    return title.trim();
}

export {
    getProductVehicleTitle
}