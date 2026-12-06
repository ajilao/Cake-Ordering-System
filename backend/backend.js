"use strict";

const MIN_LEAD_DAYS = 7;          
const MAX_ADVANCE_MONTHS = 3;     
const OPEN_TIME = "08:00";        
const CLOSE_TIME = "20:00";       
const MAX_MESSAGE_LENGTH = 40;
const MAX_NOTES_LENGTH = 250;

const ALLOWED_SERVING_SIZES = ["8", "16", "24", "32", "40"];
const ALLOWED_FLAVORS = ["vanilla", "chocolate", "strawberry", "funfetti"];
const ALLOWED_COLORS = [
  "red", "orange", "yellow", "green", "blue", "purple", "white", "cream"
];
const ALLOWED_BORDER_STYLES = ["shell", "beads", "ruffle", "rope", "rosette"];
const ALLOWED_DECORATIONS = ["flowers", "balloons", "sprinkles", "custom"];

function isRealCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  const [year, month, day] = value.split("-").map(Number);
  return parsed.getUTCFullYear() === year &&
         parsed.getUTCMonth() + 1 === month &&
         parsed.getUTCDate() === day;
}

function isValidTime(value) {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function parseLocalDateTime(dateValue, timeValue = "00:00") {
  const [year, month, day] = dateValue.split("-").map(Number);
  const [hours, minutes] = timeValue.split(":").map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}

function formatForDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getEarliestPickup(orderTime = new Date()) {
  return new Date(
    orderTime.getFullYear(),
    orderTime.getMonth(),
    orderTime.getDate() + MIN_LEAD_DAYS,
    orderTime.getHours(),
    orderTime.getMinutes()
  );
}

function getLatestPickupDate(orderTime = new Date()) {
  const year = orderTime.getFullYear();
  const month = orderTime.getMonth() + MAX_ADVANCE_MONTHS;
  const lastDayOfTargetMonth = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(orderTime.getDate(), lastDayOfTargetMonth));
}

function reject(message) {
  return { success: false, message, persisted: false };
}

let demoSequence = 0;
function createDemoId() {
  demoSequence += 1;
  return `CAKE-DEMO-${Date.now()}-${demoSequence}`;
}

function processCakeOrder(order, now = new Date()) {
  if (order === null || typeof order !== "object" || Array.isArray(order)) {
    return reject("An order object is required.");
  }

  if (typeof order.customerName !== "string") {
    return reject("Customer name is required.");
  }
  const customerName = order.customerName.trim();
  if (customerName.length < 2 || customerName.length > 100) {
    return reject("Customer name must be 2 to 100 characters.");
  }

  if (typeof order.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email.trim())) {
    return reject("Enter a valid email address.");
  }
  const email = order.email.trim();

  if (typeof order.phone !== "string" ||
      !/^\(?\d{3}\)?[\s.\-]?\d{3}[\s.\-]?\d{4}$/.test(order.phone.trim())) {
    return reject("Enter a 10-digit phone number.");
  }
  const phone = order.phone.replace(/\D/g, "");

  if (!isRealCalendarDate(order.pickupDate)) {
    return reject("Enter a valid pickup date (YYYY-MM-DD).");
  }
  if (!isValidTime(order.pickupTime)) {
    return reject("Enter a valid pickup time (HH:MM).");
  }
  if (order.pickupTime < OPEN_TIME || order.pickupTime > CLOSE_TIME) {
    return reject("Pickup time must be between 8:00 AM and 8:00 PM.");
  }

  const earliest = getEarliestPickup(now);
const latestDay = getLatestPickupDate(now);

const pickupDay = parseLocalDateTime(order.pickupDate);
const earliestDay = parseLocalDateTime(formatForDate(earliest));

if (pickupDay < earliestDay) {
  return reject(`Pickup must be at least ${MIN_LEAD_DAYS} days after the order date.`);
}

if (pickupDay > latestDay) {
  return reject(`Pickup can be at most ${MAX_ADVANCE_MONTHS} months after the order date.`);
}

  const servingSize = String(order.servingSize);
  if (!ALLOWED_SERVING_SIZES.includes(servingSize)) {
    return reject("Select a valid serving size.");
  }
  if (!ALLOWED_FLAVORS.includes(order.cakeFlavor)) {
    return reject("Select a valid cake flavor.");
  }
  if (!ALLOWED_COLORS.includes(order.frostingColor)) {
    return reject("Select a valid frosting color.");
  }
  if (!ALLOWED_BORDER_STYLES.includes(order.borderStyle)) {
    return reject("Select a valid border style.");
  }
  if (!ALLOWED_COLORS.includes(order.borderColor)) {
    return reject("Select a valid border color.");
  }

  const decorations = order.decorations || "";
  if (decorations !== "" && !ALLOWED_DECORATIONS.includes(decorations)) {
    return reject("Select a valid decoration.");
  }
  const decorationColor = order.decorationColor || "";
  if (decorationColor !== "" && !ALLOWED_COLORS.includes(decorationColor)) {
    return reject("Select a valid decoration color.");
  }

  const cakeMessage = order.cakeMessage === undefined ? "" : order.cakeMessage;
  if (typeof cakeMessage !== "string" || cakeMessage.length > MAX_MESSAGE_LENGTH) {
    return reject(`Cake message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
  }
  const designNotes = order.designNotes === undefined ? "" : order.designNotes;
  if (typeof designNotes !== "string" || designNotes.length > MAX_NOTES_LENGTH) {
    return reject(`Design notes must be ${MAX_NOTES_LENGTH} characters or fewer.`);
  }
  if (decorations === "custom" && !designNotes.trim()) {
    return reject("Describe your custom decoration in the design notes.");
  }

  const designReferenceAttached =
    order.designReferenceAttached === undefined ? false : order.designReferenceAttached;
  if (typeof designReferenceAttached !== "boolean") {
    return reject("Design reference indicator must be true or false.");
  }

  const managerApprovalRequired = designReferenceAttached;
  const approvalPath = managerApprovalRequired ? "Manager" : "Standard";

  return {
    success: true,
    message: managerApprovalRequired
      ? "Validated locally: manager approval path. Not saved."
      : "Validated locally: standard approval path. Not saved.",
    orderId: createDemoId(),
    status: "Submitted", 
    submittedAt: now.toISOString(),
    persisted: false,
    managerApprovalRequired,
    approvalPath,
    order: {
      customerName,
      email,
      phone,
      pickupDate: order.pickupDate,
      pickupTime: order.pickupTime,
      servingSize: Number(servingSize),
      cakeFlavor: order.cakeFlavor,
      frostingColor: order.frostingColor,
      borderStyle: order.borderStyle,
      borderColor: order.borderColor,
      decorations,
      decorationColor,
      cakeMessage,
      designNotes: designNotes.trim(),
      designReferenceAttached
    }
  };
}

module.exports = {
  processCakeOrder,
  getEarliestPickup,
  getLatestPickupDate,
  isRealCalendarDate
};
