import type { ColumnDef } from "./columns";

// One-click starting points for a new Space. Columns only — everything stays a
// plain flexible Space (CLAUDE.md §04: no hardcoded modules), the template just
// seeds sensible columns you can edit or delete after.
export type SpaceTemplate = {
  key: string;
  name: string; // suggested space name
  icon: string;
  label: string; // shown in the picker
  columns: ColumnDef[];
};

export const TEMPLATES: SpaceTemplate[] = [
  {
    key: "blank",
    name: "",
    icon: "",
    label: "Blank",
    columns: [],
  },
  {
    key: "fuel",
    name: "Fuel Log",
    icon: "⛽",
    label: "Fuel / Mileage log",
    columns: [
      { id: "col_fuel_date", name: "Date", type: "date" },
      { id: "col_fuel_odo", name: "Odometer (km)", type: "number" },
      { id: "col_fuel_litres", name: "Litres", type: "number" },
      { id: "col_fuel_price", name: "Price / litre", type: "currency" },
      { id: "col_fuel_total", name: "Total cost", type: "currency" },
      { id: "col_fuel_full", name: "Full tank", type: "yesno" },
      { id: "col_fuel_notes", name: "Notes", type: "text" },
    ],
  },
  {
    key: "maintenance",
    name: "Car & Bike Maintenance",
    icon: "🔧",
    label: "Vehicle maintenance",
    columns: [
      { id: "col_mnt_date", name: "Date", type: "date" },
      { id: "col_mnt_odo", name: "Odometer (km)", type: "number" },
      { id: "col_mnt_service", name: "Service", type: "text" },
      { id: "col_mnt_cost", name: "Cost", type: "currency" },
      { id: "col_mnt_next", name: "Next due", type: "date" },
      { id: "col_mnt_notes", name: "Notes", type: "richtext" },
    ],
  },
];
