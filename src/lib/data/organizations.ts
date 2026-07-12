import type { Organization } from "../types";

export const organizations: Organization[] = [
  { id: "org-etenders", name: "National Treasury (eTenders)", kind: "government", province: "NATIONAL" },
  { id: "org-city-jhb", name: "City of Johannesburg", kind: "municipality", province: "GT" },
  { id: "org-city-tshwane", name: "City of Tshwane", kind: "municipality", province: "GT" },
  { id: "org-city-ekurhuleni", name: "City of Ekurhuleni", kind: "municipality", province: "GT" },
  { id: "org-city-cpt", name: "City of Cape Town", kind: "municipality", province: "WC" },
  { id: "org-city-durban", name: "eThekwini Municipality", kind: "municipality", province: "KZN" },
  { id: "org-nmbay", name: "Nelson Mandela Bay Municipality", kind: "municipality", province: "EC" },
  { id: "org-mangaung", name: "Mangaung Metropolitan Municipality", kind: "municipality", province: "FS" },
  { id: "org-buffalo", name: "Buffalo City Metropolitan Municipality", kind: "municipality", province: "EC" },
  { id: "org-polokwane", name: "Polokwane Municipality", kind: "municipality", province: "LP" },
  { id: "org-eskom", name: "Eskom Holdings SOC Ltd", kind: "soe", province: "NATIONAL" },
  { id: "org-transnet", name: "Transnet SOC Ltd", kind: "soe", province: "NATIONAL" },
  { id: "org-prasa", name: "Passenger Rail Agency of South Africa", kind: "soe", province: "NATIONAL" },
  { id: "org-denel", name: "Denel SOC Ltd", kind: "soe", province: "GT" },
  { id: "org-sanral", name: "South African National Roads Agency", kind: "soe", province: "NATIONAL" },
  { id: "org-sabc", name: "South African Broadcasting Corporation", kind: "soe", province: "GT" },
  { id: "org-sars", name: "South African Revenue Service", kind: "government", province: "NATIONAL" },
  { id: "org-dpsa", name: "Department of Public Service & Administration", kind: "government", province: "GT" },
  { id: "org-dwyps", name: "Dept of Women, Youth & Persons with Disabilities", kind: "government", province: "GT" },
  { id: "org-doh-wc", name: "Western Cape Department of Health", kind: "government", province: "WC" },
  { id: "org-doe-kzn", name: "KwaZulu-Natal Department of Education", kind: "government", province: "KZN" },
  { id: "org-wits", name: "University of the Witwatersrand", kind: "university", province: "GT" },
  { id: "org-uct", name: "University of Cape Town", kind: "university", province: "WC" },
  { id: "org-ukzn", name: "University of KwaZulu-Natal", kind: "university", province: "KZN" },
  { id: "org-up", name: "University of Pretoria", kind: "university", province: "GT" },
  { id: "org-stellenbosch", name: "Stellenbosch University", kind: "university", province: "WC" },
  { id: "org-uj", name: "University of Johannesburg", kind: "university", province: "GT" },
  { id: "org-nwu", name: "North-West University", kind: "university", province: "NW" },
  { id: "org-mtn", name: "MTN Group (ESD)", kind: "private", province: "GT" },
  { id: "org-sasol", name: "Sasol Limited (Procurement)", kind: "private", province: "MP" },
];

export const getOrganization = (id: string) =>
  organizations.find((o) => o.id === id);
