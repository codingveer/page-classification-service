import { Section } from "@constructor-io/constructorio-node/src/types";
import { SearchSuggestion, Suggestion } from "./autoSuggest.type";

const autoSuggestDataMapper = (data: Section) => {
    const suggestions:Suggestion[] = [];
    data.forEach(suggestion => {
        suggestions.push({
            url: suggestion.value || ''
        })
    });

    return suggestions;
}

export  {
    autoSuggestDataMapper
}