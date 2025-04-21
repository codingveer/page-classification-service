const sequenceToRange = (sequence, delimitor = ' - ') => {
    const sortedSequences = sequence.sort((a, b) => a - b)
    const ranges = []
    for (let i = 0; i < sortedSequences.length; i += 1) {
        const rstart = sortedSequences[i]
        let rend = rstart
        while (sortedSequences[i + 1] - sortedSequences[i] === 1) {
            rend = sortedSequences[i + 1]
            i += 1
        }
        ranges.push(rstart === rend ? `${rstart}` : `${rstart}${delimitor}${rend}`)
    }
    return ranges
}

const isVehicleMatch = (vehicle, make, model, submodel, engine) => {
    const {
        make: selectedMake = "",
        model: selectedModel = "",
        submodel: selectedSubModel = "",
        engine: selectedEngine = "",
    } = vehicle;
    if (
        selectedMake === make &&
        selectedModel === model &&
        (submodel === "All Submodels"
            ? true
            : selectedSubModel
                ? selectedSubModel === submodel
                : true) &&
        (engine === "All Engines"
            ? true
            : selectedEngine
                ? selectedEngine === engine
                : true)
    ) {
        return true;
    }

    return false;
};

function areArraysEqualShallow(arr1, arr2) {
    if (arr1.length !== arr2.length) {
        return false;
    }
    for (let i = 0; i < arr1.length; i++) {
        if (arr1[i] !== arr2[i]) {
            return false;
        }
    }
    return true;
}

function arrayDifference(arr1, arr2) {
    const set2 = new Set(arr2);
    return arr1.filter(item => !set2.has(item));
}

function uniqueArray(arr) {
    return Array.from(new Set(arr));
}

export {
    sequenceToRange,
    isVehicleMatch,
    areArraysEqualShallow,
    arrayDifference,
    uniqueArray
}