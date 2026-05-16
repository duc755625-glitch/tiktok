/**
 * PET EVOLUTION SYSTEM
 * Logic for pet growth and activity
 */
const PetSystem = (() => {
    const STAGES = {
        'Egg': '🥚',
        'Baby': '🐣',
        'Teen': '🐤',
        'Adult': '🦅',
        'Mythic': '🐲'
    };

    const getPetEmoji = (stage) => STAGES[stage] || '🥚';

    const evolveCheck = (user) => {
        const lv = user.pet.level;
        let oldStage = user.pet.stage;

        if (lv >= 40) user.pet.stage = 'Mythic';
        else if (lv >= 25) user.pet.stage = 'Adult';
        else if (lv >= 10) user.pet.stage = 'Teen';
        else if (lv >= 5) user.pet.stage = 'Baby';

        if (oldStage !== user.pet.stage) {
            UI.showToast(`✨ Evolution! Your pet evolved into ${user.pet.stage}!`);
            // Confetti and sound
        }
    };

    const feed = () => {
        UI.showToast("Yum! Pet is happy 🍎");
        NebulaAuth.addXP(10);
    };

    const play = () => {
        UI.showToast("Pet loved playing with you! 🧶");
        NebulaAuth.addXP(15);
    };

    return { getPetEmoji, evolveCheck, feed, play };
})();

window.PetSystem = PetSystem;
