import { QueryType, VehicleData } from "./fitment.type";
import { areArraysEqualShallow, arrayDifference, isVehicleMatch, sequenceToRange, uniqueArray } from "./fitment.helper";
import decode from "../../utils/shared/decode";
import { getFitmentModel } from "../../database/models";

const fitmentsHandler = async (query: QueryType, isServerCall: boolean = false) => {
    const startTime = performance.now();
    const { sku, size = 5, offset = 0, vehicle = {} } = query

    const isClientCallWithVehicle = !isServerCall && Object.keys(vehicle).length;

    const VehicleFitments = getFitmentModel();
    
    if (!VehicleFitments) {
        const responseTime = performance.now() - startTime;
        console.error(`[${new Date().toISOString()}] Error: Fitment model not available | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 500`);
        throw new Error('Fitment model not available - check database connection');
    }

    let fitments: any;
    try {
        // Optimized fitment query with projection, timeout, and error handling
        fitments = await VehicleFitments.findOne(
            { sku: String(sku).toUpperCase() },
            { _id: 0, fitments: 1, fnote: 1, titles: 1 } // Only return needed fields
        )
            .maxTimeMS(600) // Add timeout to prevent hanging queries
            .lean();
        
    } catch (error: any) {
        const responseTime = performance.now() - startTime;
        console.error(`[${new Date().toISOString()}] DB Error: Fitment query failed | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 500`);
        const errorMessage = typeof error === 'string' ? error : (error?.message || JSON.stringify(error));
        console.error('Fitment query error details:', errorMessage);
        
        if (error.name === 'MongoNetworkError' || error.message?.includes('ECONNREFUSED')) {
            const logData = {
                code: error.code,
                name: error.name,
                message: error.message,
            };
            console.error('Database connection error in fitment service:', JSON.stringify(logData));
        }
        throw error;
    }

    const allVehicleFitments = fitments?.fitments ? fitments.fitments : [];
    
    // Early return if no fitment data found
    if (!allVehicleFitments.length) {
        const responseTime = performance.now() - startTime;
        console.log(`[${new Date().toISOString()}] Success: fitment (no data) | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 200`);
        return {
            total_vehicle_fitments: 0,
            vehicle_fitments: [],
            ...(isServerCall ? { seRequired: false, fitNotes: [] } : {}),
        };
    }

    const seRequiredInfo = { seRequired: false }

    const arr = allVehicleFitments.reduce(
        (result, curr) => {
            // Check if the value is a non-empty string
            const value = curr.fitment_id.replaceAll("__", " ")
            if (value) {
                // Split vehicle id to get all ids i.e. mk, md, year, sb, eng and fitnoteId
                const splitResp = value.split("_");

                // Ensure the split resulted in enough parts before accessing indices
                if (splitResp.length >= 5) {
                    const year = splitResp[0];
                    const fitNote = curr.fnotes;
                    const location = curr.location;
                    const vehicleTitle = curr.vehicle_title;

                    // Create a copy before splicing to avoid modifying the original split array if needed elsewhere
                    const yearLessParts = [...splitResp];

                    // Remove year part by index
                    yearLessParts.splice(0, 1); // Remove year (at original index `)


                    // Join remaining vehicle ids to form a unique string
                    const yearLessString = yearLessParts.join("_");

                    // Initialize the entry if it doesn't exist
                    if (!result[yearLessString]) {
                        result[yearLessString] = {
                            years: [],
                            ids: {},
                            locations: {},
                            vehicleTitles: {}
                        };
                    }

                    // Add the year
                    result[yearLessString].years.push(year);

                    // Add the fitnote if it's not empty
                    if (fitments.fnote[fitNote]) {
                        result[yearLessString].ids[year] = fitments.fnote[fitNote];
                    }

                    if (location) {
                        result[yearLessString].locations[year] = location;
                    }

                    if (vehicleTitle) {
                        result[yearLessString].vehicleTitles[year] = fitments.titles[vehicleTitle];
                    }
                } else {
                    console.warn(`Skipping invalid vehicle ID format: ${value}`);
                }
            }
            return result;
        },
        {}
    );

    const fitmentData = Object.entries(arr).reduce((prev, [key, curr]) => {
        const [make, model, submodel, engine] = key.split("_")
        const { years = [], ids = {}, locations = {}, vehicleTitles } = curr as VehicleData;
        const {
            year: selectedYear = "",
            make: selectedMake = "",
            model: selectedModel = "",
            submodel: selectedSubModel = "",
            engine: selectedEngine = "",
        } = vehicle || {};

        if (
            years.includes(selectedYear) &&
            isVehicleMatch(vehicle, make, model, submodel, engine)
        ) {
            if (!vehicle.submodel && submodel !== "*") {
                seRequiredInfo.seRequired = true;
            } else if (
                !vehicle?.engine &&
                engine !== "*"
            ) {
                seRequiredInfo.seRequired = true;
            } else if (!seRequiredInfo.seRequired) {
                seRequiredInfo.seRequired = false;
            }
            prev.withVehicleFilter.push({
                year: selectedYear,
                make: selectedMake,
                model: selectedModel,
                submodel:
                    submodel === "*"
                        ? "All Submodels"
                        : selectedSubModel
                            ? selectedSubModel
                            : submodel,
                engine:
                    engine === "*"
                        ? "All Engines"
                        : selectedEngine
                            ? selectedEngine
                            : engine,
                fitnote: ids[selectedYear] || "",
                location: locations[selectedYear] || "",
                vehicleTitle: vehicleTitles[selectedYear] || "",
            });

        }

        if (isServerCall || !Object.keys(vehicle).length) {
            const yearsWithFitnotes = Object.keys(ids);
            let yearRanges = [];

            years.sort((a, b) => parseInt(a) - parseInt(b));

            if (
                yearsWithFitnotes.length > 0 &&
                !areArraysEqualShallow(years, yearsWithFitnotes)
            ) {
                const yearsWithoutFitnotes = arrayDifference(years, yearsWithFitnotes);

                if (yearsWithoutFitnotes.length > 0) {
                    yearRanges.push(
                        ...sequenceToRange(uniqueArray(yearsWithoutFitnotes), "-")
                    );
                }

                yearRanges.push(...sequenceToRange(uniqueArray(yearsWithFitnotes), "-"));

            } else {
                yearRanges = sequenceToRange(uniqueArray(years), "-");
            }

            yearRanges.forEach((yearRange) => {
                prev.withoutVehicleFilter.push({
                    makemodel: `${make} ${model}`,
                    year: yearRange,
                    make: decode(make),
                    model: decode(model),
                    submodel: submodel === "*" ? "All Submodels" : decode(submodel),
                    engine: engine === "*" ? "All Engines" : decode(engine),
                    fitnote: ids[yearRange?.split("-")?.[0]] || "",
                });
            });
            return prev
        }
        return prev
    }, {
        withVehicleFilter: [],
        withoutVehicleFilter: []
    })

    let paginatedFitments;
    let totalVehicleFitments;
    let fitNotes = []

    if (isClientCallWithVehicle) {
        totalVehicleFitments = fitmentData.withVehicleFilter.length
        paginatedFitments = fitmentData.withVehicleFilter.splice(0 + +offset, +size)

    } else {
        totalVehicleFitments = fitmentData.withoutVehicleFilter.length
        paginatedFitments = fitmentData.withoutVehicleFilter.splice(0 + +offset, +size)
    }

    if (isServerCall && fitmentData?.withVehicleFilter?.length) {
        fitNotes = fitmentData.withVehicleFilter.map(({ year, make, model, submodel, engine, fitnote, location, vehicleTitle }) => ({
            year,
            make,
            model,
            submodel,
            engine,
            fnotes: fitnote,
            location,
            vehicleTitle
        }))
    }

    const responseTime = performance.now() - startTime;
    console.log(`[${new Date().toISOString()}] Success: fitment | ResponseTime: ${responseTime.toFixed(2)}ms | Status: 200 | Total: ${totalVehicleFitments} | Returned: ${paginatedFitments.length}`);

    return {
        total_vehicle_fitments: totalVehicleFitments,
        vehicle_fitments: paginatedFitments,
        ...(isServerCall ?{seRequired: seRequiredInfo.seRequired} : {}),
        ...(isServerCall ? { fitNotes } : {}),
    };
}



export default fitmentsHandler;