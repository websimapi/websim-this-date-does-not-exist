const locations = [
    {
        id: "seaside-cafe",
        name: "Seaside Café",
        description: "A charming café with floor-to-ceiling windows offering stunning views of the ocean.",
        atmosphere: "Relaxed, romantic, peaceful",
        details: "The gentle sound of waves and the smell of freshly brewed coffee create a soothing atmosphere. Cozy seating arrangements with plush chairs face the panoramic windows, allowing guests to watch the changing colors of the sea throughout the day. Local artwork depicting ocean scenes adorns the walls, and potted plants bring a touch of greenery to the space.",
        imagePrompt: "Wide photo of a cozy seaside café interior with large windows overlooking the ocean, warm lighting, wooden tables, comfortable chairs, coffee counter, some patrons enjoying drinks, peaceful romantic atmosphere",
        imageSeed: 7823,
        dateTimeMultiplier: 1.0, // Standard time progression
        conversationTopics: ["ocean views", "favorite coffee drinks", "local artists", "relaxing places", "morning routines"]
    },
    {
        id: "botanical-gardens",
        name: "Botanical Gardens",
        description: "Winding paths through beautiful displays of plants from around the world.",
        atmosphere: "Serene, beautiful, intimate",
        details: "A verdant oasis in the midst of the city, with carefully curated plant collections arranged in themed sections. A Japanese zen garden transitions into a tropical greenhouse, which leads to a desert succulent display. Stone benches are placed strategically throughout, offering places to sit and enjoy the surroundings. The air is rich with the scent of flowers and earthy aromas.",
        imagePrompt: "Wide photo of beautiful botanical gardens with winding paths, diverse plant collections, blooming flowers, small bridges, water features, couple walking among exotic plants, serene peaceful atmosphere",
        imageSeed: 2456,
        dateTimeMultiplier: 0.8, // Time moves a bit slower here, relaxed pace
        conversationTopics: ["favorite plants", "nature experiences", "environmental interests", "peaceful places", "travel to natural wonders"]
    },
    {
        id: "rooftop-lounge",
        name: "Rooftop Lounge",
        description: "Trendy spot offering breathtaking views of the city skyline.",
        atmosphere: "Sophisticated, trendy, exciting",
        details: "Perched on the 20th floor of a downtown building, this stylish lounge features modern furniture and ambient lighting. Fire pits provide warmth and atmosphere on cooler evenings, while signature cocktails are served by attentive staff. Music plays at a volume that allows for conversation while still creating an energetic vibe. As the sun sets, the city lights begin to twinkle below.",
        imagePrompt: "Wide photo of an elegant rooftop lounge at sunset, city skyline view, modern furniture, ambient lighting, fire pits, well-dressed people with cocktails, sophisticated atmosphere",
        imageSeed: 5119,
        dateTimeMultiplier: 1.2, // Time moves faster here, exciting atmosphere
        conversationTopics: ["city life", "ambitions", "nightlife", "dream vacations", "bucket list items"]
    },
    {
        id: "art-gallery",
        name: "Art Gallery",
        description: "Modern space showcasing works from local and international artists.",
        atmosphere: "Cultured, intellectual, inspiring",
        details: "White walls and polished concrete floors create a minimalist backdrop for the rotating exhibitions. The current show features a mix of contemporary paintings, sculptures, and multimedia installations. Gallery attendants are available to provide information about the artists and their work. The space is designed with excellent acoustics, making it quiet enough to hear your own thoughts as you contemplate the artwork.",
        imagePrompt: "Wide photo of a modern art gallery interior with white walls, spacious rooms, contemporary artwork displayed, sculptures, paintings, couple discussing art, intellectual atmosphere, soft lighting",
        imageSeed: 3962,
        dateTimeMultiplier: 0.9, // Slightly slower pace, contemplative
        conversationTopics: ["art appreciation", "creative expression", "cultural interests", "emotional responses to art", "personal aesthetics"]
    },
    {
        id: "lakeside-park",
        name: "Lakeside Park",
        description: "Picturesque park with a shimmering lake at its center.",
        atmosphere: "Natural, peaceful, casual",
        details: "Sprawling green lawns slope gently down to the shore of a crystal-clear lake. Ducks and swans glide across the water's surface, and a wooden boardwalk extends partially over the water. Mature oak and maple trees provide ample shade, while flower beds add splashes of color throughout the grounds. Families, joggers, and couples on dates share the space in harmonious coexistence.",
        imagePrompt: "Wide photo of a beautiful park with a central lake, lush green grass, mature trees, wooden boardwalk, ducks on water, benches, couples walking, natural peaceful setting",
        imageSeed: 8735,
        dateTimeMultiplier: 0.85, // Relaxed, natural pace
        conversationTopics: ["outdoor activities", "childhood memories", "wildlife", "seasons changing", "simple pleasures"]
    },
    {
        id: "vintage-arcade",
        name: "Vintage Arcade",
        description: "Step back in time in this nostalgic arcade filled with classic games.",
        atmosphere: "Playful, nostalgic, energetic",
        details: "Neon lights illuminate rows of classic arcade cabinets, each one a portal to gaming history. The constant chorus of electronic beeps, boops, and victory jingles fills the air. A change machine and snack counter occupy one wall, while high score lists are proudly displayed near the entrance. The games range from 1980s classics to early 2000s favorites, with everything from racing simulators to dance platforms.",
        imagePrompt: "Wide photo of a retro arcade interior with rows of vintage game cabinets, neon lighting, classic pinball machines, people playing games, colorful nostalgic atmosphere",
        imageSeed: 6247,
        dateTimeMultiplier: 1.3, // Time moves faster here, exciting and competitive
        conversationTopics: ["gaming memories", "friendly competition", "childhood favorites", "technology evolution", "hidden talents"]
    }
];

// Export locations
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { locations };
}

