const { roleConfig } = require('../config');
const { getProfile } = require('./dataManager');

class RoleManager {
    static getRoleForSystemCount(systemCount) {
        for (const tier of roleConfig.tiers) {
            if (systemCount >= tier.min && systemCount <= tier.max) {
                return tier;
            }
        }
        return null;
    }

    static getRoleDisplayInfo(systemCount) {
        return this.getRoleForSystemCount(systemCount);
    }

    static async updateUserRole(guild, userId) {
        try {
            const member = await guild.members.fetch(userId);
            const profile = await getProfile(userId);
            
            if (!profile || !profile.systems) return;

            const systemCount = profile.systems.length;
            const targetRole = this.getRoleForSystemCount(systemCount);

            // Remove all tier roles first
            for (const tier of roleConfig.tiers) {
                if (member.roles.cache.has(tier.roleId)) {
                    await member.roles.remove(tier.roleId);
                }
            }

            // Add the appropriate role
            if (targetRole) {
                await member.roles.add(targetRole.roleId);
            }

        } catch (error) {
            console.error('Error updating user role:', error);
        }
    }

    static async getMembersWithSystemRoles(guild) {
        try {
            await guild.members.fetch();
            const membersWithRoles = [];

            for (const tier of roleConfig.tiers) {
                const role = guild.roles.cache.get(tier.roleId);
                if (role) {
                    const members = role.members.map(member => member.user);
                    membersWithRoles.push(...members);
                }
            }

            // Remove duplicates
            return [...new Set(membersWithRoles)];
        } catch (error) {
            console.error('Error getting members with system roles:', error);
            return [];
        }
    }
}

module.exports = { RoleManager };
