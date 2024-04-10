const constants = {
    bestsellers: {
        pod: 'home_bestsellers',
        strategy: 'bestsellers'
    },
    pdpAlternative: {
        pod: 'item_page_2',
        strategy: 'alternative_items',
        itemId: 4630301
    },
    pdpComplimentary: {
        pod: 'pdp_2_comp',
        strategy: 'complementary_items',
        itemId: 4630301
    },
    filteredEssentials: {
        pod: 'search_page_1',
        strategy: 'filtered_items',
        part: 'Mirror',
    },
    queryRecommendations: {
        pod: 'nomatch_1_query',
        strategy: 'query_recommendations',
        term: 'miror'
    }
}

export default constants