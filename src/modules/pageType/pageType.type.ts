import { ObjectId } from "mongodb";

export interface QueryType {
    site: string;
    request_url: string;
    apikey?: string;
    skip_cache?: string;
}


type paramsTypeItem_ID = {
    _id : ObjectId
}

export type paramsTypeItem =
  | (paramsTypeItem_ID & {
      id: number;
      value: string;
      type: string;
      key: string;
      //   cylinder: string;
      //   liter: string;
      sku?: never;
      p_id?: never;
  })
  | (paramsTypeItem_ID & {
      sku: string;
      p_id: string;
      id?: never;
      value?: never;
      type?: never;
      key?: never;
      //   cylinder?: never;
      //   liter?: never;
  })