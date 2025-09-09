const axios = require('axios');

class RobloxValidator {
    constructor() {
        this.baseUrl = 'https://users.roblox.com/v1/users';
        this.avatarUrl = 'https://thumbnails.roblox.com/v1/users/avatar-headshot';
    }

    isValidUserIdFormat(userId) {
        return /^\d+$/.test(userId) && parseInt(userId) > 0;
    }

    async validateUser(userId) {
        try {
            if (!this.isValidUserIdFormat(userId)) {
                return null;
            }

            // Get user info
            const userResponse = await axios.get(`${this.baseUrl}/${userId}`);
            const userData = userResponse.data;

            if (!userData || userData.isBanned) {
                return null;
            }

            // Get avatar
            let avatarUrl = '';
            try {
                const avatarResponse = await axios.get(`${this.avatarUrl}?userIds=${userId}&size=150x150&format=Png&isCircular=false`);
                if (avatarResponse.data && avatarResponse.data.data && avatarResponse.data.data[0]) {
                    avatarUrl = avatarResponse.data.data[0].imageUrl;
                }
            } catch (avatarError) {
                console.warn('Failed to get avatar:', avatarError.message);
                avatarUrl = 'https://www.roblox.com/headshot-thumbnail/image?userId=' + userId + '&width=150&height=150&format=png';
            }

            return {
                id: userData.id,
                username: userData.name,
                displayName: userData.displayName,
                description: userData.description,
                isBanned: userData.isBanned,
                profileUrl: `https://www.roblox.com/users/${userData.id}/profile`,
                avatarUrl: avatarUrl
            };

        } catch (error) {
            console.error('Roblox API error:', error.message);
            return null;
        }
    }
}

const robloxValidator = new RobloxValidator();

module.exports = robloxValidator;
