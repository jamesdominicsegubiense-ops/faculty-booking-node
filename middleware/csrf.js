const crypto = require('crypto');

function csrfToken(req, res, next) {
    if (!req.session.csrfToken) {
        req.session.csrfToken = crypto.randomBytes(32).toString('hex');
    }
    res.locals.csrfToken = req.session.csrfToken;
    next();
}

// Every state-changing request must carry the session's token (form field or header).
function verifyCsrf(req, res, next) {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

    const sent = (req.body && req.body._csrf) || req.headers['x-csrf-token'];
    if (!sent || !req.session.csrfToken || sent !== req.session.csrfToken) {
        const wantsJson = req.path === '/book-action' || req.is('json') || (req.headers.accept || '').includes('application/json');
        if (wantsJson) {
            return res.status(403).json({ ok: false, message: 'Security token missing or expired. Refresh the page and try again.' });
        }
        return res.status(403).render('403', { title: 'Forbidden' });
    }
    next();
}

module.exports = { csrfToken, verifyCsrf };
