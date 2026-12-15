/*
 Auth0 authentication middleware:

 - Connects Express app to Auth0.
 - Automatically provides /login, /logout, and /callback routes.
 - Maintains the authenticated user's session using an encrypted cookie.
 - Makes authentication information available through req.oidc.

 - authRequired: false means authentication is not automatically
   required for every route. Protected routes must use requireApiAuth.
*/

const { auth } = require('express-openid-connect');

const authConfig = {
  authRequired: false,
  auth0Logout: true,
  secret: process.env.SECRET,
  baseURL: process.env.BASE_URL,
  clientID: process.env.CLIENT_ID,
  issuerBaseURL: process.env.ISSUER_BASE_URL,
};

module.exports = auth(authConfig);
