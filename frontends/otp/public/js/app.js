const careerSwiper = new Swiper(".career-swiper", {
  slidesPerView: 1,
  spaceBetween: 12,
  navigation: {
    nextEl: ".career-next",
    prevEl: ".career-prev",
  },
  breakpoints: {
    640: {
      slidesPerView: 2,
      spaceBetween: 20,
    },
    768: {
      slidesPerView: 3,
      spaceBetween: 24,
    },
    1024: {
      slidesPerView: 4,
      spaceBetween: 24,
    },
  },
});

// function toggleAccordion(index) {
//   const content = document.getElementById(`content-${index}`);
//   const icon = document.getElementById(`icon-${index}`);
//   const button = document.querySelector(`button[data-accordion="${index}"]`);
//   console.log(button);

//   // SVG for Minus icon
//   const minusSVG = `
//                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" class="w-4 h-4 text-white">
//                     <path d="M3.75 7.25a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Z" />
//                 </svg>
//                 `;

//   // SVG for Plus icon
//   const plusSVG = `
//                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" class="w-4 h-4">
//                     <path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" />
//                 </svg>
//                 `;

//   // Toggle the content's max-height for smooth opening and closing
//   if (content.style.maxHeight && content.style.maxHeight !== "0px") {
//     content.style.maxHeight = "0";
//     icon.innerHTML = plusSVG;
//     button.classList.remove("bg-[#B60649]");
//     button.classList.remove("text-white");
//     button.classList.add("bg-white");
//     button.classList.add("text-black");
//   } else {
//     content.style.maxHeight = content.scrollHeight + "px";
//     icon.innerHTML = minusSVG;
//     button.classList.remove("bg-white");
//     button.classList.add("bg-[#B60649]");
//     button.classList.remove("text-black");
//     button.classList.add("text-white");
//   }
// }

function toggleAccordion(index) {
  const content = document.getElementById(`content-${index}`);
  const icon = document.getElementById(`icon-${index}`);
  const button = document.querySelector(`button[data-accordion="${index}"]`);

  // SVG Icons
  const minusSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" class="w-4 h-4 text-white">
      <path d="M3.75 7.25a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Z" />
    </svg>`;
  const plusSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" class="w-4 h-4">
      <path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" />
    </svg>`;

  // 🔐 Close all other accordions
  document.querySelectorAll("[id^='content-']").forEach((el) => {
    if (el.id !== `content-${index}`) {
      el.style.maxHeight = "0";
      const otherIndex = el.id.split("-")[1];
      document.getElementById(`icon-${otherIndex}`).innerHTML = plusSVG;

      const otherBtn = document.querySelector(`button[data-accordion="${otherIndex}"]`);
      otherBtn.classList.remove("bg-[#B60649]", "text-white");
      otherBtn.classList.add("bg-white", "text-black");
    }
  });

  // 🟢 Toggle the clicked accordion
  if (content.style.maxHeight && content.style.maxHeight !== "0px") {
    content.style.maxHeight = "0";
    icon.innerHTML = plusSVG;
    button.classList.remove("bg-[#B60649]", "text-white");
    button.classList.add("bg-white", "text-black");
  } else {
    content.style.maxHeight = content.scrollHeight + "px";
    icon.innerHTML = minusSVG;
    button.classList.remove("bg-white", "text-black");
    button.classList.add("bg-[#B60649]", "text-white");
  }
}


// function toggleFaqAccordion(index) {
//   const content = document.getElementById(`faq-content-${index}`);
//   const icon = document.getElementById(`faq-icon-${index}`);

//   // SVG for Minus icon
//   const minusSVG = `
//                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" class="w-4 h-4">
//                     <path d="M3.75 7.25a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Z" />
//                 </svg>
//                 `;

//   // SVG for Plus icon
//   const plusSVG = `
//                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" class="w-4 h-4">
//                     <path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" />
//                 </svg>
//                 `;

//   // Toggle the content's max-height for smooth opening and closing
//   if (content.style.maxHeight && content.style.maxHeight !== "0px") {
//     content.style.maxHeight = "0";
//     content.classList.remove("mt-2", "pt-4", "border-t", "border-gray-300");
//     icon.innerHTML = plusSVG;
//   } else {
//     content.classList.add("mt-2", "pt-4", "border-t", "border-gray-300");
//     content.style.maxHeight = content.scrollHeight + "px";
//     icon.innerHTML = minusSVG;
//   }
// }

function toggleFaqAccordion(index) {
  const content = document.getElementById(`faq-content-${index}`);
  const icon = document.getElementById(`faq-icon-${index}`);

  const minusSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" class="w-4 h-4">
      <path d="M3.75 7.25a.75.75 0 0 0 0 1.5h8.5a.75.75 0 0 0 0-1.5h-8.5Z" />
    </svg>`;

  const plusSVG = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="currentColor" class="w-4 h-4">
      <path d="M8.75 3.75a.75.75 0 0 0-1.5 0v3.5h-3.5a.75.75 0 0 0 0 1.5h3.5v3.5a.75.75 0 0 0 1.5 0v-3.5h3.5a.75.75 0 0 0 0-1.5h-3.5v-3.5Z" />
    </svg>`;

  // 🔐 Close all other accordions
  document.querySelectorAll("[id^='faq-content-']").forEach((el) => {
    if (el.id !== `faq-content-${index}`) {
      el.style.maxHeight = "0";
      el.classList.remove("mt-2", "pt-4", "border-t", "border-gray-300");

      const otherIndex = el.id.split("-")[2];
      document.getElementById(`faq-icon-${otherIndex}`).innerHTML = plusSVG;
    }
  });

  // 🟢 Toggle current accordion
  if (content.style.maxHeight && content.style.maxHeight !== "0px") {
    content.style.maxHeight = "0";
    content.classList.remove("mt-2", "pt-4", "border-t", "border-gray-300");
    icon.innerHTML = plusSVG;
  } else {
    const priorTransition = content.style.transition;
    content.style.transition = "none";
    content.classList.add("mt-2", "pt-4", "border-t", "border-gray-300");
    const box = getComputedStyle(content);
    const expandedHeight = Math.ceil(content.scrollHeight + parseFloat(box.borderTopWidth || 0) + parseFloat(box.borderBottomWidth || 0));
    content.style.transition = priorTransition;
    content.style.maxHeight = expandedHeight + "px";
    icon.innerHTML = minusSVG;
  }
}
