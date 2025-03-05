// Import libraries if in Node.js environment
// In browser, this will be ignored and the libraries should be loaded via script tags
if (typeof window === 'undefined') {
    // This would be for testing in Node.js
    const { marked } = require('marked');
}

class DialogueManager {
    constructor(characters, locations) {
        this.characters = characters;
        this.locations = locations;
        this.currentCharacter = null;
        this.currentLocation = null;
        this.dateStartTime = null;
        this.dateEndTime = null;
        this.dateMaxMinutes = 10; // Default max date time in minutes
        this.conversation = [];
    }

    // Start a new date with a character at a specific location
    startDate(characterId, locationId) {
        this.currentCharacter = this.characters.find(char => char.id === characterId);
        this.currentLocation = this.locations.find(loc => loc.id === locationId);
        this.dateStartTime = new Date();
        
        // Calculate max date time based on relationship level and location
        this.calculateMaxDateTime();
        
        // Initialize conversation array
        this.conversation = [];
        
        // Return initial dialogue
        return this.generateGreeting();
    }
    
    // Calculate maximum date time based on relationship level and location multiplier
    calculateMaxDateTime() {
        const baseTime = 5; // Base time in minutes
        const relationshipBonus = Math.floor(this.currentCharacter.relationshipScore / 20) * 2; // +2 minutes for each relationship level
        const locationMultiplier = this.currentLocation.dateTimeMultiplier || 1.0;
        
        this.dateMaxMinutes = Math.round((baseTime + relationshipBonus) * locationMultiplier);
        // Ensure minimum of 1 minute and maximum of 15 minutes
        this.dateMaxMinutes = Math.max(1, Math.min(15, this.dateMaxMinutes));
        
        return this.dateMaxMinutes;
    }
    
    // Get remaining date time in minutes and seconds
    getRemainingTime() {
        if (!this.dateStartTime) return { minutes: 0, seconds: 0, percentage: 0 };
        
        const now = new Date();
        const elapsedMs = now - this.dateStartTime;
        const maxTimeMs = this.dateMaxMinutes * 60 * 1000;
        const remainingMs = maxTimeMs - elapsedMs;
        
        if (remainingMs <= 0) {
            return { minutes: 0, seconds: 0, percentage: 0, isExpired: true };
        }
        
        const totalSeconds = Math.floor(remainingMs / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const percentage = (remainingMs / maxTimeMs) * 100;
        
        return { minutes, seconds, percentage, isExpired: false };
    }
    
    // Format time as mm:ss
    formatTime(minutes, seconds) {
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    // Generate initial greeting based on character, location, and relationship
    async generateGreeting() {
        const character = this.currentCharacter;
        const location = this.currentLocation;
        const relationshipStatus = character.relationshipStatus;
        const hasVisitedLocation = character.visitedLocations.includes(location.id);
        
        let greeting = '';
        
        // Check if this is a return visit to this location
        if (hasVisitedLocation) {
            greeting = `You meet ${character.name} at the ${location.name} again. `;
            
            // Add some memory of the previous visit if it exists
            if (character.memories[location.id]) {
                greeting += `Last time you were here, you talked about ${character.memories[location.id].topic}. `;
            }
            
            greeting += `${character.name} smiles when they see you approaching.`;
        } else {
            greeting = `You arrive at the ${location.name} for your date with ${character.name}. `;
            greeting += `The atmosphere is ${location.atmosphere.toLowerCase()}. `;
            greeting += `${character.name} is already there, waiting for you.`;
            
            // Add this location to visited locations
            character.visitedLocations.push(location.id);
        }
        
        // Generate character's greeting line based on relationship status
        let characterLine = '';
        
        try {
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `You are ${character.name}, ${character.description} Your personality: ${character.personality} 
                        Your current relationship with the player is: ${relationshipStatus} (score: ${character.relationshipScore}/100).
                        You are at ${location.name}, which is ${location.description}
                        The atmosphere is ${location.atmosphere}.
                        
                        Generate a natural, in-character greeting line for ${character.name} meeting the player at this location.
                        If you've met before, be a bit more familiar. If you're dating, be more affectionate.
                        Keep it to 1-2 sentences and make it feel natural.`
                    }
                ]
            });
            
            characterLine = completion.content;
        } catch (error) {
            console.error("Error generating character greeting:", error);
            characterLine = `"Hey there! It's nice to see you here at the ${location.name}."`;
        }
        
        // Add character's dialogue to the narrative
        greeting += `\n\n${character.name}: ${characterLine}`;
        
        // Store this in conversation history
        this.conversation.push({
            speaker: character.name,
            text: characterLine,
            timestamp: new Date()
        });
        
        // Generate response options
        const responseOptions = await this.generateResponseOptions(characterLine);
        
        return {
            narrative: greeting,
            options: responseOptions,
            remainingTime: this.getRemainingTime(),
            maxTime: this.dateMaxMinutes
        };
    }
    
    // Generate response options based on current conversation, relationship, and location
    async generateResponseOptions(lastCharacterLine) {
        const character = this.currentCharacter;
        const location = this.currentLocation;
        const relationshipStatus = character.relationshipStatus;
        
        try {
            // Use LLM to generate context-appropriate response options
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `Generate 3 different response options to the following statement:
                        "${lastCharacterLine}"
                        
                        Context:
                        - You are on a date with ${character.name} at ${location.name} (${location.description})
                        - Your relationship status is: ${relationshipStatus} (score: ${character.relationshipScore}/100)
                        - ${character.name} is ${character.description}
                        - ${character.name}'s interests include: ${character.interests.join(", ")}
                        - The atmosphere is ${location.atmosphere}
                        
                        Generate 3 distinct response options:
                        1. A friendly/neutral response
                        2. A response that shows interest in ${character.name} or their interests
                        3. A response that relates to the current location
                        
                        Each option should be 1-2 sentences and feel natural.
                        Format your response as a JSON array of strings:
                        ["Option 1", "Option 2", "Option 3"]`
                    }
                ],
                json: true
            });
            
            let options = JSON.parse(completion.content);
            
            // Add custom response option
            options.push("Say something else...");
            
            return options;
            
        } catch (error) {
            console.error("Error generating response options:", error);
            return [
                "That sounds interesting! Tell me more about yourself.",
                `I'm really enjoying this time at the ${location.name}.`,
                "I've been looking forward to spending time with you.",
                "Say something else..."
            ];
        }
    }
    
    // Handle player's response and generate character's next dialogue
    async handlePlayerResponse(playerResponse, isCustom = false) {
        const character = this.currentCharacter;
        const location = this.currentLocation;
        
        // Add player's response to conversation history
        this.conversation.push({
            speaker: "Player",
            text: playerResponse,
            timestamp: new Date(),
            isCustom
        });
        
        // Check if date time has expired
        const timeRemaining = this.getRemainingTime();
        if (timeRemaining.isExpired) {
            return this.endDateDueToTime();
        }
        
        try {
            // Generate character's response based on player's input
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `You are ${character.name}, ${character.description} 
                        Your personality: ${character.personality}
                        Your interests: ${character.interests.join(", ")}
                        Your current relationship with the player is: ${character.relationshipStatus} (score: ${character.relationshipScore}/100).
                        You are at ${location.name}, which is ${location.description}
                        The atmosphere is ${location.atmosphere}.
                        
                        Recent conversation:
                        ${this.getRecentConversationText()}
                        
                        The player just said: "${playerResponse}"
                        
                        Respond naturally as ${character.name} would. Keep your response to 2-3 sentences and stay in character.
                        Also include one topic related to either your interests, the location, or something the player mentioned that you're now discussing.`
                    }
                ]
            });
            
            const responseText = completion.content;
            
            // Extract topic if possible (assuming it's included in the response)
            let responseTopic = '';
            try {
                const topicMatch = responseText.match(/Topic: (.*?)$/m);
                if (topicMatch && topicMatch[1]) {
                    responseTopic = topicMatch[1].trim();
                } else {
                    // If no explicit topic, try to extract one from the conversation
                    const topicCompletion = await websim.chat.completions.create({
                        messages: [
                            {
                                role: "system",
                                content: `Based on this dialogue:
                                Player: "${playerResponse}"
                                ${character.name}: "${responseText}"
                                
                                What is the main topic they're discussing? Provide a very brief phrase (2-5 words).`
                            }
                        ]
                    });
                    responseTopic = topicCompletion.content.trim();
                }
            } catch (error) {
                console.error("Error extracting topic:", error);
                responseTopic = "your conversation";
            }
            
            // Clean up response by removing any "Topic:" section
            const cleanResponse = responseText.replace(/Topic: .*$/m, '').trim();
            
            // Store memory of this conversation at this location
            character.memories[location.id] = {
                topic: responseTopic,
                lastConversation: new Date()
            };
            
            // Add character's response to conversation history
            this.conversation.push({
                speaker: character.name,
                text: cleanResponse,
                timestamp: new Date()
            });
            
            // Calculate relationship impact based on player's response
            const relationshipImpact = await this.calculateRelationshipImpact(playerResponse, isCustom);
            
            // Update relationship score
            const oldScore = character.relationshipScore;
            character.relationshipScore = Math.max(0, Math.min(100, oldScore + relationshipImpact));
            
            // Update relationship status if needed
            const oldStatus = character.relationshipStatus;
            character.relationshipStatus = this.getRelationshipStatus(character.relationshipScore);
            const statusChanged = oldStatus !== character.relationshipStatus;
            
            // Generate new response options
            const responseOptions = await this.generateResponseOptions(cleanResponse);
            
            return {
                characterName: character.name,
                dialogue: cleanResponse,
                options: responseOptions,
                relationshipChange: {
                    points: relationshipImpact,
                    oldScore,
                    newScore: character.relationshipScore,
                    statusChanged,
                    oldStatus,
                    newStatus: character.relationshipStatus
                },
                remainingTime: this.getRemainingTime(),
                topic: responseTopic
            };
            
        } catch (error) {
            console.error("Error generating character response:", error);
            return {
                characterName: character.name,
                dialogue: "I'm sorry, I got distracted for a moment. What were you saying?",
                options: [
                    "No problem, I was just saying I'm enjoying our time together.",
                    "I was asking about your interests.",
                    `I was commenting on this ${location.name}.`,
                    "Say something else..."
                ],
                relationshipChange: { points: 0, oldScore: character.relationshipScore, newScore: character.relationshipScore },
                remainingTime: this.getRemainingTime()
            };
        }
    }
    
    // Handle changing locations during a date
    async changeLocation(newLocationId) {
        const character = this.currentCharacter;
        const oldLocation = this.currentLocation;
        this.currentLocation = this.locations.find(loc => loc.id === newLocationId);
        const newLocation = this.currentLocation;
        
        // Add to visited locations if not already there
        if (!character.visitedLocations.includes(newLocation.id)) {
            character.visitedLocations.push(newLocation.id);
        }
        
        try {
            // Generate transition narrative
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `Generate a brief narrative describing a transition from ${oldLocation.name} (${oldLocation.description}) 
                        to ${newLocation.name} (${newLocation.description}).
                        Include both the physical movement and a brief description of the new location atmosphere (${newLocation.atmosphere}).
                        Keep it to 2-3 sentences.`
                    }
                ]
            });
            
            const transitionNarrative = completion.content;
            
            // Generate character's reaction to location change
            const reactionCompletion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `You are ${character.name}, ${character.description} 
                        Your personality: ${character.personality}
                        Your current relationship with the player is: ${character.relationshipStatus} (score: ${character.relationshipScore}/100).
                        
                        You were just at ${oldLocation.name}, and the player has suggested moving to ${newLocation.name} (${newLocation.description}).
                        The atmosphere at the new location is ${newLocation.atmosphere}.
                        
                        Generate ${character.name}'s reaction to arriving at this new location. 
                        Keep it to 1-2 sentences and make it feel natural and in-character.`
                    }
                ]
            });
            
            const characterReaction = reactionCompletion.content;
            
            // Complete narrative
            const narrative = `${transitionNarrative}\n\n${character.name}: ${characterReaction}`;
            
            // Store character's reaction in conversation history
            this.conversation.push({
                speaker: character.name,
                text: characterReaction,
                timestamp: new Date(),
                locationChange: {
                    from: oldLocation.id,
                    to: newLocation.id
                }
            });
            
            // Generate response options for the new location
            const responseOptions = await this.generateResponseOptions(characterReaction);
            
            return {
                narrative,
                options: responseOptions,
                remainingTime: this.getRemainingTime()
            };
            
        } catch (error) {
            console.error("Error handling location change:", error);
            return {
                narrative: `You and ${character.name} leave ${oldLocation.name} and head to ${newLocation.name}. The atmosphere here is ${newLocation.atmosphere.toLowerCase()}.\n\n${character.name}: "This is a nice change of scenery, isn't it?"`,
                options: [
                    "Yes, I thought you might like it here.",
                    "I've been wanting to check this place out for a while.",
                    "The atmosphere here is really nice.",
                    "Say something else..."
                ],
                remainingTime: this.getRemainingTime()
            };
        }
    }
    
    // End the date due to time expiration
    async endDateDueToTime() {
        const character = this.currentCharacter;
        const location = this.currentLocation;
        
        try {
            // Generate time expiration narrative
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `Generate a brief narrative describing how the time has passed quickly during the date with ${character.name} at ${location.name}.
                        Mention something about checking the time or noticing how late it's gotten.
                        Keep it to 2 sentences.`
                    }
                ]
            });
            
            const timeNarrative = completion.content;
            
            // Generate character's reaction to the date ending
            const reactionCompletion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `You are ${character.name}, ${character.description} 
                        Your personality: ${character.personality}
                        Your current relationship with the player is: ${character.relationshipStatus} (score: ${character.relationshipScore}/100).
                        
                        You've been on a date at ${location.name}, and now time has run out and the date is ending.
                        Generate ${character.name}'s line about needing to leave, but express that they enjoyed the time together.
                        Make it feel natural and in-character. Keep it to 1-2 sentences.`
                    }
                ]
            });
            
            const characterReaction = reactionCompletion.content;
            
            // Complete narrative
            const narrative = `${timeNarrative}\n\n${character.name}: ${characterReaction}`;
            
            this.dateEndTime = new Date();
            
            return {
                isTimeUp: true,
                narrative,
                character: character,
                location: location,
                duration: Math.round((this.dateEndTime - this.dateStartTime) / (60 * 1000)), // in minutes
                relationshipScore: character.relationshipScore,
                relationshipStatus: character.relationshipStatus
            };
            
        } catch (error) {
            console.error("Error ending date due to time:", error);
            this.dateEndTime = new Date();
            
            return {
                isTimeUp: true,
                narrative: `You realize how quickly time has passed during your date with ${character.name}.\n\n${character.name}: "I hadn't noticed the time! I should really get going, but I had a wonderful time with you."`,
                character: character,
                location: location,
                duration: Math.round((this.dateEndTime - this.dateStartTime) / (60 * 1000)), // in minutes
                relationshipScore: character.relationshipScore,
                relationshipStatus: character.relationshipStatus
            };
        }
    }
    
    // End the date by player choice
    async endDateByChoice() {
        const character = this.currentCharacter;
        const location = this.currentLocation;
        
        this.dateEndTime = new Date();
        
        // Generate farewell options based on relationship
        const farewellOptions = await this.generateFarewellOptions();
        
        return {
            isTimeUp: false,
            character: character,
            location: location,
            duration: Math.round((this.dateEndTime - this.dateStartTime) / (60 * 1000)), // in minutes
            relationshipScore: character.relationshipScore,
            relationshipStatus: character.relationshipStatus,
            farewellOptions: farewellOptions
        };
    }
    
    // Handle player's farewell choice
    async handleFarewellChoice(farewell, isCustom = false) {
        const character = this.currentCharacter;
        
        try {
            // Generate character's response to farewell
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `You are ${character.name}, ${character.description} 
                        Your personality: ${character.personality}
                        Your current relationship with the player is: ${character.relationshipStatus} (score: ${character.relationshipScore}/100).
                        
                        The player is ending your date and has said: "${farewell}"
                        
                        Generate ${character.name}'s final response to end the date. 
                        If they're interested in the player romantically (relationship score > 40), hint at wanting to meet again.
                        If they're dating (relationship score > 80), be more affectionate.
                        Keep it to 1-2 sentences and make it feel natural and in-character.`
                    }
                ]
            });
            
            const characterResponse = completion.content;
            
            // Calculate relationship impact of farewell
            const relationshipImpact = await this.calculateRelationshipImpact(farewell, isCustom, true);
            
            // Update relationship score
            const oldScore = character.relationshipScore;
            character.relationshipScore = Math.max(0, Math.min(100, oldScore + relationshipImpact));
            
            // Update relationship status if needed
            character.relationshipStatus = this.getRelationshipStatus(character.relationshipScore);
            
            return {
                characterResponse,
                relationshipChange: {
                    points: relationshipImpact,
                    oldScore,
                    newScore: character.relationshipScore
                }
            };
            
        } catch (error) {
            console.error("Error handling farewell:", error);
            return {
                characterResponse: `It was really nice spending time with you. Hope to see you again soon!`,
                relationshipChange: { points: 1, oldScore: character.relationshipScore, newScore: character.relationshipScore + 1 }
            };
        }
    }
    
    // Generate farewell options
    async generateFarewellOptions() {
        const character = this.currentCharacter;
        const relationshipStatus = character.relationshipStatus;
        
        try {
            // Use LLM to generate context-appropriate farewell options
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `Generate 3 different farewell options for ending a date with ${character.name}.
                        
                        Context:
                        - Your relationship status is: ${relationshipStatus} (score: ${character.relationshipScore}/100)
                        - ${character.name} is ${character.description}
                        
                        Generate 3 distinct farewell options:
                        1. A polite/friendly farewell
                        2. A farewell that expresses you had a good time
                        3. A farewell appropriate to the relationship level (more romantic if closer relationship)
                        
                        Each option should be 1-2 sentences and feel natural.
                        Format your response as a JSON array of strings:
                        ["Option 1", "Option 2", "Option 3"]`
                    }
                ],
                json: true
            });
            
            let options = JSON.parse(completion.content);
            
            // Add custom response option
            options.push("Say something else...");
            
            return options;
            
        } catch (error) {
            console.error("Error generating farewell options:", error);
            return [
                "I had a really nice time today. Thanks for hanging out.",
                "I should get going, but I enjoyed spending time with you.",
                "I'm looking forward to seeing you again soon.",
                "Say something else..."
            ];
        }
    }
    
    // Calculate relationship impact of player's response
    async calculateRelationshipImpact(playerResponse, isCustom = false, isFarewell = false) {
        const character = this.currentCharacter;
        
        if (!isCustom) {
            // Default options generally have predetermined impacts
            if (playerResponse.includes("Say something else...")) {
                return 0; // Neutral for choosing custom input
            }
            
            // For pre-generated options, calculate based on response content
            try {
                const completion = await websim.chat.completions.create({
                    messages: [
                        {
                            role: "system",
                            content: `Analyze this player response to ${character.name} (${character.description}) during a date:
                            "${playerResponse}"
                            
                            Consider:
                            - ${character.name}'s interests: ${character.interests.join(", ")}
                            - ${character.name}'s personality: ${character.personality}
                            
                            Rate how ${character.name} would receive this response on a scale:
                            - Very Positive (+5): Shows deep understanding of character's interests/personality
                            - Positive (+3): Shows interest in getting to know the character better
                            - Neutral (+1): Polite but generic
                            - Negative (-2): Disinterested or slightly offensive
                            
                            Return only a number: 5, 3, 1, or -2.`
                        }
                    ]
                });
                
                const impact = parseInt(completion.content.trim());
                return isNaN(impact) ? 1 : impact; // Default to neutral if parsing fails
                
            } catch (error) {
                console.error("Error calculating relationship impact:", error);
                return 1; // Default to small positive
            }
        } else {
            // For custom inputs, do a more detailed analysis
            try {
                const completion = await websim.chat.completions.create({
                    messages: [
                        {
                            role: "system",
                            content: `Analyze this player's custom ${isFarewell ? 'farewell' : 'response'} to ${character.name} during a date:
                            "${playerResponse}"
                            
                            Consider:
                            - ${character.name}'s interests: ${character.interests.join(", ")}
                            - ${character.name}'s personality: ${character.personality}
                            - Current relationship: ${character.relationshipStatus}
                            
                            How would this impact the relationship? Rate on this scale:
                            - Very Positive (+5): Perfect response that aligns with character interests/personality
                            - Positive (+3): Good response showing interest in the character
                            - Slightly Positive (+1): Basic pleasant response
                            - Neutral (0): Neither good nor bad
                            - Negative (-2): Disinterested, inappropriate, or offensive
                            - Very Negative (-5): Extremely rude or completely misaligned with character
                            
                            Return only a number between -5 and +5.`
                        }
                    ]
                });
                
                const impact = parseInt(completion.content.trim());
                return isNaN(impact) ? 0 : impact; // Default to neutral if parsing fails
                
            } catch (error) {
                console.error("Error calculating relationship impact for custom input:", error);
                return 0; // Default to neutral
            }
        }
    }
    
    // Get relationship status based on score
    getRelationshipStatus(score) {
        if (score < 20) return "Strangers";
        if (score < 40) return "Acquaintances";
        if (score < 60) return "Friends";
        if (score < 80) return "Close Friends";
        return "Dating";
    }
    
    // Get recent conversation text for context
    getRecentConversationText(limit = 6) {
        // Get the most recent X conversation entries
        const recentConversation = this.conversation.slice(-limit);
        
        return recentConversation.map(entry => 
            `${entry.speaker}: "${entry.text}"`
        ).join("\n");
    }
    
    // Generate a date summary
    async generateDateSummary() {
        const character = this.currentCharacter;
        const location = this.currentLocation;
        const relationshipStatus = character.relationshipStatus;
        const relationshipScore = character.relationshipScore;
        
        try {
            // Use the conversation history to generate a summary
            const completion = await websim.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `Generate a brief summary of a date with ${character.name} at ${location.name}.
                        
                        Context:
                        - ${character.name} is ${character.description}
                        - The date took place at ${location.name} (${location.description})
                        - The current relationship status is: ${relationshipStatus} (score: ${relationshipScore}/100)
                        - Recent conversation topics: ${Object.values(character.memories)
                            .map(m => m.topic)
                            .filter(Boolean)
                            .slice(0, 3)
                            .join(", ")}
                        
                        Generate a 2-3 sentence summary of how the date went, keeping in mind the relationship level.
                        Include one specific detail about what was discussed or an activity they did.`
                    }
                ]
            });
            
            return completion.content;
            
        } catch (error) {
            console.error("Error generating date summary:", error);
            return `You had a nice time with ${character.name} at the ${location.name}. The conversation flowed ${relationshipScore > 50 ? 'naturally' : 'somewhat awkwardly'}, and you got to know each other ${relationshipScore > 60 ? 'better' : 'a little'}.`;
        }
    }
}

// Export DialogueManager
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DialogueManager };
}

