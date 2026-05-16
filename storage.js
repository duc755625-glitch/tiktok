/**
 * PERSISTENT STORAGE SYSTEM
 * Handles all data for Nebula Social Platform
 */
const NebulaStorage = (() => {
    const STORAGE_KEY = 'nebula_universe_v1';

    const defaultState = {
        users: {}, // id -> user object
        currentUser: null,
        globalPosts: [],
        globalVideos: [],
        config: { theme: 'dark' }
    };

    const init = () => {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) {
            save(defaultState);
            return defaultState;
        }
        return JSON.parse(data);
    };

    const save = (state) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    };

    const exportData = () => {
        const data = localStorage.getItem(STORAGE_KEY);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `nebula_backup_${Date.now()}.json`;
        a.click();
    };

    const importData = (file) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const imported = JSON.parse(e.target.result);
                save(imported);
                resolve(imported);
            };
            reader.readAsText(file);
        });
    };

    const reset = () => {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
    };

    return { init, save, exportData, importData, reset };
})();

// Attach to window
window.NebulaStorage = NebulaStorage;
