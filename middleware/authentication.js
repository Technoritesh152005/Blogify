const { validateToken } = require("../services/authentication");

function checkForAuthenticationCookie(cookieName) {
  return (req, res, next) => {
    // getting token from that cookie
    const token = req.cookies[cookieName];

    // if token dont exist , user kya ghanta hai
    if (!token) {
      req.user = null;
      return next();
    }

    try {
      // yahapar validation karke pura payload data milta hai
      const userPayload = validateToken(token);
      req.user = userPayload;
    } catch (err) {
      req.user = null;
    }

    return next();
  };
}

module.exports = {
  checkForAuthenticationCookie,
};
