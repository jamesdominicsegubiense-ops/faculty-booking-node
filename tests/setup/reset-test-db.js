// Runs once before every `npm test`: rebuilds the TEST database from db/schema.sql and seeds known rows.
require('dotenv').config({ path: '.env.test' });
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

module.exports = async function setup() {
    if (process.env.DB_NAME !== 'faculty_booking_test') {
        throw new Error('Refusing to reset ' + process.env.DB_NAME + ' — tests must use faculty_booking_test');
    }
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER, password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME, multipleStatements: true,
    });
    const schema = fs.readFileSync(path.join(__dirname, '../../db/schema.sql'), 'utf8');
    await conn.query(schema);

    const hash = await bcrypt.hash('test-password', 10);
    await conn.query(
        `INSERT INTO users (id, email, password_hash, full_name, role) VALUES
         (1, 's1@my.cspc.edu.ph',    ?, 'Ana Reyes',         'student'),
         (2, 's2@my.cspc.edu.ph',    ?, 'Marco Villanueva',  'student'),
         (3, 'faculty1@cspc.edu.ph', ?, 'Liza Bautista',     'faculty'),
         (4, 'admin1@cspc.edu.ph',   ?, 'Jun Ocampo',        'admin'),
         (5, 's3@my.cspc.edu.ph',    ?, 'Nina Peñafiel',     'student'),
         (6, 'faculty2@cspc.edu.ph', ?, 'Ramon Dela Cruz',   'faculty')`,
        [hash, hash, hash, hash, hash, hash]);
    await conn.query(
        `INSERT INTO faculty_profiles (user_id, department, office_location, bio, consultation_mode) VALUES
         (3, 'Computer Science', 'Room 304', 'Databases', 'In-Person'),
         (6, 'Information Technology', 'Room 118', 'Networks', 'Online')`);
    await conn.query(
        `INSERT INTO schedules (id, faculty_id, slot_date, day_of_week, start_time, end_time, is_active) VALUES
         (1, 3, '2099-12-01', 'Tuesday', '09:00:00', '10:00:00', 1),
         (2, 3, '2099-12-02', 'Wednesday', '09:00:00', '10:00:00', 1),
         (3, 6, '2099-12-01', 'Tuesday', '13:00:00', '14:00:00', 1)`);
    // Booking 7 belongs to student 1 (faculty 3); booking 12 to student 2 (faculty 6). Cross-account tests rely on this.
    await conn.query(
        `INSERT INTO bookings (id, student_id, faculty_id, schedule_id, booking_date, start_time, end_time, purpose, status) VALUES
         (7, 1, 3, 1, '2099-12-01', '09:00:00', '10:00:00', 'thesis advising', 'Pending'),
         (12, 2, 6, 3, '2099-12-01', '13:00:00', '14:00:00', 'network project help', 'Pending')`);
    await conn.end();
};
