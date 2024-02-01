import { SearchSuggestion, Suggestion } from "./autoSuggest.type";

const autoSuggestDataMapper = (data: SearchSuggestion[]) => {
    const suggestions:Suggestion[] = [];
    data.forEach(suggestion => {
        suggestions.push({
            url: suggestion.value
        })
    });

    return suggestions;
}

export  {
    autoSuggestDataMapper
}