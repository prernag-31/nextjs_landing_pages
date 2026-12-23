import {test} from 'node:test';import assert from 'node:assert/strict';
import {visitorMessage,visitorMessages} from '../../shared/visitor-messages.mjs';
test('visitor messages retain useful validation but hide identifiers and infrastructure details',()=>{
 for(const s of ['Please enter your name.','Please enter a valid email address.','Please enter a valid 10-digit mobile number.','Please accept the terms and conditions.','Choose a valid relationship.'])assert.equal(visitorMessage(s),s);
 for(const s of ['Forbidden. Reference: 11111111-1111-4111-8111-111111111111','CRM_PROFILE_FAILED','POSTGRES_UNAVAILABLE','TypeError: private http://example.invalid/path','Backend password schema error','API provider failure']){
  assert.doesNotMatch(visitorMessage(s),/Reference|11111111|CRM_|POSTGRES_|TypeError|http|backend|provider|schema|password|\bAPI\b/i);
 }
 assert.equal(visitorMessage('Details saved; provider delivery needs review. Do not resubmit. Reference: 11111111-1111-4111-8111-111111111111'),visitorMessages.saved);
 assert.equal(visitorMessage('OTP expired or invalid.'),'That code is invalid or has expired. Please check it or request a new code.');
 assert.equal(visitorMessage('The submission service is waking up.'),visitorMessages.preparing);
 assert.equal(visitorMessage('Submissions for this page are not configured yet.'),visitorMessages.unavailable);
});
