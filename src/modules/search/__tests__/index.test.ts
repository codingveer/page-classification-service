import { type FastifyInstance } from 'fastify'
import basicTest from './basicSearch.test';
import searchSize from './searchSize.test';
import pageNumberSearch from './pageNumberSearch.test';
import refinements from './refinements.test';
import exceptionCases from './exceptionCases.test';
import skuTitle from './skuTitle.test';
import skuSearch from './sku.test';
import productUri from './productUri.test';
import mfrNumber from './mfrNumber.test';
import fuzziness from './fuzziness.test';
import exceptionRulesForRefinements from './exceptionRulesForRefinements.test';
import vehicleSearch from './vehicleSearch.test';
import fitnotes from './fitnotes.test';

const searchTests = async (app: FastifyInstance): Promise<void> => { 
    const baseUrl = '/esearch';

    basicTest(app, baseUrl);
    searchSize(app, baseUrl);
    pageNumberSearch(app, baseUrl);
    refinements(app, baseUrl);
    exceptionCases(app, baseUrl);
    skuTitle(app, baseUrl);
    skuSearch(app, baseUrl);
    productUri(app, baseUrl);
    mfrNumber(app, baseUrl);
    fuzziness(app, baseUrl);
    exceptionRulesForRefinements(app, baseUrl);
    vehicleSearch(app, baseUrl);
    fitnotes(app, baseUrl);
}

export default searchTests
