import { AutoSuggestConstructorResponse, Suggestion } from "./autoSuggest.type";

const autoSuggestDataMapper = (data: AutoSuggestConstructorResponse) => {
    const suggestions:Suggestion[] = [];
    data.sections["Search Suggestions"].forEach(suggestion => {
        suggestions.push({
            url: suggestion.value
        })
    });

    return suggestions;
}

export  {
    autoSuggestDataMapper
}