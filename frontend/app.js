const MIN_LEAD_DAYS = 7;
const MAX_ADVANCE_MONTHS = 3;
const OPEN_TIME = '08:00';   // 8:00 AM
const CLOSE_TIME = '20:00';  // 8:00 PM
const MAX_MESSAGE_LENGTH = 40;
const MAX_NOTES_LENGTH = 250;
const MANAGER_APPROVAL_MESSAGE = 'Manager Approval Required';
const STANDARD_APPROVAL_MESSAGE = 'Standard Approval Path';

function getElement(selector) {
  const element = document.querySelector(selector);
  if (!element) {
    console.error(`cake_app.js: could not find "${selector}" in the page.`);
  }
  return element;
}

const cakeForm = getElement('#cakeOrderForm');
const pickupDateInput = getElement('#pickupDate');
const pickupTimeInput = getElement('#pickupTime');
const pickupMessage = getElement('#pickupMessage');
const cakeMessageInput = getElement('#cakeMessage');
const messageCounter = getElement('#messageCounter');
const designNotesInput = getElement('#designNotes');
const notesCounter = getElement('#notesCounter');
const designReferenceInput = getElement('#designReference');
const referenceMessage = getElement('#referenceMessage');

// Each color select is paired with the swatch shown next to it
const colorPairs = [
  { select: getElement('#frostingColor'), swatch: getElement('#frostingSwatch') },
  { select: getElement('#borderColor'), swatch: getElement('#borderSwatch') },
  { select: getElement('#decorationColor'), swatch: getElement('#decorationSwatch') }
];


// ---------- Date/time helpers ----------

// Parse "YYYY-MM-DD" and "HH:MM" as local time
function parseLocalDateTime(dateValue, timeValue = '00:00') {
  const [year, month, day] = dateValue.split('-').map(Number);
  const [hours, minutes] = timeValue.split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes);
}

function formatForDateInput(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// MM/DD/YYYY, to match how the date picker displays the pickup date
function formatDisplayDate(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${m}/${d}/${date.getFullYear()}`;
}

function formatReadable(date) {
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return `${formatDisplayDate(date)} at ${time}`;
}

// Earliest pickup = the moment of ordering + 7 days
function getEarliestPickup(orderTime = new Date()) {
  return new Date(
    orderTime.getFullYear(),
    orderTime.getMonth(),
    orderTime.getDate() + MIN_LEAD_DAYS,
    orderTime.getHours(),
    orderTime.getMinutes()
  );
}

// Latest pickup = the order date + 3 months (clamped to the last day of that month,
// so Nov 30 + 3 months becomes Feb 28 instead of rolling over into March)
function getLatestPickupDate(orderTime = new Date()) {
  const year = orderTime.getFullYear();
  const month = orderTime.getMonth() + MAX_ADVANCE_MONTHS;
  const lastDayOfTargetMonth = new Date(year, month + 1, 0).getDate();
  return new Date(year, month, Math.min(orderTime.getDate(), lastDayOfTargetMonth));
}

function isWithinBusinessHours(timeValue) {
  // "HH:MM" strings compare correctly as text
  return timeValue >= OPEN_TIME && timeValue <= CLOSE_TIME;
}

// ---------- Pickup slot validation ----------

function updatePickupMessage() {
  pickupDateInput.setCustomValidity('');
  pickupTimeInput.setCustomValidity('');

  if (pickupDateInput.value === '' || pickupTimeInput.value === '') {
    pickupMessage.textContent = '';
    return;
  }

  const earliest = getEarliestPickup();
  const pickup = parseLocalDateTime(pickupDateInput.value, pickupTimeInput.value);
  const pickupDay = parseLocalDateTime(pickupDateInput.value);
  const earliestDay = parseLocalDateTime(formatForDateInput(earliest));
  const latestDay = getLatestPickupDate();

  if (!isWithinBusinessHours(pickupTimeInput.value)) {
    pickupMessage.textContent = 'Pickup time must be between 8:00 AM and 8:00 PM.';
    pickupTimeInput.setCustomValidity('Outside pickup hours.');
  } else if (pickupDay < earliestDay) {
    pickupMessage.textContent =
      `Pickup must be at least ${MIN_LEAD_DAYS} days after the order date (${formatDisplayDate(earliest)} or later).`;
    pickupDateInput.setCustomValidity('Pickup date is too soon.');
  } else if (pickupDay > latestDay) {
    pickupMessage.textContent =
      `Pickup can be at most ${MAX_ADVANCE_MONTHS} months after the order date (${formatDisplayDate(latestDay)} or earlier).`;
    pickupDateInput.setCustomValidity('Pickup date is too far ahead.');
  } else if (pickup < earliest) {
    pickupMessage.textContent =
      `Pickup must be at least ${MIN_LEAD_DAYS} days from now (${formatReadable(earliest)} or later).`;
    pickupTimeInput.setCustomValidity('Pickup time is too soon.');
  } else {
    pickupMessage.textContent = 'Pickup slot is available.';
  }
}

// ---------- Cake message counter ----------

function updateCounter(input, counter, max) {
  counter.textContent = `${input.value.length} / ${max}`;
}

// ---------- Color swatches ----------

// The swatch's data-color matches the selected option's value;
// cake_styles.css maps each value to an actual color
function updateSwatch(select, swatch) {
  swatch.dataset.color = select.value;
}

// ---------- Design reference approval ----------

function requiresManagerApproval(fileInput) {
  return fileInput.files.length > 0;
}

function updateReferenceMessage() {
  if (requiresManagerApproval(designReferenceInput)) {
    referenceMessage.textContent = MANAGER_APPROVAL_MESSAGE;
    referenceMessage.classList.add('needs-approval');
  } else {
    referenceMessage.textContent = STANDARD_APPROVAL_MESSAGE;
    referenceMessage.classList.remove('needs-approval');
  }
}

// ---------- Submit ----------

function handleCakeSubmit(event) {
  updatePickupMessage();
  if (!cakeForm.checkValidity()) {
    event.preventDefault();
    cakeForm.reportValidity();
  }
}

// ---------- Setup ----------

function init() {
  const requiredElements = [
    cakeForm, pickupDateInput, pickupTimeInput, pickupMessage,
    cakeMessageInput, messageCounter, designNotesInput, notesCounter,
    designReferenceInput, referenceMessage,
    ...colorPairs.flatMap((pair) => [pair.select, pair.swatch])
  ];

  // If the HTML and JS are out of sync, say so instead of failing silently
  if (requiredElements.some((element) => !element)) {
    console.error('cake_app.js stopped: the page is missing elements listed above. Make sure cake_order.html and cake_app.js are the latest versions.');
    return;
  }

  pickupDateInput.min = formatForDateInput(getEarliestPickup());
  pickupDateInput.max = formatForDateInput(getLatestPickupDate());

  pickupDateInput.addEventListener('input', updatePickupMessage);
  pickupDateInput.addEventListener('change', updatePickupMessage);
  pickupTimeInput.addEventListener('change', updatePickupMessage);

  cakeMessageInput.addEventListener('input', () =>
    updateCounter(cakeMessageInput, messageCounter, MAX_MESSAGE_LENGTH));
  designNotesInput.addEventListener('input', () =>
    updateCounter(designNotesInput, notesCounter, MAX_NOTES_LENGTH));

  designReferenceInput.addEventListener('change', updateReferenceMessage);

  colorPairs.forEach(({ select, swatch }) => {
    select.addEventListener('change', () => updateSwatch(select, swatch));
    updateSwatch(select, swatch);
  });

  cakeForm.addEventListener('submit', handleCakeSubmit);

  updateCounter(cakeMessageInput, messageCounter, MAX_MESSAGE_LENGTH);
  updateCounter(designNotesInput, notesCounter, MAX_NOTES_LENGTH);
  updateReferenceMessage();

  console.info('cake_app.js loaded.');
}

init();
