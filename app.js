document.addEventListener('DOMContentLoaded', function() {
    // Game state
    let gameState = {
        characters: characters,
        locations: locations,
        selectedCharacter: null,
        selectedLocation: null,
        currentScreen: 'loading',
        dialogue: null,
        settings: null
    };
    
    // Initialize managers
    const imageGenerator = new ImageGenerator();
    const tts = new TextToSpeech();
    const saveManager = new SaveManager();
    const dialogueManager = new DialogueManager(characters, locations);
    
    // DOM elements
    const screens = {
        loading: document.getElementById('loading-screen'),
        mainMenu: document.getElementById('main-menu'),
        characterSelect: document.getElementById('character-select'),
        locationSelect: document.getElementById('location-select'),
        dateScreen: document.getElementById('date-screen'),
        dateEndScreen: document.getElementById('date-end-screen')
    };
    
    const settingsModal = document.getElementById('settings-modal');
    const confirmModal = document.getElementById('confirm-modal');
    
    // Initialize the game
    init();
    
    async function init() {
        // Initialize TTS
        tts.init();
        
        // Load saved settings
        gameState.settings = saveManager.loadSettings();
        
        // Apply settings
        tts.setSettings(gameState.settings.tts);
        
        // Update settings UI
        updateSettingsUI();
        
        // Load saved game data
        const savedData = saveManager.loadGameData();
        if (savedData) {
            gameState.characters = saveManager.applyLoadedData(gameState.characters, savedData);
        }
        
        // Set up event listeners
        setupEventListeners();
        
        // Complete initialization and show main menu
        setTimeout(() => {
            showScreen('mainMenu');
        }, 1500); // Short delay to show loading screen
    }
    
    // Show the specified screen
    function showScreen(screenName) {
        // Hide all screens
        for (const screen in screens) {
            screens[screen].style.display = 'none';
        }
        
        // Show the requested screen
        screens[screenName].style.display = 'flex';
        gameState.currentScreen = screenName;
        
        // Special handling for specific screens
        if (screenName === 'characterSelect') {
            renderCharacterSelect();
        } else if (screenName === 'locationSelect') {
            renderLocationSelect();
        }
    }
    
    // Set up all event listeners
    function setupEventListeners() {
        // Main menu buttons
        document.getElementById('start-game').addEventListener('click', () => showScreen('characterSelect'));
        document.getElementById('settings-button').addEventListener('click', showSettingsModal);
        document.getElementById('reset-progress').addEventListener('click', promptResetProgress);
        
        // Character selection screen
        document.getElementById('back-to-menu').addEventListener('click', () => showScreen('mainMenu'));
        
        // Location selection screen
        document.getElementById('back-to-characters').addEventListener('click', () => showScreen('characterSelect'));
        
        // Date screen controls
        document.getElementById('change-location').addEventListener('click', showLocationChangeModal);
        document.getElementById('end-date').addEventListener('click', endDate);
        
        // Date end screen
        document.getElementById('return-to-character-select').addEventListener('click', () => showScreen('characterSelect'));
        
        // Settings modal
        document.getElementById('close-settings').addEventListener('click', saveAndCloseSettings);
        document.getElementById('tts-enabled').addEventListener('change', updateTTSState);
        document.getElementById('tts-volume').addEventListener('input', updateTTSVolume);
        document.getElementById('tts-rate').addEventListener('input', updateTTSRate);
        document.getElementById('text-speed').addEventListener('input', updateTextSpeed);
        
        // Confirm modal
        document.getElementById('confirm-yes').addEventListener('click', handleConfirmYes);
        document.getElementById('confirm-no').addEventListener('click', closeConfirmModal);
        
        // Custom input
        document.getElementById('send-custom-input').addEventListener('click', sendCustomInput);
        document.getElementById('custom-input').addEventListener('keypress', e => {
            if (e.key === 'Enter') sendCustomInput();
        });
        
        // Custom farewell
        document.getElementById('send-custom-farewell').addEventListener('click', sendCustomFarewell);
        document.getElementById('custom-farewell').addEventListener('keypress', e => {
            if (e.key === 'Enter') sendCustomFarewell();
        });
    }
    
    // Render character selection screen
    async function renderCharacterSelect() {
        const characterList = document.getElementById('character-list');
        characterList.innerHTML = '';
        
        for (const character of gameState.characters) {
            const card = document.createElement('div');
            card.className = 'character-card';
            card.dataset.id = character.id;
            
            const imageContainer = document.createElement('div');
            imageContainer.className = 'card-image';
            
            // Add loading overlay
            const loadingOverlay = document.createElement('div');
            loadingOverlay.className = 'loading-overlay';
            loadingOverlay.innerHTML = '<div class="loading-spinner"></div>';
            imageContainer.appendChild(loadingOverlay);
            
            const img = document.createElement('img');
            img.alt = character.name;
            imageContainer.appendChild(img);
            
            const content = document.createElement('div');
            content.className = 'card-content';
            
            content.innerHTML = `
                <h2>${character.name}</h2>
                <p>${character.description}</p>
                <p class="relationship-label">
                    <span>Relationship: ${character.relationshipStatus}</span>
                    <span>${Math.round(character.relationshipScore)}%</span>
                </p>
                <div class="relationship-indicator">
                    <div class="relationship-progress" style="width: ${character.relationshipScore}%"></div>
                </div>
            `;
            
            card.appendChild(imageContainer);
            card.appendChild(content);
            
            // Add click event
            card.addEventListener('click', () => selectCharacter(character.id));
            
            characterList.appendChild(card);
            
            // Generate and set character image
            try {
                const imageUrl = await imageGenerator.generateCharacterImage(character);
                img.src = imageUrl;
                loadingOverlay.style.display = 'none';
            } catch (error) {
                console.error(`Error loading image for ${character.name}:`, error);
                loadingOverlay.style.display = 'none';
                img.src = imageGenerator.getPlaceholderImage(character.gender);
            }
        }
    }
    
    // Handle character selection
    function selectCharacter(characterId) {
        gameState.selectedCharacter = gameState.characters.find(char => char.id === characterId);
        
        // Update preview in location selection screen
        updateCharacterPreview();
        
        // Show location selection screen
        showScreen('locationSelect');
    }
    
    // Update character preview in location selection
    async function updateCharacterPreview() {
        const character = gameState.selectedCharacter;
        if (!character) return;
        
        const previewContainer = document.getElementById('selected-character-preview');
        const relationshipStatus = document.querySelector('#relationship-info #relationship-status span');
        const relationshipBar = document.getElementById('relationship-bar');
        
        // Set relationship info
        relationshipStatus.textContent = character.relationshipStatus;
        relationshipBar.style.width = `${character.relationshipScore}%`;
        
        // Set preview image
        try {
            const imageUrl = await imageGenerator.generateCharacterImage(character);
            previewContainer.innerHTML = `<img src="${imageUrl}" alt="${character.name}">`;
        } catch (error) {
            console.error(`Error loading preview image for ${character.name}:`, error);
            previewContainer.innerHTML = `<img src="${imageGenerator.getPlaceholderImage(character.gender)}" alt="${character.name}">`;
        }
    }
    
    // Render location selection screen
    async function renderLocationSelect() {
        const locationList = document.getElementById('location-list');
        locationList.innerHTML = '';
        
        for (const location of gameState.locations) {
            const card = document.createElement('div');
            card.className = 'location-card';
            card.dataset.id = location.id;
            
            const imageContainer = document.createElement('div');
            imageContainer.className = 'card-image';
            
            // Add loading overlay
            const loadingOverlay = document.createElement('div');
            loadingOverlay.className = 'loading-overlay';
            loadingOverlay.innerHTML = '<div class="loading-spinner"></div>';
            imageContainer.appendChild(loadingOverlay);
            
            const img = document.createElement('img');
            img.alt = location.name;
            imageContainer.appendChild(img);
            
            const content = document.createElement('div');
            content.className = 'card-content';
            
            content.innerHTML = `
                <h2>${location.name}</h2>
                <p>${location.description}</p>
                <p><small>Atmosphere: ${location.atmosphere}</small></p>
            `;
            
            card.appendChild(imageContainer);
            card.appendChild(content);
            
            // Add click event
            card.addEventListener('click', () => selectLocation(location.id));
            
            locationList.appendChild(card);
            
            // Generate and set location image
            try {
                const imageUrl = await imageGenerator.generateLocationImage(location);
                img.src = imageUrl;
                loadingOverlay.style.display = 'none';
            } catch (error) {
                console.error(`Error loading image for ${location.name}:`, error);
                loadingOverlay.style.display = 'none';
                img.src = imageGenerator.getLocationPlaceholderImage();
            }
        }
    }
    
    // Handle location selection
    async function selectLocation(locationId) {
        gameState.selectedLocation = gameState.locations.find(loc => loc.id === locationId);
        
        // Show loading screen temporarily
        showScreen('loading');
        document.getElementById('loading-message').textContent = 'Preparing your date...';
        
        // Start the date
        try {
            // Start date in dialogue manager
            const initialDialogue = await dialogueManager.startDate(
                gameState.selectedCharacter.id, 
                gameState.selectedLocation.id
            );
            
            // Set up date screen
            await setupDateScreen(initialDialogue);
            
            // Show date screen
            showScreen('dateScreen');
            
            // Start date timer
            startDateTimer();
        } catch (error) {
            console.error("Error starting date:", error);
            
            // Show error message and return to location select
            alert("There was an error starting the date. Please try again.");
            showScreen('locationSelect');
        }
    }
    
    // Set up the date screen with initial dialogue
    async function setupDateScreen(dialogueData) {
        const character = gameState.selectedCharacter;
        const location = gameState.selectedLocation;
        
        // Set character info
        document.getElementById('character-name').textContent = character.name;
        document.getElementById('character-status').querySelector('span').textContent = character.relationshipStatus;
        
        // Set date time display
        document.getElementById('current-time').textContent = formatTime(dialogueData.remainingTime.minutes, dialogueData.remainingTime.seconds);
        document.getElementById('max-time').textContent = `/ ${formatTime(dialogueData.maxTime, 0)}`;
        
        // Set location image
        const locationContainer = document.getElementById('location-image-container');
        try {
            const locationImage = await imageGenerator.generateLocationImage(location);
            locationContainer.innerHTML = `<img src="${locationImage}" alt="${location.name}">`;
        } catch (error) {
            console.error(`Error loading location image for ${location.name}:`, error);
            locationContainer.innerHTML = `<img src="${imageGenerator.getLocationPlaceholderImage()}" alt="${location.name}">`;
        }
        
        // Set character image
        const characterContainer = document.getElementById('character-image-container');
        try {
            const characterImage = await imageGenerator.generateCharacterImage(character);
            characterContainer.innerHTML = `<img src="${characterImage}" alt="${character.name}">`;
        } catch (error) {
            console.error(`Error loading character image for ${character.name}:`, error);
            characterContainer.innerHTML = `<img src="${imageGenerator.getPlaceholderImage(character.gender)}" alt="${character.name}">`;
        }
        
        // Set initial dialogue
        await displayDialogue(dialogueData.narrative);
        
        // Set response options
        setDialogueOptions(dialogueData.options);
    }
    
    // Display dialogue with typing effect
    async function displayDialogue(text) {
        const dialogueContainer = document.getElementById('dialogue-text');
        dialogueContainer.innerHTML = '';
        
        // If TTS is enabled and text contains character dialogue (indicated by "Name: ")
        if (tts.enabled && text.includes(gameState.selectedCharacter.name + ': ')) {
            // Extract the character's dialogue
            const dialogueMatch = text.match(new RegExp(`${gameState.selectedCharacter.name}: "(.*?)"`));
            if (dialogueMatch && dialogueMatch[1]) {
                const characterSpeech = dialogueMatch[1];
                // Speak the dialogue
                tts.speak(characterSpeech, gameState.selectedCharacter);
            }
        }
        
        // Convert markdown to HTML
        let htmlContent;
        try {
            htmlContent = marked.parse(text);
        } catch (error) {
            console.error("Error parsing markdown:", error);
            htmlContent = text;
        }
        
        // Calculate typing speed based on settings
        const textSpeed = gameState.settings.textSpeed;
        const delay = 100 - textSpeed; // 0-100 to 100-0 ms
        
        // If very fast text speed, just show it all at once
        if (delay < 10) {
            dialogueContainer.innerHTML = htmlContent;
            return;
        }
        
        // Create a temporary div to hold the HTML content
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlContent;
        
        // Get all text nodes
        const textNodes = [];
        const getTextNodes = (node) => {
            if (node.nodeType === 3) { // Text node
                textNodes.push(node);
            } else {
                for (const child of node.childNodes) {
                    getTextNodes(child);
                }
            }
        };
        getTextNodes(tempDiv);
        
        // Clone the structure but without text content
        dialogueContainer.innerHTML = tempDiv.innerHTML.replace(/\S/g, '');
        
        // Get the corresponding text nodes in the actual DOM
        const domTextNodes = [];
        const getDomTextNodes = (node) => {
            if (node.nodeType === 3) { // Text node
                domTextNodes.push(node);
            } else {
                for (const child of node.childNodes) {
                    getDomTextNodes(child);
                }
            }
        };
        getDomTextNodes(dialogueContainer);
        
        // Type each text node
        for (let i = 0; i < textNodes.length; i++) {
            const originalText = textNodes[i].nodeValue;
            const domNode = domTextNodes[i];
            
            domNode.nodeValue = '';
            
            for (let j = 0; j < originalText.length; j++) {
                await new Promise(resolve => setTimeout(resolve, delay));
                domNode.nodeValue += originalText[j];
            }
        }
    }
    
    // Set dialogue options
    function setDialogueOptions(options) {
        const optionsContainer = document.getElementById('dialogue-options');
        const customInputContainer = document.getElementById('custom-input-container');
        
        optionsContainer.innerHTML = '';
        
        options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'dialogue-option';
            optionElement.textContent = option;
            
            if (option === "Say something else...") {
                optionElement.addEventListener('click', () => {
                    // Show custom input
                    optionsContainer.style.display = 'none';
                    customInputContainer.style.display = 'flex';
                    document.getElementById('custom-input').focus();
                });
            } else {
                optionElement.addEventListener('click', () => selectDialogueOption(option));
            }
            
            optionsContainer.appendChild(optionElement);
        });
        
        // Reset and hide custom input
        document.getElementById('custom-input').value = '';
        customInputContainer.style.display = 'none';
        optionsContainer.style.display = 'flex';
    }
    
    // Handle dialogue option selection
    async function selectDialogueOption(option) {
        // Disable options while processing
        const optionsContainer = document.getElementById('dialogue-options');
        optionsContainer.style.pointerEvents = 'none';
        
        // Display player's choice
        await displayDialogue(`You: "${option}"`);
        
        // Process response
        const response = await dialogueManager.handlePlayerResponse(option);
        
        // Display character's response
        await displayDialogue(`${response.characterName}: "${response.dialogue}"`);
        
        // Show relationship change if significant
        if (Math.abs(response.relationshipChange.points) > 1) {
            const changeElement = document.createElement('div');
            changeElement.className = 'relationship-change-notification';
            changeElement.textContent = response.relationshipChange.points > 0 
                ? `Relationship +${response.relationshipChange.points}` 
                : `Relationship ${response.relationshipChange.points}`;
            changeElement.style.color = response.relationshipChange.points > 0 ? 'green' : 'red';
            
            document.getElementById('dialogue-text').appendChild(changeElement);
            
            // Update character status display if changed
            if (response.relationshipChange.statusChanged) {
                document.getElementById('character-status').querySelector('span').textContent = response.relationshipChange.newStatus;
                
                // Add status change notification
                const statusElement = document.createElement('div');
                statusElement.className = 'status-change-notification';
                statusElement.textContent = `Relationship status changed to ${response.relationshipChange.newStatus}!`;
                document.getElementById('dialogue-text').appendChild(statusElement);
            }
        }
        
        // Update date time display
        document.getElementById('current-time').textContent = formatTime(
            response.remainingTime.minutes, 
            response.remainingTime.seconds
        );
        
        // Enable options and show new choices
        optionsContainer.style.pointerEvents = 'auto';
        setDialogueOptions(response.options);
    }
    
    // Handle custom input submission
    async function sendCustomInput() {
        const customInput = document.getElementById('custom-input');
        const inputText = customInput.value.trim();
        
        if (!inputText) return;
        
        // Hide input box
        document.getElementById('custom-input-container').style.display = 'none';
        
        // Display player's input
        await displayDialogue(`You: "${inputText}"`);
        
        // Process response with custom flag
        const response = await dialogueManager.handlePlayerResponse(inputText, true);
        
        // Display character's response
        await displayDialogue(`${response.characterName}: "${response.dialogue}"`);
        
        // Show relationship change
        const changeElement = document.createElement('div');
        changeElement.className = 'relationship-change-notification';
        changeElement.textContent = response.relationshipChange.points > 0 
            ? `Relationship +${response.relationshipChange.points}` 
            : `Relationship ${response.relationshipChange.points}`;
        changeElement.style.color = response.relationshipChange.points > 0 ? 'green' : 'red';
        
        document.getElementById('dialogue-text').appendChild(changeElement);
        
        // Update character status display if changed
        if (response.relationshipChange.statusChanged) {
            document.getElementById('character-status').querySelector('span').textContent = response.relationshipChange.newStatus;
            
            // Add status change notification
            const statusElement = document.createElement('div');
            statusElement.className = 'status-change-notification';
            statusElement.textContent = `Relationship status changed to ${response.relationshipChange.newStatus}!`;
            document.getElementById('dialogue-text').appendChild(statusElement);
        }
        
        // Update date time display
        document.getElementById('current-time').textContent = formatTime(
            response.remainingTime.minutes, 
            response.remainingTime.seconds
        );
        
        // Show new dialogue options
        document.getElementById('dialogue-options').style.display = 'flex';
        setDialogueOptions(response.options);
    }
    
    // Show location change modal
    function showLocationChangeModal() {
        // Stop any current TTS
        tts.stop();
        
        // Set up confirm modal for location change
        document.getElementById('confirm-title').textContent = 'Change Location';
        document.getElementById('confirm-message').textContent = 'Would you like to continue your date at a different location?';
        
        // Set up confirm handlers
        const confirmYesBtn = document.getElementById('confirm-yes');
        confirmYesBtn.dataset.action = 'change-location';
        
        // Show modal
        confirmModal.style.display = 'flex';
    }
    
    // Start date timer
    function startDateTimer() {
        // Clear any existing timer
        if (gameState.dateTimer) {
            clearInterval(gameState.dateTimer);
        }
        
        // Start new timer
        gameState.dateTimer = setInterval(async () => {
            // Get remaining time
            const timeRemaining = dialogueManager.getRemainingTime();
            
            // Update time display
            document.getElementById('current-time').textContent = formatTime(
                timeRemaining.minutes,
                timeRemaining.seconds
            );
            
            // If time expired, end the date
            if (timeRemaining.isExpired) {
                clearInterval(gameState.dateTimer);
                await endDateDueToTime();
            }
        }, 1000);
    }
    
    // Format time as mm:ss
    function formatTime(minutes, seconds) {
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
    
    // End date by player choice
    async function endDate() {
        // Stop any current TTS
        tts.stop();
        
        // Set up confirm modal for ending date
        document.getElementById('confirm-title').textContent = 'End Date';
        document.getElementById('confirm-message').textContent = 'Are you sure you want to end the date now?';
        
        // Set up confirm handlers
        const confirmYesBtn = document.getElementById('confirm-yes');
        confirmYesBtn.dataset.action = 'end-date';
        
        // Show modal
        confirmModal.style.display = 'flex';
    }
    
    // Process date ending by player choice
    async function processEndDate() {
        // Stop timer
        if (gameState.dateTimer) {
            clearInterval(gameState.dateTimer);
        }
        
        // Get date end results
        const endResults = await dialogueManager.endDateByChoice();
        
        // Show date end screen with farewell options
        showDateEndScreen(endResults);
    }
    
    // End date due to time expiration
    async function endDateDueToTime() {
        // Stop timer
        if (gameState.dateTimer) {
            clearInterval(gameState.dateTimer);
        }
        
        // Get time expiration results
        const timeUpResults = await dialogueManager.endDateDueToTime();
        
        // Display final dialogue
        await displayDialogue(timeUpResults.narrative);
        
        // Show date end screen
        setTimeout(() => {
            showDateEndScreen(timeUpResults);
        }, 2000);
    }
    
    // Show date end screen
    async function showDateEndScreen(endResults) {
        // Stop any current TTS
        tts.stop();
        
        // Generate date summary
        const dateSummary = await dialogueManager.generateDateSummary();
        
        // Set up date end screen
        const summaryElem = document.getElementById('date-summary');
        summaryElem.innerHTML = `<h2>Date Summary</h2><p>${dateSummary}</p>`;
        
        const changeElem = document.getElementById('relationship-change');
        changeElem.innerHTML = `
            <h2>Relationship Status</h2>
            <p>Current Status: <strong>${endResults.relationshipStatus}</strong></p>
            <p>Relationship Score: ${Math.round(endResults.relationshipScore)}%</p>
            <div class="relationship-indicator">
                <div class="relationship-progress" style="width: ${endResults.relationshipScore}%"></div>
            </div>
        `;
        
        // If date ended by time, skip farewell
        if (endResults.isTimeUp) {
            document.getElementById('end-date-farewell').style.display = 'none';
        } else {
            // Show farewell options
            document.getElementById('end-date-farewell').style.display = 'block';
            setFarewellOptions(endResults.farewellOptions);
        }
        
        // Show the end screen
        showScreen('dateEndScreen');
        
        // Save game data
        saveManager.saveGameData(gameState.characters);
    }
    
    // Set farewell options
    function setFarewellOptions(options) {
        const optionsContainer = document.getElementById('farewell-options');
        const customFarewellContainer = document.getElementById('custom-farewell-container');
        
        optionsContainer.innerHTML = '';
        
        options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'farewell-option';
            optionElement.textContent = option;
            
            if (option === "Say something else...") {
                optionElement.addEventListener('click', () => {
                    // Show custom input
                    optionsContainer.style.display = 'none';
                    customFarewellContainer.style.display = 'flex';
                    document.getElementById('custom-farewell').focus();
                });
            } else {
                optionElement.addEventListener('click', () => selectFarewellOption(option));
            }
            
            optionsContainer.appendChild(optionElement);
        });
        
        // Reset and hide custom input
        document.getElementById('custom-farewell').value = '';
        customFarewellContainer.style.display = 'none';
        optionsContainer.style.display = 'flex';
    }
    
    // Handle farewell option selection
    async function selectFarewellOption(option) {
        // Disable options
        document.getElementById('farewell-options').style.pointerEvents = 'none';
        
        // Process farewell
        await processFarewell(option);
    }
    
    // Handle custom farewell submission
    async function sendCustomFarewell() {
        const customFarewell = document.getElementById('custom-farewell');
        const farewellText = customFarewell.value.trim();
        
        if (!farewellText) return;
        
        // Hide input box
        document.getElementById('custom-farewell-container').style.display = 'none';
        
        // Process custom farewell
        await processFarewell(farewellText, true);
    }
    
    // Process farewell (both preset and custom)
    async function processFarewell(farewell, isCustom = false) {
        // Add player's farewell to the end screen
        const endDateFarewell = document.getElementById('end-date-farewell');
        const playerFarewellElem = document.createElement('div');
        playerFarewellElem.className = 'player-farewell';
        playerFarewellElem.innerHTML = `<p>You: "${farewell}"</p>`;
        endDateFarewell.appendChild(playerFarewellElem);
        
        // Process farewell
        const farewellResult = await dialogueManager.handleFarewellChoice(farewell, isCustom);
        
        // Display character's response
        const characterResponseElem = document.createElement('div');
        characterResponseElem.className = 'character-farewell';
        characterResponseElem.innerHTML = `<p>${gameState.selectedCharacter.name}: "${farewellResult.characterResponse}"</p>`;
        endDateFarewell.appendChild(characterResponseElem);
        
        // Use TTS for character response if enabled
        if (tts.enabled) {
            tts.speak(farewellResult.characterResponse, gameState.selectedCharacter);
        }
        
        // Show relationship change
        const finalChangeElem = document.createElement('div');
        finalChangeElem.className = 'final-relationship-change';
        finalChangeElem.innerHTML = farewellResult.relationshipChange.points > 0 
            ? `<p>Relationship +${farewellResult.relationshipChange.points}</p>` 
            : `<p>Relationship ${farewellResult.relationshipChange.points}</p>`;
        finalChangeElem.style.color = farewellResult.relationshipChange.points > 0 ? 'green' : 'red';
        endDateFarewell.appendChild(finalChangeElem);
        
        // Update relationship display
        const changeElem = document.getElementById('relationship-change');
        changeElem.innerHTML = `
            <h2>Relationship Status</h2>
            <p>Current Status: <strong>${gameState.selectedCharacter.relationshipStatus}</strong></p>
            <p>Relationship Score: ${Math.round(gameState.selectedCharacter.relationshipScore)}%</p>
            <div class="relationship-indicator">
                <div class="relationship-progress" style="width: ${gameState.selectedCharacter.relationshipScore}%"></div>
            </div>
        `;
        
        // Hide farewell options
        document.getElementById('farewell-options').style.display = 'none';
        document.getElementById('custom-farewell-container').style.display = 'none';
        
        // Save game data with final relationship changes
        saveManager.saveGameData(gameState.characters);
    }
    
    // Handle location change
    async function changeLocation() {
        // Show loading screen temporarily
        showScreen('loading');
        document.getElementById('loading-message').textContent = 'Changing location...';
        
        // Show location selection
        showScreen('locationSelect');
    }
    
    // Handle location change from date screen
    async function handleLocationChange(newLocationId) {
        // Get location change dialogue
        const locationChangeResult = await dialogueManager.changeLocation(newLocationId);
        
        // Update location image
        const newLocation = gameState.locations.find(loc => loc.id === newLocationId);
        const locationContainer = document.getElementById('location-image-container');
        try {
            const locationImage = await imageGenerator.generateLocationImage(newLocation);
            locationContainer.innerHTML = `<img src="${locationImage}" alt="${newLocation.name}">`;
        } catch (error) {
            console.error(`Error loading location image:`, error);
            locationContainer.innerHTML = `<img src="${imageGenerator.getLocationPlaceholderImage()}" alt="${newLocation.name}">`;
        }
        
        // Display transition narrative
        await displayDialogue(locationChangeResult.narrative);
        
        // Update options
        setDialogueOptions(locationChangeResult.options);
    }
    
    // Show settings modal
    function showSettingsModal() {
        settingsModal.style.display = 'flex';
    }
    
    // Save and close settings
    function saveAndCloseSettings() {
        // Save settings
        saveManager.saveSettings(gameState.settings);
        
        // Close modal
        settingsModal.style.display = 'none';
    }
    
    // Update TTS enabled state
    function updateTTSState(e) {
        const isEnabled = e.target.checked;
        gameState.settings.tts.enabled = isEnabled;
        tts.setSettings({ enabled: isEnabled });
        
        if (!isEnabled) {
            tts.stop();
        }
    }
    
    // Update TTS volume
    function updateTTSVolume(e) {
        const volume = parseFloat(e.target.value);
        document.getElementById('tts-volume-value').textContent = `${Math.round(volume * 100)}%`;
        gameState.settings.tts.volume = volume;
        tts.setSettings({ volume });
    }
    
    // Update TTS rate
    function updateTTSRate(e) {
        const rate = parseFloat(e.target.value);
        document.getElementById('tts-rate-value').textContent = `${Math.round(rate * 100)}%`;
        gameState.settings.tts.rate = rate;
        tts.setSettings({ rate });
    }
    
    // Update text display speed
    function updateTextSpeed(e) {
        const speed = parseInt(e.target.value);
        document.getElementById('text-speed-value').textContent = `${speed}%`;
        gameState.settings.textSpeed = speed;
    }
    
    // Update settings UI based on current settings
    function updateSettingsUI() {
        const settings = gameState.settings;
        
        document.getElementById('tts-enabled').checked = settings.tts.enabled;
        document.getElementById('tts-volume').value = settings.tts.volume;
        document.getElementById('tts-rate').value = settings.tts.rate;
        document.getElementById('text-speed').value = settings.textSpeed;
        
        document.getElementById('tts-volume-value').textContent = `${Math.round(settings.tts.volume * 100)}%`;
        document.getElementById('tts-rate-value').textContent = `${Math.round(settings.tts.rate * 100)}%`;
        document.getElementById('text-speed-value').textContent = `${settings.textSpeed}%`;
    }
    
    // Prompt for resetting progress
    function promptResetProgress() {
        // Set up confirm modal for reset
        document.getElementById('confirm-title').textContent = 'Reset Progress';
        document.getElementById('confirm-message').textContent = 'Are you sure you want to reset all relationship progress? This cannot be undone.';
        
        // Set up confirm handlers
        const confirmYesBtn = document.getElementById('confirm-yes');
        confirmYesBtn.dataset.action = 'reset-progress';
        
        // Show modal
        confirmModal.style.display = 'flex';
    }
    
    // Handle confirm yes button click
    function handleConfirmYes() {
        const action = document.getElementById('confirm-yes').dataset.action;
        
        if (action === 'reset-progress') {
            resetProgress();
        } else if (action === 'end-date') {
            processEndDate();
        } else if (action === 'change-location') {
            changeLocation();
        }
        
        // Close the modal
        closeConfirmModal();
    }
    
    // Close the confirm modal
    function closeConfirmModal() {
        confirmModal.style.display = 'none';
    }
    
    // Reset all game progress
    function resetProgress() {
        // Reset save data
        saveManager.resetGameData();
        
        // Reset character data
        gameState.characters = characters.map(char => ({
            ...char,
            relationshipScore: 0,
            relationshipStatus: 'Strangers',
            memories: {},
            visitedLocations: []
        }));
        
        // If on character select screen, refresh it
        if (gameState.currentScreen === 'characterSelect') {
            renderCharacterSelect();
        }
        
        // Alert the user
        alert('All relationship progress has been reset.');
    }
});

