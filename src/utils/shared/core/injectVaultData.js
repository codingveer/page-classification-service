import fs from 'fs';
import { assign, map } from 'lodash';

const VAULT_PREFIX = 'VAULT';

export const injectVaultData = () => {
  const { VAULT_FILE_PATH } = process.env;

  try {
    const fileContent = fs.readFileSync(VAULT_FILE_PATH, 'utf-8');
    const content = JSON.parse(fileContent);

    map(content, (value, key) => {
      assign(process.env, { [`${VAULT_PREFIX}_${key}`]: value });
    });
  } catch (error) {
    console.error('ERROR::VAULT:- Error while reading vault file');
  }
};
