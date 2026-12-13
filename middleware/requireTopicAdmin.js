
const requireTopicAdmin = (req, res, next) => {
    if (!req.oidc?.isAuthenticated()) {
        return res.status(401).json({
            error: 'Authentication required.'
        });
    }

    const adminIds = (process.env.AUTH0_TOPIC_ADMIN_SUBS || '')
        .split(',')
        .map(id => id.trim())
        .filter(Boolean);

    const userId = req.oidc.user?.sub;

    if (!userId || !adminIds.includes(userId)) {
        return res.status(403).json({
            error: 'Administrator permission required.'
        });
    }

    next();
};

module.exports = requireTopicAdmin;
