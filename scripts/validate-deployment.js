import { readFile } from 'node:fs/promises';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import YAML from 'yaml';
const schema = await (await fetch('https://render.com/schema/render.yaml.json')).json();
const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
const validate = ajv.compile(schema);
const blueprint = YAML.parse(await readFile(new URL('../render.yaml', import.meta.url), 'utf8'));
if (!validate(blueprint)) {
  console.error(validate.errors);
  process.exitCode = 1;
} else console.log('Render Blueprint passes the current official JSON schema.');
