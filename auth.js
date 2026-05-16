/**
 * AUTHENTICATION SYSTEM
 * Real login/register logic for Nebula
 */
const NebulaAuth = (() => {
    const state = window.NebulaStorage.init();

    const hash = (str) => {
        let h = 0;
        for (let i = 0; i < str.length; i++) h = Math.imul(31, h) + str.charCodeAt(i) | 0;
        return h.toString(16);
    };

    const register = (username, password, email) => {
        const id = 'user_' + Math.random().toString(36).substr(2, 9);
        if (Object.values(state.users).some(u => u.username === username)) {
            throw new Error('Username already exists');
        }

        const newUser = {
            id,
            username,
            email,
            password: hash(password),
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
            stats: { xp: 0, level: 1, rank: 'Bronze' },
            pet: {
                name: 'Nebby',
                type: 'egg',
                level: 1,
                xp: 0,
                stage: 'Egg',
                mood: 100
            },
            friends: [],
            posts: [],
            streaks: {}, // friendId -> { count, lastChat }
            notifications: [],
            settings: { theme: 'dark' }
        };

        state.users[id] = newUser;
        window.NebulaStorage.save(state);
        return login(username, password);
    };

    const login = (username, password) => {
        const user = Object.values(state.users).find(
            u => u.username.toLowerCase() === username.toLowerCase() && u.password === hash(password)
        );

        if (!user) throw new Error('Invalid credentials');

        state.currentUser = user.id;
        window.NebulaStorage.save(state);
        return user;
    };

    const logout = () => {
        state.currentUser = null;
        window.NebulaStorage.save(state);
        location.reload();
    };

    const socialLogin = (provider) => {
        // Mock social login
        const username = `${provider}_User_${Math.floor(Math.random() * 1000)}`;
        try {
            return register(username, 'social_pass_123', `${username}@nebula.com`);
        } catch {
            return login(username, 'social_pass_123');
        }
    };

    const getCurrentUser = () => state.users[state.currentUser];

    const addXP = (amount) => {
        const user = getCurrentUser();
        if (!user) return;

        user.stats.xp += amount;
        const nextLevelXP = user.stats.level * 200;

        if (user.stats.xp >= nextLevelXP) {
            user.stats.level++;
            user.stats.xp -= nextLevelXP;
            UI.showLevelUp(user.stats.level);
        }

        // Update rank
        const lv = user.stats.level;
        if (lv >= 50) user.stats.rank = 'Master';
        else if (lv >= 40) user.stats.rank = 'Diamond';
        else if (lv >= 30) user.stats.rank = 'Platinum';
        else if (lv >= 20) user.stats.rank = 'Gold';
        else if (lv >= 10) user.stats.rank = 'Silver';

        // Pet also gets XP
        user.pet.xp += Math.floor(amount * 0.5);
        if (user.pet.xp >= user.pet.level * 100) {
            user.pet.level++;
            user.pet.xp = 0;
            PetSystem.evolveCheck(user);
        }

        window.NebulaStorage.save(state);
        UI.updateHeader();
        UI.showXPGain(amount);
    };

    return {
        register, login, logout, socialLogin,
        getCurrentUser, addXP,
        state: () => state
    };
})();

window.NebulaAuth = NebulaAuth;