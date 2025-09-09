const fs = require('fs').promises;
const path = require('path');

class DataManager {
    constructor() {
        this.dataDir = path.join(__dirname, '..', 'data');
        this.ensureDataDir();
    }

    async ensureDataDir() {
        try {
            await fs.access(this.dataDir);
        } catch {
            await fs.mkdir(this.dataDir, { recursive: true });
        }
    }

    async readJSON(filename) {
        try {
            const filePath = path.join(this.dataDir, filename);
            const data = await fs.readFile(filePath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            if (error.code === 'ENOENT') {
                return {};
            }
            throw error;
        }
    }

    async writeJSON(filename, data) {
        const filePath = path.join(this.dataDir, filename);
        await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
    }

    // Profile management
    async getProfile(userId) {
        const profiles = await this.readJSON('profiles.json');
        return profiles[userId] || null;
    }

    async saveProfile(userId, profile) {
        const profiles = await this.readJSON('profiles.json');
        profiles[userId] = {
            ...profile,
            updatedAt: new Date().toISOString()
        };
        await this.writeJSON('profiles.json', profiles);
        return true;
    }

    async deleteProfile(userId) {
        const profiles = await this.readJSON('profiles.json');
        if (profiles[userId]) {
            delete profiles[userId];
            await this.writeJSON('profiles.json', profiles);
            return true;
        }
        return false;
    }

    // System management
    async getSystem(systemName) {
        const systems = await this.readJSON('systems.json');
        return systems[systemName] || null;
    }

    async saveSystem(systemName, system) {
        const systems = await this.readJSON('systems.json');
        systems[systemName] = {
            ...system,
            updatedAt: new Date().toISOString()
        };
        await this.writeJSON('systems.json', systems);
        return true;
    }

    async removeSystem(systemName) {
        const systems = await this.readJSON('systems.json');
        if (systems[systemName]) {
            delete systems[systemName];
            await this.writeJSON('systems.json', systems);
            return true;
        }
        return false;
    }

    async addSystemToProfile(userId, systemName) {
        const profile = await this.getProfile(userId);
        if (!profile) return false;

        if (!profile.systems) profile.systems = [];
        if (!profile.systems.includes(systemName)) {
            profile.systems.push(systemName);
            await this.saveProfile(userId, profile);
        }
        return true;
    }

    async removeSystemFromProfile(userId, systemName) {
        const profile = await this.getProfile(userId);
        if (!profile || !profile.systems) return false;

        const index = profile.systems.indexOf(systemName);
        if (index > -1) {
            profile.systems.splice(index, 1);
            await this.saveProfile(userId, profile);
            return true;
        }
        return false;
    }

    // Note management
    async addNoteToProfile(userId, noteText, authorId) {
        const profile = await this.getProfile(userId);
        if (!profile) return false;

        if (!profile.notes) profile.notes = [];
        profile.notes.push({
            text: noteText,
            authorId: authorId,
            createdAt: new Date().toISOString()
        });
        await this.saveProfile(userId, profile);
        return true;
    }

    async removeNoteFromProfile(userId, noteIndex) {
        const profile = await this.getProfile(userId);
        if (!profile || !profile.notes || noteIndex >= profile.notes.length) return false;

        profile.notes.splice(noteIndex, 1);
        await this.saveProfile(userId, profile);
        return true;
    }

    // Vouch management
    async getVouches(developerId) {
        const vouches = await this.readJSON('vouches.json');
        return vouches[developerId] || [];
    }

    async addVouch(developerId, vouch) {
        const vouches = await this.readJSON('vouches.json');
        if (!vouches[developerId]) vouches[developerId] = [];
        
        vouch.createdAt = new Date().toISOString();
        vouches[developerId].push(vouch);
        await this.writeJSON('vouches.json', vouches);
        return true;
    }

    async removeVouch(developerId, vouchIndex) {
        const vouches = await this.readJSON('vouches.json');
        if (!vouches[developerId] || vouchIndex >= vouches[developerId].length) return false;

        vouches[developerId].splice(vouchIndex, 1);
        await this.writeJSON('vouches.json', vouches);
        return true;
    }

    // Blacklist management
    async isBlacklisted(userId) {
        const blacklist = await this.readJSON('blacklist.json');
        return blacklist[userId] === true;
    }

    async blacklistUser(userId, isBlacklisted = true) {
        const blacklist = await this.readJSON('blacklist.json');
        if (isBlacklisted) {
            blacklist[userId] = true;
        } else {
            delete blacklist[userId];
        }
        await this.writeJSON('blacklist.json', blacklist);
        return true;
    }

    // Token management
    async getTokens(userId) {
        const tokens = await this.readJSON('tokens.json');
        return tokens[userId] || 0;
    }

    async saveTokens(userId, amount) {
        const tokens = await this.readJSON('tokens.json');
        tokens[userId] = Math.max(0, amount);
        await this.writeJSON('tokens.json', tokens);
        return true;
    }

    async addTokens(userId, amount) {
        const currentTokens = await this.getTokens(userId);
        return await this.saveTokens(userId, currentTokens + amount);
    }

    async removeTokens(userId, amount) {
        const currentTokens = await this.getTokens(userId);
        return await this.saveTokens(userId, Math.max(0, currentTokens - amount));
    }

    async resetAllTokens(amount = 0) {
        const tokens = {};
        await this.writeJSON('tokens.json', tokens);
        return true;
    }

    // System listing
    async getAllSystems() {
        return await this.readJSON('systems.json');
    }

    // Note deletion (for deleteProfileNotes function)
    async deleteProfileNotes(userId, noteIndex = null) {
        const profile = await this.getProfile(userId);
        if (!profile) return false;

        if (!profile.notes) return true; // No notes to delete

        if (noteIndex === null) {
            // Delete all notes
            profile.notes = [];
        } else {
            // Delete specific note by index
            if (noteIndex < 0 || noteIndex >= profile.notes.length) return false;
            profile.notes.splice(noteIndex, 1);
        }

        await this.saveProfile(userId, profile);
        return true;
    }
}

const dataManager = new DataManager();

module.exports = {
    getProfile: (userId) => dataManager.getProfile(userId),
    saveProfile: (userId, profile) => dataManager.saveProfile(userId, profile),
    deleteProfile: (userId) => dataManager.deleteProfile(userId),
    getSystem: (systemName) => dataManager.getSystem(systemName),
    saveSystem: (systemName, system) => dataManager.saveSystem(systemName, system),
    removeSystem: (systemName) => dataManager.removeSystem(systemName),
    getAllSystems: () => dataManager.getAllSystems(),
    addSystemToProfile: (userId, systemName) => dataManager.addSystemToProfile(userId, systemName),
    removeSystemFromProfile: (userId, systemName) => dataManager.removeSystemFromProfile(userId, systemName),
    addNoteToProfile: (userId, noteText, authorId) => dataManager.addNoteToProfile(userId, noteText, authorId),
    removeNoteFromProfile: (userId, noteIndex) => dataManager.removeNoteFromProfile(userId, noteIndex),
    deleteProfileNotes: (userId, noteIndex) => dataManager.deleteProfileNotes(userId, noteIndex),
    getVouches: (developerId) => dataManager.getVouches(developerId),
    addVouch: (developerId, vouch) => dataManager.addVouch(developerId, vouch),
    removeVouch: (developerId, vouchIndex) => dataManager.removeVouch(developerId, vouchIndex),
    isBlacklisted: (userId) => dataManager.isBlacklisted(userId),
    blacklistUser: (userId, isBlacklisted) => dataManager.blacklistUser(userId, isBlacklisted),
    getTokens: (userId) => dataManager.getTokens(userId),
    saveTokens: (userId, amount) => dataManager.saveTokens(userId, amount),
    addTokens: (userId, amount) => dataManager.addTokens(userId, amount),
    removeTokens: (userId, amount) => dataManager.removeTokens(userId, amount),
    resetAllTokens: (amount) => dataManager.resetAllTokens(amount)
};
