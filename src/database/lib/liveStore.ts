let liveData = {
    catalogName: "",
    fitmentName: "",
    pageTypeName: ""
};

export function setLiveData(data) {
    liveData = data;
}

export function getLiveData() {
    return liveData;
}
