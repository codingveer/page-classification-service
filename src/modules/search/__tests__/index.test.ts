import { type FastifyInstance } from 'fastify'
import basicTest from './basicSearch.test';
import searchSize from './searchSize.test';
import pageNumberSearch from './pageNumberSearch.test';
import refinements from './refinements.test';
import exceptionCases from './exceptionCases.test';
import skuTitle from './skuTitle.test';
import skuSearch from './sku.test';
import productUri from './productUri.test';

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
}

export default searchTests
