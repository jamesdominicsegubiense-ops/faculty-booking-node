const crypto = require('crypto');

function csrfToken(req, res, next) {
    if (!req.session.csrfToken) {
        req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    }
    res.locals.csrfToken = req.session.csrfToken;
    next();
}

function verifyCsrf(req, res, next) {
    // 1. Skip check for GET requests
    if (req.method !== 'POST') return next();

    // 2. Safely check if body exists (prevents server crash)
    const body = req.body || {};
    const sent = body._csrf || req.headers['x-csrf-token'];

    // 3. Check if session exists and token matches
    if (!sent || !req.session.csrfToken || sent !== req.session.csrfToken) {
        // Instead of sending HTML, send a clean JSON error
        return res.status(419).json({ 
            ok: false, 
            message: 'Session expired. Please refresh the page (Ctrl+F5) and log in again.' 
        });
    }
    
    next();
}

module.exports = { csrfToken, verifyCsrf };