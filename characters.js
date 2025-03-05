const characters = [
    {
        id: "emily",
        name: "Emily",
        gender: "female",
        description: "A cheerful and artistic graphic designer with dreams of opening her own art gallery.",
        interests: ["painting", "hiking", "indie music", "photography", "coffee"],
        personality: "Emily is optimistic and creative, with a warm smile that lights up the room. She's passionate about art and nature, finding beauty in the small details others might miss. While generally outgoing, she values meaningful connections over small talk.",
        background: "After graduating with a degree in Fine Arts, Emily started working as a graphic designer for a small agency. In her free time, she creates paintings that she hopes to display in her own gallery someday. She grew up in a small coastal town and moved to the city to pursue her creative ambitions.",
        imagePrompt: "Photo portrait of a cheerful young woman with shoulder-length brown hair and green eyes, artistic, creative, warm smile, casual stylish outfit, natural lighting",
        imageSeed: 4237,
        voiceSettings: {
            voice: null, // Will be assigned dynamically
            pitch: 1.1,
            rate: 1.0
        },
        relationshipStatus: "Strangers",
        relationshipScore: 0,
        memories: {}, // Will store location-specific conversation memories
        visitedLocations: []
    },
    {
        id: "james",
        name: "James",
        gender: "male",
        description: "An ambitious and witty software engineer who runs his own tech startup.",
        interests: ["technology", "rock climbing", "strategy games", "sci-fi novels", "trying new restaurants"],
        personality: "James is analytical and quick-witted, with a sharp sense of humor. He's ambitious and driven but knows when to relax and have fun. He approaches problems methodically but can think outside the box when needed.",
        background: "James studied computer science and worked for a major tech company before starting his own software business. His startup focuses on developing AI tools for small businesses. He's an avid rock climber and uses it as both exercise and a way to clear his mind from coding problems.",
        imagePrompt: "Photo portrait of a confident young man with short dark hair and glasses, intelligent expression, slight smile, casual business attire, modern office setting",
        imageSeed: 8752,
        voiceSettings: {
            voice: null, // Will be assigned dynamically
            pitch: 1.0,
            rate: 1.0
        },
        relationshipStatus: "Strangers",
        relationshipScore: 0,
        memories: {},
        visitedLocations: []
    },
    {
        id: "sophia",
        name: "Sophia",
        gender: "female",
        description: "A confident and adventurous travel journalist who has lived in five different countries.",
        interests: ["traveling", "dancing", "cooking international cuisines", "fashion", "learning languages"],
        personality: "Sophia is adventurous and outgoing, with a confident demeanor that draws people to her. She's passionate about exploring different cultures and has a gift for storytelling. While she loves excitement and new experiences, she's also thoughtful and reflective.",
        background: "Born to diplomat parents, Sophia grew up living in different countries. This inspired her to become a travel journalist, documenting her adventures for major publications. She speaks four languages fluently and is always planning her next international trip. Despite her globetrotting lifestyle, she's looking to establish deeper roots.",
        imagePrompt: "Photo portrait of a confident woman with long dark hair, multicultural features, adventurous expression, stylish travel-appropriate outfit, international setting",
        imageSeed: 6219,
        voiceSettings: {
            voice: null, // Will be assigned dynamically
            pitch: 1.05,
            rate: 1.1
        },
        relationshipStatus: "Strangers",
        relationshipScore: 0,
        memories: {},
        visitedLocations: []
    },
    {
        id: "marcus",
        name: "Marcus",
        gender: "male",
        description: "A thoughtful and creative literature professor who publishes poetry.",
        interests: ["writing poetry", "playing guitar", "documentaries", "volunteering", "quiet cafes"],
        personality: "Marcus is thoughtful and introspective, with a gentle demeanor. He chooses his words carefully and has a talent for expressing complex emotions. Though somewhat reserved at first, he's deeply caring and forms strong connections with those he trusts.",
        background: "Marcus teaches literature and creative writing at the local university. His published collections of poetry have received critical acclaim in literary circles. He volunteers teaching creative writing at community centers on weekends. Music is his second passion, and he often plays acoustic guitar at small venue open mic nights.",
        imagePrompt: "Photo portrait of a thoughtful man with medium-length wavy hair, kind eyes, contemplative expression, casual intellectual style, bookshelf background",
        imageSeed: 1394,
        voiceSettings: {
            voice: null, // Will be assigned dynamically
            pitch: 0.95,
            rate: 0.9
        },
        relationshipStatus: "Strangers",
        relationshipScore: 0,
        memories: {},
        visitedLocations: []
    },
    {
        id: "olivia",
        name: "Olivia",
        gender: "female",
        description: "An energetic and optimistic personal trainer and former college athlete.",
        interests: ["fitness", "team sports", "healthy cooking", "motivational books", "outdoor activities"],
        personality: "Olivia is energetic and positive, with an infectious enthusiasm. She's competitive but supportive, always encouraging others to reach their potential. Direct and honest, she believes in facing challenges head-on with a can-do attitude.",
        background: "Olivia was a star soccer player in college before an injury changed her career path. She channeled her passion for athletics into becoming a personal trainer and wellness coach. She runs fitness boot camps in the park and has developed a holistic approach to health that combines physical training with nutrition and mental well-being.",
        imagePrompt: "Photo portrait of an athletic woman with ponytail, bright smile, energetic posture, fitness attire, outdoor park setting",
        imageSeed: 9385,
        voiceSettings: {
            voice: null, // Will be assigned dynamically
            pitch: 1.1,
            rate: 1.15
        },
        relationshipStatus: "Strangers",
        relationshipScore: 0,
        memories: {},
        visitedLocations: []
    }
];

// Helper function to get relationship status based on score
function getRelationshipStatus(score) {
    if (score < 20) return "Strangers";
    if (score < 40) return "Acquaintances";
    if (score < 60) return "Friends";
    if (score < 80) return "Close Friends";
    return "Dating";
}

// Export characters
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { characters, getRelationshipStatus };
}

