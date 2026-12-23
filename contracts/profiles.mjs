// Reviewed definitions are shared by React and server validation, never supplied by a browser.
const fields = [
  {
    name: "age",
    label: "Age",
    type: "radio",
    required: true,
    options: ["Below 21", "21-24", "25-34", "35+"],
    provider: "mx_Age",
  },
  {
    name: "academic_stream",
    label: "Academic stream",
    type: "radio",
    required: true,
    options: [
      "Commerce",
      "Science",
      "Arts",
      "Engineering",
      "Law",
      "Medical",
      "Other",
      "NA",
    ],
    provider: "mx_Education",
  },
  {
    name: "fld_education",
    label: "Highest Education",
    type: "radio",
    required: true,
    options: ["Postgraduate", "Graduate", "10th/12th/Diploma"],
    provider: "mx_Message",
  },
];
export const profileSchemas = {
  standard: { id: "standard", version: 1, fields },
  "education-only": {
    id: "education-only",
    version: 1,
    fields: fields.filter((f) => f.name === "fld_education"),
  },
};
export function profileSchema(id = "standard") {
  if (!Object.hasOwn(profileSchemas, id))
    throw Error("Unknown profile preset.");
  return profileSchemas[id];
}
