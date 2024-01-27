import { AutoSuggestConstructorResponse, Suggestion } from "../types/autoSuggestTypes";

const autoSuggestDataMapper = (data: AutoSuggestConstructorResponse) => {
    const suggestions:Suggestion[] = [];
    data.sections["Search Suggestions"].forEach(suggestion => {
        suggestions.push({
            url: suggestion.value
        })
    });

    return suggestions;
}

export default autoSuggestDataMapper;