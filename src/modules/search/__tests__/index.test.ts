import { type FastifyInstance } from 'fastify'
import basicTest from './basicSearch.test';
import searchSize from './searchSize.test';
import pageNumberSearch from './pageNumberSearch.test';

const searchTests = async (app: FastifyInstance): Promise<void> => { 
    const baseUrl = '/esearch';

    basicTest(app, baseUrl);
    searchSize(app, baseUrl);
    pageNumberSearch(app, baseUrl);
}

export default searchTests
