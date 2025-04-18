import { FastifyRequest } from "fastify";
import connectToDatabase from "../../database";
import { QueryType } from "./fitment.type";

const fitmentsHandler = async (req: FastifyRequest<{ Querystring: QueryType }>, pageData?: any) => {
    await connectToDatabase();

}

export default fitmentsHandler;