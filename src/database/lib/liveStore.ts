let liveData = {
    catalogName: "",
    fitmentName: "",
    pageTypeName: "pagetypes_2025-05-12"
};

export function setLiveData(data) {
    liveData = data;
}

export function getLiveData() {
    return liveData;
}
