function pushDataLayer(email, phone) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'form_submission',
    Email: email,
    Phone: phone
  });
}

// form

window.mbaReady(() => {
  const phoneInputField = document.querySelector("#main-form #mobile");

  const phoneInput = window.intlTelInput(phoneInputField, {
    utilsScript:
      "/vendor/utils.js",
    initialCountry: "in",
    separateDialCode: true,
  });

  // Block non-digits and enforce max 10 characters
  phoneInputField.addEventListener("keydown", function (e) {
    const allowedKeys = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"];
    if (allowedKeys.includes(e.key)) return;
    if (!/^\d$/.test(e.key)) { e.preventDefault(); return; }
    if (this.value.length >= 10) { e.preventDefault(); }
  });

  phoneInputField.addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "").slice(0, 10);
  });

  // --- Popup intlTelInput ---
  const popupPhoneField = document.querySelector("#popup-form #popup-mobile");
  window.popupPhoneInput = window.intlTelInput(popupPhoneField, {
    utilsScript:
      "/vendor/utils.js",
    initialCountry: "in",
    separateDialCode: true,
  });

  popupPhoneField.addEventListener("keydown", function (e) {
    const allowedKeys = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"];
    if (allowedKeys.includes(e.key)) return;
    if (!/^\d$/.test(e.key)) { e.preventDefault(); return; }
    if (this.value.length >= 10) { e.preventDefault(); }
  });

  popupPhoneField.addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, "").slice(0, 10);
  });

});


document.querySelectorAll(".scroll-to-form, a[href='#form']").forEach((btn) => {
  btn.addEventListener("click", function (e) {
    e.preventDefault();
    e.stopPropagation();
    openPopup(true);
  });
});

function openPopup(showForm = false) {
  document.getElementById("scholarship-offer").classList.toggle("hidden", showForm);
  document.getElementById("scholarship-form-panel").classList.toggle("hidden", !showForm);
  document.getElementById("popup-jaro-logo").classList.toggle("hidden", showForm);
  document.getElementById("popup-form-body").classList.remove("hidden");
  document.getElementById("popup-otp-form-body").classList.add("hidden");
  document.getElementById("popup-not-eligible-body").classList.add("hidden");
  document.getElementById("popup-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  if (showForm) document.getElementById("popup-first-name").focus();
}

function closePopup() {
  document.getElementById("popup-modal").classList.add("hidden");
  document.body.style.overflow = "";
}

document.getElementById("popup-close").addEventListener("click", closePopup);

window.mbaLoaded(() => openPopup(true));

document.getElementById("takeScholarshipTest").addEventListener("click", function () {
  document.getElementById("scholarship-offer").classList.add("hidden");
  document.getElementById("scholarship-form-panel").classList.remove("hidden");
  document.getElementById("popup-jaro-logo").classList.add("hidden");
  document.getElementById("popup-first-name").focus();
});

let leadFormStarted = false;
let timedPopupIds = [];
let timedPopupsStarted = false;

function startTimedPopups() {
  if (timedPopupsStarted || leadFormStarted) return;

  timedPopupsStarted = true;
  timedPopupIds = [30, 60, 90, 120].map((seconds) =>
    setTimeout(() => {
      const popup = document.getElementById("popup-modal");
      if (!leadFormStarted && popup.classList.contains("hidden")) {
        openPopup();
      }
    }, seconds * 1000)
  );
}

function stopTimedPopups() {
  leadFormStarted = true;
  timedPopupIds.forEach(clearTimeout);
}

["main-form", "popup-form"].forEach((formId) => {
  document.getElementById(formId).addEventListener("input", stopTimedPopups);
  document.getElementById(formId).addEventListener("change", stopTimedPopups);
});


//form
document
  .getElementById("main-form")
  .addEventListener("submit", async function (e) {
    e.preventDefault();
    const errorContainer = document.getElementById("error-container");
    errorContainer.classList.add("hidden");
    errorContainer.innerHTML = "";

    let firstName = document.getElementById("first-name").value.trim();
    let lastName = document.getElementById("last-name").value.trim();
    let email = document.getElementById("email").value.trim();
    let mobile = document.getElementById("mobile").value.trim();
    let educationLevel = document.getElementById("education-level").value;
    let terms = document.getElementById("terms").checked;
    let csrf = document
      .querySelector('#main-form [name="csrf_token"]')
      .value.trim();
    let university = document
      .querySelector('#main-form [name="university"]')
      .value.trim();
    let program = document
      .querySelector('#main-form [name="program"]')
      .value.trim();
    let utm_source = document
      .querySelector('#main-form [name="utm_source"]')
      .value.trim();
    let utm_medium = document
      .querySelector('#main-form [name="utm_medium"]')
      .value.trim();
    let utm_content = document
      .querySelector('#main-form [name="utm_content"]')
      .value.trim();
    let utm_id = document
      .querySelector('#main-form [name="utm_id"]')
      .value.trim();
    let utm_campaign = document
      .querySelector('#main-form [name="utm_campaign"]')
      .value.trim();
    let utm_keyword = document
      .querySelector('#main-form [name="utm_keyword"]')
      .value.trim();
    let utm_term = document
      .querySelector('#main-form [name="utm_term"]')
      .value.trim();
    let utm_adgroup = document
      .querySelector('#main-form [name="utm_adgroup"]')
      .value.trim();
    let gclid = document
      .querySelector('#main-form [name="gclid"]')
      .value.trim();
    let page_url = document
      .querySelector('#main-form [name="page_url"]')
      .value.trim();

    // Clear inline errors
    ["first-name", "last-name", "email", "mobile", "education-level"].forEach((id) => {
      const el = document.getElementById(id + "-error");
      if (el) { el.textContent = ""; el.classList.add("hidden"); }
    });

    function showFieldError(fieldId, message) {
      const el = document.getElementById(fieldId + "-error");
      if (el) { el.textContent = message; el.classList.remove("hidden"); }
    }

    // Validate using validation.js functions
    // Validate one field at a time in the order shown in the form.
    const firstNameErr = validateName(firstName, "First Name");
    if (firstNameErr) { showFieldError("first-name", firstNameErr); return; }
    const lastNameErr = validateName(lastName, "Last Name");
    if (lastNameErr) { showFieldError("last-name", lastNameErr); return; }
    const emailErr = validateEmail(email);
    if (emailErr) { showFieldError("email", emailErr); return; }
    const mobileErr = validateMobile(mobile);
    if (mobileErr) { showFieldError("mobile", mobileErr); return; }
    if (educationLevel === "") {
      showFieldError("education-level", "Please select your education level.");
      return;
    }
    if (!terms) {
      showError("You must agree to the Terms and Conditions.");
      return;
    }

      if (terms) {
        terms_data = "yes";
      } else {
        terms_data = "";
      }

      let data = {
        csrf_token: csrf,
        fname: firstName,
        lname: lastName,
        email: email,
        phone: mobile,
        work_experience: "",
        location: "",
        education_level: educationLevel,
        language: "",
        graduate: "",
        terms: terms_data,
        university: university,
        program: program,
        utm_source: utm_source,
        utm_medium: utm_medium,
        utm_content: utm_content,
        utm_id: utm_id,
        utm_campaign: utm_campaign,
        utm_keyword: utm_keyword,
        utm_term: utm_term,
        utm_adgroup: utm_adgroup,
        gclid: gclid,
        page_url: page_url,
      };

      let fetchRes = await fetch("./process/enquiry-form-submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify(data),
      });

      let response = await fetchRes.json();

      if (response.status) {
        stopTimedPopups();
        // SECURITY FIX: OWASP ZAP - DOM XSS: render response messages as text to prevent markup execution.
        document.querySelector(".otp-text").textContent = response.message;
        document.querySelector("#main-form-body").style.display = "none";
        document.getElementById("otp-form-body").style.display = "block";
      } else {
        showError(response.message);
        return;
      }

    // If everything passes
    errorContainer.classList.add("hidden");

    // Error function
    function showError(message) {
      // SECURITY FIX: OWASP ZAP - DOM XSS: render error messages as text to prevent HTML execution.
      errorContainer.textContent = message;
      errorContainer.classList.remove("hidden");
      setTimeout(() => {
        errorContainer.classList.add("hidden");
      }, 3500);
    }
  });

//otp

document
  .getElementById("otp-form")
  .addEventListener("submit", async function (e) {
    e.preventDefault();
    const otpError = document.getElementById("otp-error");
    let otpInput = document.getElementById("otp").value.trim();
    // SECURITY FIX: OWASP ZAP - CSRF: submit the token value so protected OTP requests remain valid.
    let csrf = document.querySelector('#main-form [name="csrf_token"]').value.trim();

    otpError.classList.add("hidden");
    otpError.innerHTML = "";

    // OTP validation (6-digit numeric)
    if (!otpInput) {
      otpError.innerHTML = "OTP is required.";
      otpError.classList.remove("hidden");
      setTimeout(() => {
        otpError.classList.add("hidden");
      }, 3500);
      return;
    } else if (!/^\d{5}$/.test(otpInput)) {
      otpError.innerHTML = "Please enter a valid 5-digit OTP.";
      otpError.classList.remove("hidden");
      setTimeout(() => {
        otpError.classList.add("hidden");
      }, 3500);
      return;
    } else {
      let sendData = {
        csrf_token: csrf,
        otp: otpInput,
      };

      let fetchres = await fetch("./process/otp-check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify(sendData),
      });

      let response = await fetchres.json();
      if (response.status) {
        let c_code = document.querySelector(
          "#main-form .iti__selected-dial-code"
        ).innerHTML;
        let gclid = document
          .querySelector('#main-form [name="gclid"]')
          .value.trim();
        let email = document.querySelector("#email").value.trim();
        let phone = document.querySelector("#mobile").value.trim();
        pushDataLayer(email, phone);
        // SECURITY FIX: OWASP ZAP - URL injection: keep tracking data inside its query parameter.
        window.location.href = `./thankyou?gclid=${encodeURIComponent(gclid)}`;
      } else {
        // SECURITY FIX: OWASP ZAP - DOM XSS: keep response messages inert.
        otpError.textContent = response.message;
        otpError.classList.remove("hidden");
        setTimeout(() => {
          otpError.classList.add("hidden");
        }, 3500);
      }
    }

    // Success
  });

// --- Popup Form Submit ---
document.getElementById("popup-form").addEventListener("submit", async function (e) {
  e.preventDefault();
  const errorContainer = document.getElementById("popup-error-container");
  errorContainer.classList.add("hidden");
  errorContainer.innerHTML = "";

  let firstName = document.getElementById("popup-first-name").value.trim();
  let lastName = document.getElementById("popup-last-name").value.trim();
  let email = document.getElementById("popup-email").value.trim();
  let mobile = document.getElementById("popup-mobile").value.trim();
  let educationLevel = document.getElementById("popup-education-level").value;
  let terms = document.getElementById("popup-terms").checked;

  const form = document.getElementById("popup-form");
  let university = form.querySelector('[name="university"]').value.trim();
  let program = form.querySelector('[name="program"]').value.trim();
  let utm_source = form.querySelector('[name="utm_source"]').value.trim();
  let utm_medium = form.querySelector('[name="utm_medium"]').value.trim();
  let utm_content = form.querySelector('[name="utm_content"]').value.trim();
  let utm_id = form.querySelector('[name="utm_id"]').value.trim();
  let utm_campaign = form.querySelector('[name="utm_campaign"]').value.trim();
  let utm_keyword = form.querySelector('[name="utm_keyword"]').value.trim();
  let utm_term = form.querySelector('[name="utm_term"]').value.trim();
  let utm_adgroup = form.querySelector('[name="utm_adgroup"]').value.trim();
  let gclid = form.querySelector('[name="gclid"]').value.trim();
  let page_url = form.querySelector('[name="page_url"]').value.trim();

  // Clear inline errors
  ["popup-first-name", "popup-last-name", "popup-email", "popup-mobile", "popup-education-level"].forEach((id) => {
    const el = document.getElementById(id + "-error");
    if (el) { el.textContent = ""; el.classList.add("hidden"); }
  });

  function showFieldError(fieldId, message) {
    const el = document.getElementById(fieldId + "-error");
    if (el) { el.textContent = message; el.classList.remove("hidden"); }
  }

  function showError(message) {
    // SECURITY FIX: OWASP ZAP - DOM XSS: render error messages as text to prevent HTML execution.
    errorContainer.textContent = message;
    errorContainer.classList.remove("hidden");
    setTimeout(() => errorContainer.classList.add("hidden"), 3500);
  }

  // Validate one field at a time in the order shown in the form.
  const firstNameErr = validateName(firstName, "First Name");
  if (firstNameErr) { showFieldError("popup-first-name", firstNameErr); return; }
  const lastNameErr = validateName(lastName, "Last Name");
  if (lastNameErr) { showFieldError("popup-last-name", lastNameErr); return; }
  const emailErr = validateEmail(email);
  if (emailErr) { showFieldError("popup-email", emailErr); return; }
  const mobileErr = validateMobile(mobile);
  if (mobileErr) { showFieldError("popup-mobile", mobileErr); return; }
  if (educationLevel === "") {
    showFieldError("popup-education-level", "Please select your education level.");
    return;
  }
  if (!terms) { showError("You must agree to the Terms and Conditions."); return; }

  let data = {
    // SECURITY FIX: OWASP ZAP - CSRF: include the session token in popup lead requests.
    csrf_token: form.querySelector('[name="csrf_token"]').value.trim(),
    fname: firstName,
    lname: lastName,
    email: email,
    phone: mobile,
    work_experience: "",
    location: "",
    education_level: educationLevel,
    language: "",
    graduate: "",
    terms: terms ? "yes" : "",
    university: university,
    program: program,
    utm_source: utm_source,
    utm_medium: utm_medium,
    utm_content: utm_content,
    utm_id: utm_id,
    utm_campaign: utm_campaign,
    utm_keyword: utm_keyword,
    utm_term: utm_term,
    utm_adgroup: utm_adgroup,
    gclid: gclid,
    page_url: page_url,
  };

  let fetchRes = await fetch("./process/enquiry-form-submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
    body: JSON.stringify(data),
  });

  let response = await fetchRes.json();

  if (response.status) {
    stopTimedPopups();
    // SECURITY FIX: OWASP ZAP - DOM XSS: render response messages as text to prevent markup execution.
        document.querySelector(".popup-otp-text").textContent = response.message;
    document.getElementById("popup-form-body").classList.add("hidden");
    document.getElementById("popup-otp-form-body").classList.remove("hidden");
  } else {
    showError(response.message);
  }
});

// --- Popup OTP Submit ---
document.getElementById("popup-otp-form").addEventListener("submit", async function (e) {
  e.preventDefault();
  const otpError = document.getElementById("popup-otp-error");
  let otpInput = document.getElementById("popup-otp").value.trim();

  otpError.classList.add("hidden");
  otpError.innerHTML = "";

  if (!otpInput) {
    otpError.innerHTML = "OTP is required.";
    otpError.classList.remove("hidden");
    setTimeout(() => otpError.classList.add("hidden"), 3500);
    return;
  } else if (!/^\d{5}$/.test(otpInput)) {
    otpError.innerHTML = "Please enter a valid 5-digit OTP.";
    otpError.classList.remove("hidden");
    setTimeout(() => otpError.classList.add("hidden"), 3500);
    return;
  }

  let fetchres = await fetch("./process/otp-check", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
    // SECURITY FIX: OWASP ZAP - CSRF: include the token with popup OTP verification.
    body: JSON.stringify({ otp: otpInput, csrf_token: document.querySelector('#popup-form [name="csrf_token"]').value.trim() }),
  });

  let response = await fetchres.json();
  if (response.status) {
    let c_code = document.querySelector("#popup-form .iti__selected-dial-code").innerHTML;
    let gclid = document.querySelector('#popup-form [name="gclid"]').value.trim();
    let email = document.getElementById("popup-email").value.trim();
    let phone = document.getElementById("popup-mobile").value.trim();
    pushDataLayer(email, phone);
    // SECURITY FIX: OWASP ZAP - URL injection: keep tracking data inside its query parameter.
        window.location.href = `./thankyou?gclid=${encodeURIComponent(gclid)}`;
  } else {
    // SECURITY FIX: OWASP ZAP - DOM XSS: keep response messages inert.
        otpError.textContent = response.message;
    otpError.classList.remove("hidden");
    setTimeout(() => otpError.classList.add("hidden"), 3500);
  }
});
