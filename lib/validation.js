// Pure validation functions: no database, no Express. Unit-tested in tests/validation.test.js.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MODES = ['In-Person', 'Online', 'Hybrid'];

const PURPOSE_MSG = 'Purpose must be 5–150 characters.';
const NOTES_MSG = 'Notes must be 500 characters or fewer.';

function str(v) {
    return typeof v === 'string' ? v.trim() : '';
}

/** Booking request from a student. `today` is 'YYYY-MM-DD' (injected so tests are deterministic). */
function validateBooking({ booking_date, purpose, notes } = {}, today = new Date().toISOString().slice(0, 10)) {
    const errors = [];
    const date = str(booking_date);
    const why = str(purpose);
    const note = str(notes);

    if (!DATE_RE.test(date) || date < today) errors.push('Please choose a valid future date.');
    if (why.length < 5 || why.length > 150) errors.push(PURPOSE_MSG);
    if (note.length > 500) errors.push(NOTES_MSG);

    return { valid: errors.length === 0, errors, value: { booking_date: date, purpose: why, notes: note || null } };
}

/** Student self-registration. Role is never read from input. */
function validateRegistration({ full_name, email, password, password_confirm } = {}) {
    const errors = [];
    const name = str(full_name);
    const mail = str(email).toLowerCase();
    const pw = typeof password === 'string' ? password : '';

    if (name.length < 2 || name.length > 100) errors.push('Please enter your full name (2–100 characters).');
    if (mail.length > 150 || !EMAIL_RE.test(mail)) errors.push('Please enter a valid email address.');
    if (pw.length < 8 || pw.length > 72) errors.push('Password must be 8–72 characters.');
    if (pw !== (typeof password_confirm === 'string' ? password_confirm : '')) errors.push('Passwords do not match.');

    return { valid: errors.length === 0, errors, value: { full_name: name, email: mail, password: pw } };
}

/** Escape a value for a CSV cell and neutralise spreadsheet formulas (CSV injection). */
function csvCell(val) {
    if (val === null || val === undefined) return '';
    let s = String(val);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[",\n\r]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
}

module.exports = { EMAIL_RE, DATE_RE, MODES, PURPOSE_MSG, NOTES_MSG, validateBooking, validateRegistration, csvCell };
