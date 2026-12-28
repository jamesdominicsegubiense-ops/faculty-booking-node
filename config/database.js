require('dotenv').config(); // does not override variables already set (tests, hosting platform)
const mysql = require('mysql2/promise');

const port = Number(process.env.DB_PORT) || 3306;
const useSsl = process.env.DB_SSL === 'true' || (process.env.DB_SSL !== 'false' && port === 4000);

const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'faculty_booking_db',
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,
    ...(useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {}),
});

module.exports = pool;