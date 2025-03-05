class TextToSpeech {
    constructor() {
        this.enabled = true;
        this.volume = 0.8;
        this.rate = 1.0;
        this.characterVoices = {}; // Store voice assignments by character ID
        this.currentUtterance = null;
    }
    
    // Initialize TTS system
    init() {
        if (!window.speechSynthesis) {
            console.error("Speech synthesis not supported in this browser");
            this.enabled = false;
            return false;
        }
        
        // Load available voices
        let voices = window.speechSynthesis.getVoices();
        
        // If voices aren't loaded yet, wait for the voiceschanged event
        if (voices.length === 0) {
            window.speechSynthesis.addEventListener('voiceschanged', () => {
                voices = window.speechSynthesis.getVoices();
                console.log(`Loaded ${voices.length} voices for speech synthesis`);
            });
        } else {
            console.log(`Loaded ${voices.length} voices for speech synthesis`);
        }
        
        return true;
    }
    
    // Set settings based on user preferences
    setSettings(settings) {
        this.enabled = settings.enabled !== undefined ? settings.enabled : this.enabled;
        this.volume = settings.volume !== undefined ? settings.volume : this.volume;
        this.rate = settings.rate !== undefined ? settings.rate : this.rate;
    }
    
    // Get current settings
    getSettings() {
        return {
            enabled: this.enabled,
            volume: this.volume,
            rate: this.rate
        };
    }
    
    // Assign a voice to a character
    assignVoiceToCharacter(character) {
        // If already assigned, return that assignment
        if (this.characterVoices[character.id]) {
            return this.characterVoices[character.id];
        }
        
        const voices = window.speechSynthesis.getVoices();
        if (voices.length === 0) {
            return null; // No voices available
        }
        
        let assignedVoice = null;
        
        // Filter voices by gender if specified
        const genderVoices = voices.filter(voice => {
            if (character.gender === 'female') {
                return voice.name.toLowerCase().includes('female') || 
                       voice.name.toLowerCase().includes('woman') ||
                       voice.name.toLowerCase().includes('girl');
            } else if (character.gender === 'male') {
                return voice.name.toLowerCase().includes('male') || 
                       voice.name.toLowerCase().includes('man') ||
                       voice.name.toLowerCase().includes('boy');
            }
            return true; // No gender filtering
        });
        
        // If we have matching gender voices, use those, otherwise fall back to all voices
        const voicePool = genderVoices.length > 0 ? genderVoices : voices;
        
        // Use seed to deterministically select a voice
        if (character.imageSeed) {
            // Use the character's seed to choose a consistent voice
            const index = character.imageSeed % voicePool.length;
            assignedVoice = voicePool[index];
        } else {
            // Fallback to first available appropriate voice
            assignedVoice = voicePool[0];
        }
        
        // Store the assignment
        this.characterVoices[character.id] = assignedVoice;
        
        return assignedVoice;
    }
    
    // Speak text for a character
    speak(text, character) {
        if (!this.enabled || !window.speechSynthesis) {
            return;
        }
        
        // Stop any current speech
        this.stop();
        
        // Create utterance
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Set voice
        const voice = this.assignVoiceToCharacter(character);
        if (voice) {
            utterance.voice = voice;
        }
        
        // Apply character-specific voice settings if available
        if (character.voiceSettings) {
            utterance.pitch = character.voiceSettings.pitch || 1.0;
            utterance.rate = (character.voiceSettings.rate || 1.0) * this.rate;
        } else {
            utterance.pitch = 1.0;
            utterance.rate = this.rate;
        }
        
        // Apply global settings
        utterance.volume = this.volume;
        
        // Store reference to current utterance
        this.currentUtterance = utterance;
        
        // Start speaking
        window.speechSynthesis.speak(utterance);
        
        return new Promise((resolve) => {
            utterance.onend = resolve;
        });
    }
    
    // Stop current speech
    stop() {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
            this.currentUtterance = null;
        }
    }
    
    // Toggle TTS on/off
    toggle() {
        this.enabled = !this.enabled;
        if (!this.enabled) {
            this.stop();
        }
        return this.enabled;
    }
}

// Export TextToSpeech
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { TextToSpeech };
}

