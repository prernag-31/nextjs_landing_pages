import {test} from 'node:test';
import assert from 'node:assert/strict';
import {lsqPayload} from '../src/providers/lead-mapping.mjs';
import {validateComparison} from '../src/comparison.mjs';
import {comparisonUniversities} from '../../contracts/comparison.mjs';
const data={full_name:'Example Learner',phone:'9876543210',email:'example@example.invalid',terms:'yes',program:'Online MBA',page_url:'https://example.invalid/onlinembadegree/mba/nonotp',selected_universities:JSON.stringify(['Amity University','Bharati Vidyapeeth'])};
test('comparison selections retain source multi-university logic without weakening consent or validation',()=>{
 const lead=validateComparison(data);assert.equal(lead.university,'Symbiosis School For Online And Digital Learning');assert.equal(lead.program,'Online MBA Degree Programme');assert.equal(lead.fld_message,'Compare your University is : Amity University, Bharati Vidyapeeth');
 assert.equal(lead.fld_fname,'Example Learner');assert.equal(lead.lname,''); const mapped=Object.fromEntries(lsqPayload(lead).map(x=>[x.Attribute,x.Value])); assert.equal(mapped.mx_University,lead.university);assert.equal(mapped.mx_Product,lead.program);assert.equal(mapped.mx_Message,lead.fld_message);assert.equal(mapped.FirstName,'Example Learner');assert.equal(mapped.mx_Eligibility_Check_2,undefined);assert.equal(mapped.mx_OTP_Verified,'No');
 const other=validateComparison({...data,selected_universities:'["Other"]',other_universities:'Example Institute'});assert.equal(other.fld_message,'Compare your University is : Example Institute');
 for(const patch of [{terms:'no'},{selected_universities:'[]'},{selected_universities:'["Unknown"]'},{selected_universities:'["Other"]'},{selected_universities:'{}'},{phone:'bad'},{email:'bad'}])assert.throws(()=>validateComparison({...data,...patch}));
});

test('each approved university keeps the original fixed CRM product and comparison message',()=>{
 for(const university of comparisonUniversities.filter(u=>u!=='Other')){
  const lead=validateComparison({...data,selected_universities:JSON.stringify([university]),utm_keyword:'keyword',utm_adgroup:'group',utm_term:'term'});
  const map=Object.fromEntries(lsqPayload(lead).map(x=>[x.Attribute,x.Value]));
  assert.equal(map.mx_Message,`Compare your University is : ${university}`);
  assert.equal(map.mx_University,'Symbiosis School For Online And Digital Learning');
  assert.equal(map.mx_Product,'Online MBA Degree Programme');
  assert.equal(map.mx_Source_Keyword,'keyword');assert.equal(map.mx_Source_Adgroup,'group');assert.equal(map.mx_SubSource,'term');
  assert.equal(lead.utm_subsource,'term');
 }
});
