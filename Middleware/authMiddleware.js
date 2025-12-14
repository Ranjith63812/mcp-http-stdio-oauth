const { isAuthenticated } = require('../OAuth/googleHandler');

const ensureAuthenticated = () => {
    if (!isAuthenticated()) {
        throw new Error("Authentication required. Please visit http://localhost:3000/auth/login");
    }
};

module.exports = { ensureAuthenticated };
