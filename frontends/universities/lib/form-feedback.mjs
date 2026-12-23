const selectors = {
  name: '[data-apply-field="firstName"], [name="name"], #popup-name, #firstName',
  email: '[data-apply-field="email"], [name="email"], input[type="email"]',
  phone: '[data-apply-field="phone"], [name="phone"], input[type="tel"]',
  terms: '[data-apply-field="terms"], [name="terms"], input[type="checkbox"]',
};

export function validateLead(data) {
  if (!data.name?.trim()) return {field: 'name', message: 'Please enter your name.'};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || '')) return {field: 'email', message: 'Please enter a valid email address.'};
  if (!/^[6-9]\d{9}$/.test(data.phone || '')) return {field: 'phone', message: 'Please enter a valid 10-digit mobile number.'};
  if (data.terms !== 'yes') return {field: 'terms', message: 'Please accept the terms and conditions.'};
  return null;
}

// Scoped to the submitting form, including forms cloned by the original popup script.
// Text-only DOM updates preserve original fields, values and provider contracts.
export function showFormFeedback(form, message, field = null, error = true) {
  if (!form?.querySelector) return;
  for (const input of form.querySelectorAll('[data-inline-invalid]')) {
    input.removeAttribute('aria-invalid');
    const ids = (input.getAttribute('aria-describedby') || '').split(' ').filter(id => id !== input.dataset.inlineInvalid);
    if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
    else input.removeAttribute('aria-describedby');
    delete input.dataset.inlineInvalid;
  }
  let feedback = form.querySelector('[data-inline-feedback]');
  if (!feedback) {
    feedback = form.ownerDocument.createElement('p');
    feedback.dataset.inlineFeedback = '';
    feedback.className = 'university-form-feedback';
    feedback.id = `form-feedback-${++showFormFeedback.sequence}`;
    form.append(feedback);
  }
  feedback.textContent = message;
  feedback.hidden = !message;
  feedback.setAttribute('role', error ? 'alert' : 'status');
  // Backend validation remains authoritative; associate its familiar field errors.
  const resolvedField = field || (/name/i.test(message) ? 'name' : /email/i.test(message) ? 'email' : /phone|mobile/i.test(message) ? 'phone' : /terms|consent/i.test(message) ? 'terms' : null);
  const input = error && resolvedField && form.querySelector(selectors[resolvedField]);
  if (input) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', `${input.getAttribute('aria-describedby') || ''} ${feedback.id}`.trim());
    input.dataset.inlineInvalid = feedback.id;
    // The dial-code widget owns the input wrapper; feedback must sit outside it.
    const anchor = resolvedField === 'terms'
      ? input.closest?.('label') || (input.parentElement!==form && input.parentElement) || input
      : input.closest?.('.iti') || input;
    anchor.insertAdjacentElement('afterend', feedback);
    input.focus();
  }
}
showFormFeedback.sequence = 0;
