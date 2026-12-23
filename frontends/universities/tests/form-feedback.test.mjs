import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateLead, showFormFeedback} from '../lib/form-feedback.mjs';

test('lead validation identifies the field without reference IDs and accepts existing payload shape', () => {
  const data = {name:'Test User',email:'test@example.invalid',phone:'9876543210',terms:'yes'};
  assert.equal(validateLead(data), null);
  for (const [key,value,field] of [['name','','name'],['email','bad','email'],['phone','letters','phone'],['terms','no','terms']]) {
    const result = validateLead({...data,[key]:value});
    assert.equal(result.field, field);
    assert.doesNotMatch(result.message,/Reference:/);
  }
});

test('feedback belongs to the active cloned form and uses text, not HTML', () => {
  const node = {dataset:{},setAttribute(){}};
  let appended;
  const form = {querySelector:()=>null,querySelectorAll:()=>[],ownerDocument:{createElement:()=>node},append:value=>{appended=value;}};
  showFormFeedback(form, '<script>untrusted</script>');
  assert.equal(appended,node);
  assert.equal(node.textContent,'<script>untrusted</script>');
  assert.equal(node.hidden,false);
  showFormFeedback({...form,querySelector:()=>node}, '');
  assert.equal(node.hidden,true);
});


test('rejects short, long and invalid Indian mobile numbers before a request', () => {
  const data = {name:'Test User',email:'test@example.invalid',terms:'yes'};
  for (const phone of ['8097','8097942','809794237','80979423711','1234567890','80979abc71']) {
    assert.equal(validateLead({...data,phone}).field, 'phone');
  }
  assert.equal(validateLead({...data,phone:'8097942371'}), null);
});

test('mobile feedback sits outside dial-code widget and remains linked to the input', () => {
  const feedback = {dataset:{},setAttribute(){}};
  let placement, focused = false;
  const wrapper = {insertAdjacentElement:(position,node)=>{placement={position,node};}};
  const attributes = {};
  const input = {dataset:{},setAttribute:(key,value)=>{attributes[key]=value;},getAttribute:key=>attributes[key],closest:selector=>selector==='.iti'?wrapper:null,focus:()=>{focused=true;}};
  const form = {querySelector:selector=>selector==='[data-inline-feedback]'?null:input,querySelectorAll:()=>[],ownerDocument:{createElement:()=>feedback},append(){}};
  showFormFeedback(form,'Please enter a valid 10-digit mobile number.','phone');
  assert.equal(placement.node,feedback);
  assert.equal(placement.position,'afterend');
  assert.equal(attributes['aria-describedby'],feedback.id);
  assert.equal(attributes['aria-invalid'],'true');
  assert.equal(focused,true);
});
test('consent feedback is placed below the whole checkbox-label row',()=>{
  const feedback={dataset:{},setAttribute(){}};let placement;
  const row={insertAdjacentElement:(where,node)=>{placement={where,node};}};
  const attrs={};
  const input={dataset:{},parentElement:row,closest:()=>null,setAttribute:(k,v)=>attrs[k]=v,getAttribute:k=>attrs[k],focus(){}};
  const form={querySelector:s=>s==='[data-inline-feedback]'?null:input,querySelectorAll:()=>[],ownerDocument:{createElement:()=>feedback},append(){}};
  showFormFeedback(form,'Please accept the terms and conditions.','terms');
  assert.equal(placement.where,'afterend');assert.equal(placement.node,feedback);
  assert.equal(attrs['aria-describedby'],feedback.id);
});
