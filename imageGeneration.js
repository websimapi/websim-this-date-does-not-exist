class ImageGenerator {
    constructor() {
        this.characterCache = {}; // Cache character images by ID
        this.locationCache = {}; // Cache location images by ID
        this.retryLimit = 3; // Maximum retries for failed image generation
    }
    
    // Generate character image
    async generateCharacterImage(character) {
        // Check cache first
        if (this.characterCache[character.id]) {
            return this.characterCache[character.id];
        }
        
        const prompt = character.imagePrompt;
        const seed = character.imageSeed;
        
        try {
            const result = await this.generateImage(prompt, "1:1", seed);
            this.characterCache[character.id] = result;
            return result;
        } catch (error) {
            console.error(`Failed to generate image for character ${character.id}:`, error);
            return this.getPlaceholderImage(character.gender);
        }
    }
    
    // Generate location image
    async generateLocationImage(location) {
        // Check cache first
        if (this.locationCache[location.id]) {
            return this.locationCache[location.id];
        }
        
        const prompt = location.imagePrompt;
        const seed = location.imageSeed;
        
        try {
            const result = await this.generateImage(prompt, "16:9", seed);
            this.locationCache[location.id] = result;
            return result;
        } catch (error) {
            console.error(`Failed to generate image for location ${location.id}:`, error);
            return this.getLocationPlaceholderImage();
        }
    }
    
    // Main image generation function
    async generateImage(prompt, aspectRatio = "1:1", seed = null, retryCount = 0) {
        try {
            const result = await websim.imageGen({
                prompt: prompt,
                aspect_ratio: aspectRatio,
                seed: seed
            });
            
            return result.url;
        } catch (error) {
            console.error("Image generation error:", error);
            
            // Retry with backoff if under retry limit
            if (retryCount < this.retryLimit) {
                const backoffTime = Math.pow(2, retryCount) * 1000; // Exponential backoff
                console.log(`Retrying image generation in ${backoffTime}ms...`);
                
                return new Promise((resolve) => {
                    setTimeout(async () => {
                        try {
                            const result = await this.generateImage(prompt, aspectRatio, seed, retryCount + 1);
                            resolve(result);
                        } catch (retryError) {
                            resolve(this.getPlaceholderImage()); // Fall back to placeholder after all retries
                        }
                    }, backoffTime);
                });
            } else {
                // Return placeholder after all retries fail
                return this.getPlaceholderImage();
            }
        }
    }
    
    // Get placeholder image for characters
    getPlaceholderImage(gender = 'neutral') {
        // Simple SVG placeholders based on gender
        if (gender === 'female') {
            return 'data:image/svg+xml,' + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
                    <rect width="100%" height="100%" fill="#ffc2d4"/>
                    <circle cx="200" cy="150" r="70" fill="#ff6b9a"/>
                    <rect x="130" y="220" width="140" height="160" rx="20" fill="#ff6b9a"/>
                    <text x="200" y="350" font-family="Arial" font-size="24" text-anchor="middle" fill="#fff">Character Image</text>
                </svg>
            `);
        } else if (gender === 'male') {
            return 'data:image/svg+xml,' + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
                    <rect width="100%" height="100%" fill="#c2d1ff"/>
                    <circle cx="200" cy="150" r="70" fill="#6b88ff"/>
                    <rect x="130" y="220" width="140" height="160" rx="10" fill="#6b88ff"/>
                    <text x="200" y="350" font-family="Arial" font-size="24" text-anchor="middle" fill="#fff">Character Image</text>
                </svg>
            `);
        } else {
            return 'data:image/svg+xml,' + encodeURIComponent(`
                <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
                    <rect width="100%" height="100%" fill="#e0e0e0"/>
                    <circle cx="200" cy="150" r="70" fill="#999"/>
                    <rect x="130" y="220" width="140" height="160" rx="15" fill="#999"/>
                    <text x="200" y="350" font-family="Arial" font-size="24" text-anchor="middle" fill="#fff">Character Image</text>
                </svg>
            `);
        }
    }
    
    // Get placeholder image for locations
    getLocationPlaceholderImage() {
        return 'data:image/svg+xml,' + encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
                <rect width="100%" height="100%" fill="#e0e0e0"/>
                <rect x="100" y="150" width="200" height="150" fill="#ccc"/>
                <rect x="350" y="100" width="150" height="200" fill="#999"/>
                <rect x="550" y="175" width="150" height="125" fill="#bbb"/>
                <polyline points="0,450 800,450" stroke="#666" stroke-width="2"/>
                <text x="400" y="225" font-family="Arial" font-size="30" text-anchor="middle" fill="#666">Location Image</text>
            </svg>
        `);
    }
    
    // Clear image caches
    clearCaches() {
        this.characterCache = {};
        this.locationCache = {};
    }
}

// Export ImageGenerator
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ImageGenerator };
}

