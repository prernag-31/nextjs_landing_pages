import { comparisonUniversities } from "../../contracts/comparison.mjs";
import { validateLead } from "./lead-validation.mjs";
export function validateComparison(data) {
  let selected;
  try { selected = JSON.parse(data.selected_universities); } catch { throw Error("Choose valid universities."); }
  if (!Array.isArray(selected) || !selected.length || selected.length > 12 ||
      selected.some(v => !comparisonUniversities.includes(v))) throw Error("Choose valid universities.");
  const other = String(data.other_universities || "").trim();
  if (other.length > 500 || /[<>\x00-\x1f]/.test(other) || (selected.includes("Other") && !other)) throw Error("Enter valid other university names.");
  const universities = [...new Set(selected)].map(v => v === "Other" ? other : v).join(", ");
  if (universities.length > 1000) throw Error("University selection is too long.");
  const lead = validateLead({ ...data, name: data.full_name,
    university: "Symbiosis School For Online And Digital Learning",
    program: "Online MBA Degree Programme", fld_message: `Compare your University is : ${universities}`,
    comparison_message: `Compare your University is : ${universities}`,
    utm_subsource: data.utm_term || "",
    selected_universities: JSON.stringify([...new Set(selected)]) }, "popup");
  lead.fname = lead.name;
  lead.lname = "";
  lead.fld_fname = lead.name;
  lead.fld_lname = "";
  lead.fld_graduate_marks = data.graduate || data.graduated_status || "";
  return lead;
}
