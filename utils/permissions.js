const { authorizedUsers } = require('../config');

function isAuthorized(userId) {
    return authorizedUsers.includes(userId);
}

module.exports = {
    isAuthorized
};
