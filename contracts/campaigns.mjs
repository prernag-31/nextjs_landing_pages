// One public registry defines routes and policy. No secret values.
const bvduReferral = {
  counter: "12,000+ referrals made by learners",
  rewardAmount: "₹52,000",
  rewardTitle: "Refer & earn up to ₹52,000",
  rewardTerms: "On 3 successful referrals. T&C apply.",
};
const allCampaignDefinitions = {
  "comparison-direct": {
    path: "/onlinembadegree/mba/nonotp", university: "onlinembadegree",
    universityName: "Online MBA universities", program: "Online MBA",
    otpRequired: false, tokenEnv: "COMPARISON_DIRECT_API_TOKEN",
    accent: "#e65c2b", profilePreset: "standard", formSchema: "comparison",
    title: "Online MBA in India 2027 | Jaro Education",
  },
  "mba-otp": {
    path: "/amrita/mba/otp",
    university: "amrita",
    universityName: "Amrita Vishwa Vidyapeetham",
    program: "MBA(General Management)",
    otpRequired: true,
    tokenEnv: "MBA_OTP_API_TOKEN",
    accent: "#B60649",
    profilePreset: "standard",
  },
  "mba-direct": {
    path: "/amrita/mba/nonotp",
    university: "amrita",
    universityName: "Amrita Vishwa Vidyapeetham",
    program: "MBA(General Management)",
    otpRequired: false,
    tokenEnv: "MBA_DIRECT_API_TOKEN",
    accent: "#B60649",
    profilePreset: "standard",
  },
  "bvdu-otp": {
    path: "/bvdu/mba/otp",
    university: "bvdu",
    universityName: "Bharati Vidyapeeth",
    program: "MBA",
    otpRequired: true,
    tokenEnv: "BVDU_OTP_API_TOKEN",
    accent: "#F95D1D",
    profilePreset: "standard",
    formSchema: "bvdu",
    brochureUrl: "https://jaro-website.s3.ap-south-1.amazonaws.com/wp-content/uploads/2026/06/MBA-Brochure.pdf",
    referral: bvduReferral,
  },
  "bvdu-direct": {
    path: "/bvdu/mba/nonotp",
    university: "bvdu",
    universityName: "Bharati Vidyapeeth",
    program: "MBA",
    otpRequired: false,
    tokenEnv: "BVDU_DIRECT_API_TOKEN",
    accent: "#F95D1D",
    profilePreset: "standard",
    formSchema: "bvdu",
    referral: bvduReferral,
  },
};

export const campaignDefinitions = {"bvdu-otp": allCampaignDefinitions["bvdu-otp"]};
