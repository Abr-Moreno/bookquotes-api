
const requireApiAuth = (req, res, next) => {
    if (!req.oidc?.isAuthenticated()) {
        return res.status(401).json({
            error: 'Authentication required.'
        });
    }

    next();
};

module.exports = requireApiAuth;
