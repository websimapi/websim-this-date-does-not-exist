class SaveManager {
    constructor() {
        this.saveKey = 'heart_strings_save_data';
        this.settingsKey = 'heart_strings_settings';
    }
    
    // Save game data
    saveGameData(characters) {
        try {
            // Create a simplified version of character data for saving
            const saveData = characters.map(char => ({
                id: char.id,
                relationshipScore: char.relationshipScore,
                relationshipStatus: char.relationshipStatus,
                memories: char.memories,
                visitedLocations: char.visitedLocations
            }));
            
            localStorage.setItem(this.saveKey, JSON.stringify(saveData));
            console.log('Game data saved successfully');
            return true;
        } catch (error) {
            console.error('Error saving game data:', error);
            return false;
        }
    }
    
    // Load game data
    loadGameData() {
        try {
            const savedData = localStorage.getItem(this.saveKey);
            if (!savedData) {
                console.log('No saved game data found');
                return null;
            }
            
            const parsedData = JSON.parse(savedData);
            console.log('Game data loaded successfully');
            return parsedData;
        } catch (error) {
            console.error('Error loading game data:', error);
            return null;
        }
    }
    
    // Apply saved data to characters
    applyLoadedData(characters, savedData) {
        if (!savedData || !Array.isArray(savedData)) {
            return characters;
        }
        
        return characters.map(char => {
            const savedChar = savedData.find(saved => saved.id === char.id);
            if (savedChar) {
                return {
                    ...char,
                    relationshipScore: savedChar.relationshipScore || 0,
                    relationshipStatus: savedChar.relationshipStatus || 'Strangers',
                    memories: savedChar.memories || {},
                    visitedLocations: savedChar.visitedLocations || []
                };
            }
            return char;
        });
    }
    
    // Reset all game data
    resetGameData() {
        try {
            localStorage.removeItem(this.saveKey);
            console.log('Game data reset successfully');
            return true;
        } catch (error) {
            console.error('Error resetting game data:', error);
            return false;
        }
    }
    
    // Save user settings
    saveSettings(settings) {
        try {
            localStorage.setItem(this.settingsKey, JSON.stringify(settings));
            console.log('Settings saved successfully');
            return true;
        } catch (error) {
            console.error('Error saving settings:', error);
            return false;
        }
    }
    
    // Load user settings
    loadSettings() {
        try {
            const savedSettings = localStorage.getItem(this.settingsKey);
            if (!savedSettings) {
                console.log('No saved settings found, using defaults');
                return {
                    tts: {
                        enabled: true,
                        volume: 0.8,
                        rate: 1.0
                    },
                    textSpeed: 50
                };
            }
            
            const parsedSettings = JSON.parse(savedSettings);
            console.log('Settings loaded successfully');
            return parsedSettings;
        } catch (error) {
            console.error('Error loading settings:', error);
            return {
                tts: {
                    enabled: true,
                    volume: 0.8,
                    rate: 1.0
                },
                textSpeed: 50
            };
        }
    }
}

// Export SaveManager
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SaveManager };
}

