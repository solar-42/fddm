// SPDX-License-Identifier: Apache-2.0
import {existsSync,readFileSync} from 'node:fs';
import {loadRecords,validateRecords} from './lib/catalog.mjs';
import {checkPublicLinks} from './lib/public-links.mjs';
import {parseJson} from './lib/json.mjs';
import {args,main} from './lib/cli.mjs';
await main(()=>{
  const a=args(['data','previous']);
  const records=loadRecords(a.data??'data');
  validateRecords(records,{previousRecords:a.previous?loadRecords(a.previous):undefined});
  checkPublicLinks(records);
  const mapping='imports/tencent-map.json';
  if(!a.data && existsSync(mapping))checkPublicLinks(Object.values(parseJson(readFileSync(mapping)).entries));
  console.log(`Validated ${records.length} public records`);
});
