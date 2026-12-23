import {test} from 'node:test';
import assert from 'node:assert/strict';
import {campaigns,resolveCampaign} from '../config/campaigns.mjs';
test('standalone BVDU deployment does not expose comparison or other university campaigns',()=>{assert.deepEqual(Object.keys(campaigns),['bvdu-otp']);for(const path of ['/onlinembadegree/mba/nonotp','/amrita/mba/otp','/bvdu/mba/nonotp'])assert.equal(resolveCampaign(path),undefined);});
