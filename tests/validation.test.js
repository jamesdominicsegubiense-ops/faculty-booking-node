const { validateBooking, validateRegistration, csvCell, PURPOSE_MSG } = require('../lib/validation');

const TODAY = '2099-06-15';
const okDate = '2099-06-16';

describe('validateBooking', () => {
    it('accepts a valid booking', () => {
        const r = validateBooking({ booking_date: okDate, purpose: 'thesis advising' }, TODAY);
        expect(r.valid).toBe(true);
        expect(r.errors).toHaveLength(0);
    });

    it.each([
        ['4 characters (below minimum)', false, 'abcd'],
        ['5 characters (exact minimum)', true, 'abcde'],
        ['150 characters (exact maximum)', true, 'x'.repeat(150)],
        ['151 characters (above maximum)', false, 'x'.repeat(151)],
    ])('purpose of %s -> valid: %s', (label, expected, purpose) => {
        const r = validateBooking({ booking_date: okDate, purpose }, TODAY);
        expect(r.valid).toBe(expected);
        if (!expected) expect(r.errors).toContain(PURPOSE_MSG);
    });

    it('rejects an empty purpose', () => {
        expect(validateBooking({ booking_date: okDate, purpose: '' }, TODAY).valid).toBe(false);
    });

    it('rejects a purpose that is only spaces', () => {
        expect(validateBooking({ booking_date: okDate, purpose: '       ' }, TODAY).valid).toBe(false);
    });

    it('trims surrounding whitespace before measuring', () => {
        const r = validateBooking({ booking_date: okDate, purpose: '  thesis advising  ' }, TODAY);
        expect(r.value.purpose).toBe('thesis advising');
    });

    it('accepts ñ and apostrophes', () => {
        expect(validateBooking({ booking_date: okDate, purpose: "Peñafiel O'Brien thesis" }, TODAY).valid).toBe(true);
    });

    it('rejects a date in the past but accepts today', () => {
        expect(validateBooking({ booking_date: '2099-06-14', purpose: 'thesis advising' }, TODAY).valid).toBe(false);
        expect(validateBooking({ booking_date: TODAY, purpose: 'thesis advising' }, TODAY).valid).toBe(true);
    });

    it('rejects a malformed date', () => {
        expect(validateBooking({ booking_date: '15/06/2099', purpose: 'thesis advising' }, TODAY).valid).toBe(false);
    });

    it('allows notes of exactly 500 characters and rejects 501', () => {
        expect(validateBooking({ booking_date: okDate, purpose: 'thesis advising', notes: 'n'.repeat(500) }, TODAY).valid).toBe(true);
        expect(validateBooking({ booking_date: okDate, purpose: 'thesis advising', notes: 'n'.repeat(501) }, TODAY).valid).toBe(false);
    });

    it('handles a missing body without throwing', () => {
        expect(validateBooking().valid).toBe(false);
    });
});

describe('validateRegistration', () => {
    const good = { full_name: 'Ana Reyes', email: 'ana@my.cspc.edu.ph', password: 'longenough1', password_confirm: 'longenough1' };

    it('accepts a valid registration and lower-cases the e-mail', () => {
        const r = validateRegistration({ ...good, email: ' Ana@My.CSPC.edu.ph ' });
        expect(r.valid).toBe(true);
        expect(r.value.email).toBe('ana@my.cspc.edu.ph');
    });

    it.each([
        ['7 characters', false, 'a'.repeat(7)],
        ['8 characters', true, 'a'.repeat(8)],
        ['72 characters', true, 'a'.repeat(72)],
        ['73 characters', false, 'a'.repeat(73)],
    ])('password of %s -> valid: %s', (label, expected, password) => {
        expect(validateRegistration({ ...good, password, password_confirm: password }).valid).toBe(expected);
    });

    it('rejects mismatched passwords', () => {
        const r = validateRegistration({ ...good, password_confirm: 'different1' });
        expect(r.errors).toContain('Passwords do not match.');
    });

    it('rejects an invalid e-mail', () => {
        expect(validateRegistration({ ...good, email: 'not-an-email' }).valid).toBe(false);
    });

    it('never returns a role (role is not user-selectable)', () => {
        const r = validateRegistration({ ...good, role: 'admin' });
        expect(r.value).not.toHaveProperty('role');
    });

    it('handles a missing body without throwing', () => {
        expect(validateRegistration().valid).toBe(false);
    });
});

describe('csvCell', () => {
    it('quotes commas and doubles quotes', () => {
        expect(csvCell('Reyes, Ana "A"')).toBe('"Reyes, Ana ""A"""');
    });
    it('neutralises spreadsheet formulas', () => {
        expect(csvCell('=HYPERLINK("http://evil")').startsWith("\"'=")).toBe(true);
        expect(csvCell('+1+1')).toBe("'+1+1");
    });
    it('keeps ñ unchanged and null as empty', () => {
        expect(csvCell('Peñafiel')).toBe('Peñafiel');
        expect(csvCell(null)).toBe('');
    });
});
