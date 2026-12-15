export const dashboardCategories = [
  "Total Users",
  "Total Vendors",
  "Total Bookings",
  "Total Revenue",
  "Active Events",
  "Active Offers",
  "Reports & Analytics",
];

export function dateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return new Intl.DateTimeFormat("en", { month: "short", day: "2-digit" }).format(date);
}

export function futureDateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return new Intl.DateTimeFormat("en", { month: "short", day: "2-digit" }).format(date);
}

export const userRecords = [
  { name: "U-00128", detail: "Aarav Kumar · Chennai", status: "Active", value: dateOffset(0) },
  { name: "U-00127", detail: "Mira Shah · Coimbatore", status: "Active", value: dateOffset(1) },
  { name: "U-00126", detail: "Dev Patel · Bengaluru", status: "Pending", value: dateOffset(2) },
  { name: "U-00125", detail: "Anika Rao · Chennai", status: "Active", value: dateOffset(3) },
  { name: "U-00124", detail: "Ishan Das · Madurai", status: "Inactive", value: dateOffset(4) },
];

export const vendorRecords = [
  { name: "Green Leaf Catering", detail: "Catering · Chennai", status: "Active", value: "₹42,500" },
  { name: "Lotus Event Decor", detail: "Decor · Coimbatore", status: "Active", value: "₹31,800" },
  { name: "Frame House Studio", detail: "Photography · Bengaluru", status: "Pending", value: "₹27,600" },
  { name: "Harbor View Venues", detail: "Venues · Chennai", status: "Active", value: "₹61,000" },
  { name: "Blue Note Events", detail: "Music & DJ · Madurai", status: "Review", value: "₹19,400" },
];

export const bookingRecords = [
  { name: "CS-0128", detail: `Green Leaf Catering · ${futureDateOffset(2)}`, status: "Confirmed", value: "₹4,200" },
  { name: "CS-0127", detail: `Harbor View Venues · ${futureDateOffset(3)}`, status: "Pending", value: "₹12,500" },
  { name: "CS-0126", detail: `Frame House Studio · ${futureDateOffset(4)}`, status: "Completed", value: "₹6,800" },
  { name: "CS-0125", detail: `Lotus Event Decor · ${futureDateOffset(6)}`, status: "Confirmed", value: "₹9,100" },
  { name: "CS-0124", detail: `Blue Note Events · ${futureDateOffset(8)}`, status: "Cancelled", value: "₹3,500" },
];

export const managementRecords = {
  users: userRecords,
  vendors: vendorRecords,
  bookings: bookingRecords,
};
