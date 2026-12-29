import { categories } from "./businesses";

export const branchOptions = [
  { value: "1", label: "1 branch / outlet" },
  { value: "2-3", label: "2–3 branches / outlets" },
  { value: "4-10", label: "4–10 branches / outlets" },
  { value: "11-25", label: "11–25 branches / outlets" },
  { value: "25+", label: "More than 25 branches / outlets" },
];

export const businessTypeOptions = categories.map(({ id, label }) => ({ value: id as string, label }));

/** Any other country works too: paste the full number starting with "+". */
export const dialCodes = [
  { id: "PK", dial: "+92", label: "Pakistan" },
  { id: "AE", dial: "+971", label: "United Arab Emirates" },
  { id: "SA", dial: "+966", label: "Saudi Arabia" },
  { id: "QA", dial: "+974", label: "Qatar" },
  { id: "KW", dial: "+965", label: "Kuwait" },
  { id: "OM", dial: "+968", label: "Oman" },
  { id: "BH", dial: "+973", label: "Bahrain" },
  { id: "GB", dial: "+44", label: "United Kingdom" },
  { id: "US", dial: "+1", label: "United States" },
  { id: "CA", dial: "+1", label: "Canada" },
  { id: "AU", dial: "+61", label: "Australia" },
  { id: "TR", dial: "+90", label: "Türkiye" },
  { id: "MY", dial: "+60", label: "Malaysia" },
];
