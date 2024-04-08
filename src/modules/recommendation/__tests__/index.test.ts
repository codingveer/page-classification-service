import { type FastifyInstance } from 'fastify'
import bestsellersTests from './strategies/bestsellers.test';
import alternativeTests from './strategies/alternative.test';
import complimentaryTests from './strategies/complimentary.test';
import popularEssentialTests from './strategies/popularEssentials.test';
import errorValidationTests from './errorValidations.test';
// import queryRecommendationsTests from './queryRecommendations.test';

const recommendationTests = async (app: FastifyInstance): Promise<void> => { 
    const baseUrl = '/v2/recommendations/';

    bestsellersTests(app, baseUrl);
    alternativeTests(app, baseUrl);
    errorValidationTests(app, baseUrl);
    complimentaryTests(app, baseUrl);
    popularEssentialTests(app, baseUrl);
    //Todo: Uncomment once the query recommendation recommendations are returning right results
    // queryRecommendationsTests(app, baseUrl);
}

export default recommendationTests
