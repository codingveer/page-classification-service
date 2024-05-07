import { Section } from "@constructor-io/constructorio-node/src/types";
import { Suggestion } from "./autoSuggest.type";

const autoSuggestDataMapper = (data: Section) => {
    const suggestions:Suggestion[] = [];
    data.forEach(suggestion => {
        const formattedValue = capitalizeSentence(suggestion.value)
        suggestions.push({
            url: formattedValue || ''
        })
    });

    return suggestions;
}

const capitalizeSentence = (sentence: string) => {
    return sentence.replace(/\b\w/g, function(match) {
        return match.toUpperCase();
    });
}

export  {
    autoSuggestDataMapper,
    capitalizeSentence
}