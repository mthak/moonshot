// Hindi Speaking Avatar Application with LLM Integration
// Enhanced with AI-powered conversations

class HindiAvatarApp {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isSpeaking = false;
        this.conversationHistory = [];

        // D-ID Video Avatar Integration
        this.didVideoElement = null;
        this.didCurrentTalkId = null;
        this.useDID = CONFIG.USE_DID_AVATAR && CONFIG.DID_API_KEY;
        console.log('🎬 D-ID Avatar:', this.useDID ? 'ENABLED' : 'DISABLED');

        // Patient Registration Data
        this.patientData = {
            name: null,
            age: null,
            address: null,
            phone: null,
            chiefComplaint: null,
            symptoms: [],
            previousConsultation: null,
            isEmergency: false,
            additionalNotes: []
        };

        // Registration flow state
        this.registrationStage = 'welcome'; // welcome, name, age, address, phone, complaint, symptoms, previous_consultation, summary
        this.registrationComplete = false;

        // DOM Elements
        this.avatar = document.getElementById('avatar');
        this.messageBox = document.getElementById('messageBox');
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.textInputBtn = document.getElementById('textInputBtn');
        this.textInputContainer = document.getElementById('textInputContainer');
        this.textInput = document.getElementById('textInput');
        this.sendTextBtn = document.getElementById('sendTextBtn');
        this.statusElement = document.getElementById('status');
        this.statusText = document.getElementById('statusText');
        this.patientInfoPanel = document.getElementById('patientInfoPanel');
        this.patientDetails = document.getElementById('patientDetails');

        // Initialize
        this.init();
    }

    init() {
        // Check for browser support
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            this.showMessage('bot', 'क्षमा करें, आपका ब्राउज़र speech recognition को सपोर्ट नहीं करता। कृपया Chrome या Edge का उपयोग करें।');
            this.updateStatus('error', 'ब्राउज़र सपोर्ट नहीं करता');
            return;
        }

        // Check API configuration
        if (!CONFIG.isConfigured()) {
            this.showMessage('bot', '⚠️ API key configured नहीं है। कृपया config.js में अपना OpenAI API key जोड़ें। अभी के लिए मैं सीमित responses दे सकता हूँ।');
        }

        // Initialize Speech Recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        this.recognition.lang = CONFIG.LANGUAGE_CODE;
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.maxAlternatives = 1;

        // Event Listeners
        this.setupEventListeners();

        // Flag to track if welcome has been spoken
        this.welcomeSpoken = false;

        // Initialize D-ID video if enabled
        if (this.useDID) {
            this.initDIDVideo();
        }

        // Show welcome message (text only) - speech will happen on first interaction
        this.showWelcomeMessage();
    }

    setupEventListeners() {
        // Start button
        this.startBtn.addEventListener('click', () => {
            this.speakWelcomeIfNeeded();
            this.startListening();
        });

        // Stop button
        this.stopBtn.addEventListener('click', () => this.stopListening());

        // Text input toggle
        this.textInputBtn.addEventListener('click', () => {
            this.speakWelcomeIfNeeded();
            this.toggleTextInput();
        });

        // Send text button
        this.sendTextBtn.addEventListener('click', () => this.sendTextMessage());

        // Enter key for text input
        this.textInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendTextMessage();
            }
        });

        // Speech Recognition Events
        if (this.recognition) {
            this.recognition.onstart = () => {
                this.isListening = true;
                this.avatar.classList.add('listening');
                this.updateStatus('listening', 'सुन रहा हूँ...');
                this.startBtn.disabled = true;
                this.stopBtn.disabled = false;
            };

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.showMessage('user', transcript);
                this.processInput(transcript);
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                let errorMessage = 'कुछ गलत हो गया। कृपया फिर से कोशिश करें।';

                if (event.error === 'no-speech') {
                    errorMessage = 'कोई आवाज़ नहीं सुनाई दी। कृपया फिर से कोशिश करें।';
                } else if (event.error === 'not-allowed') {
                    errorMessage = 'माइक्रोफोन की अनुमति नहीं मिली। कृपया अनुमति दें।';
                }

                this.updateStatus('error', errorMessage);
                this.resetListeningState();
            };

            this.recognition.onend = () => {
                this.resetListeningState();
            };
        }

        // Speech Synthesis Events
        this.synthesis.onvoiceschanged = () => {
            this.getHindiVoice();
        };
    }

    startListening() {
        if (this.recognition && !this.isListening) {
            try {
                this.recognition.start();
            } catch (error) {
                console.error('Error starting recognition:', error);
                this.updateStatus('error', 'माइक्रोफोन शुरू नहीं हो सका');
            }
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }

    resetListeningState() {
        this.isListening = false;
        this.avatar.classList.remove('listening');
        this.startBtn.disabled = false;
        this.stopBtn.disabled = true;
        if (!this.isSpeaking) {
            this.updateStatus('ready', 'तैयार');
        }
    }

    toggleTextInput() {
        if (this.textInputContainer.style.display === 'none') {
            this.textInputContainer.style.display = 'flex';
            this.textInput.focus();
        } else {
            this.textInputContainer.style.display = 'none';
        }
    }

    sendTextMessage() {
        const text = this.textInput.value.trim();
        if (text) {
            this.showMessage('user', text);
            this.processInput(text);
            this.textInput.value = '';
        }
    }

    showWelcomeMessage() {
        // Show welcome text only (no speech due to browser autoplay restrictions)
        const welcomeMsg = `Welcome to Med Hospital! मैं ${CONFIG.AVATAR_NAME} हूँ, आपकी सहायता के लिए। कृपया अपना नाम बताएं।`;
        this.showMessage('bot', welcomeMsg);
        this.registrationStage = 'name';
    }

    speakWelcomeIfNeeded() {
        // Speak the welcome message on first user interaction (bypasses browser restrictions)
        if (!this.welcomeSpoken) {
            this.welcomeSpoken = true;
            const welcomeMsg = `Welcome to Med Hospital! मैं ${CONFIG.AVATAR_NAME} हूँ, आपकी सहायता के लिए। कृपया अपना नाम बताएं।`;
            this.speak(welcomeMsg);
        }
    }

    // Registration Flow Methods
    startRegistration() {
        const welcomeMsg = `Welcome to Med Hospital! मैं ${CONFIG.AVATAR_NAME} हूँ, आपकी सहायता के लिए। कृपया अपना नाम बताएं।`;
        this.showMessage('bot', welcomeMsg);
        this.speak(welcomeMsg);
        this.registrationStage = 'name';
    }

    updatePatientInfoDisplay() {
        if (this.patientData.name || this.patientData.age || this.patientData.address) {
            this.patientInfoPanel.style.display = 'block';

            let html = '';
            if (this.patientData.name) {
                html += `<div class="info-row"><span class="info-label">नाम (Name):</span><span class="info-value">${this.patientData.name}</span></div>`;
            }
            if (this.patientData.age) {
                html += `<div class="info-row"><span class="info-label">उम्र (Age):</span><span class="info-value">${this.patientData.age} years</span></div>`;
            }
            if (this.patientData.address) {
                html += `<div class="info-row"><span class="info-label">पता (Address):</span><span class="info-value">${this.patientData.address}</span></div>`;
            }
            if (this.patientData.phone) {
                html += `<div class="info-row"><span class="info-label">फ़ोन (Phone):</span><span class="info-value">${this.patientData.phone}</span></div>`;
            }
            if (this.patientData.chiefComplaint) {
                html += `<div class="info-row"><span class="info-label">मुख्य समस्या:</span><span class="info-value">${this.patientData.chiefComplaint}</span></div>`;
            }
            if (this.patientData.symptoms.length > 0) {
                html += `<div class="info-row"><span class="info-label">लक्षण (Symptoms):</span><span class="info-value">${this.patientData.symptoms.join(', ')}</span></div>`;
            }
            if (this.patientData.previousConsultation !== null) {
                html += `<div class="info-row"><span class="info-label">पहले डॉक्टर से मिले:</span><span class="info-value">${this.patientData.previousConsultation ? 'हाँ (Yes)' : 'नहीं (No)'}</span></div>`;
            }
            if (this.patientData.isEmergency) {
                html += `<div class="info-row"><span class="info-label">⚠️ Emergency:</span><span class="info-value" style="color: red; font-weight: bold;">YES - Priority Required</span></div>`;
            }

            this.patientDetails.innerHTML = html;
        }
    }

    showMessage(type, text) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;
        messageDiv.textContent = text;
        this.messageBox.appendChild(messageDiv);

        // Scroll to bottom
        this.messageBox.scrollTop = this.messageBox.scrollHeight;
    }

    async processInput(input) {
        // Check for emergency keywords first
        const emergencyKeywords = ['emergency', 'आपातकाल', 'तुरंत', 'गंभीर', 'urgent', 'chest pain', 'सीने में दर्द', 'breathing problem', 'सांस', 'accident', 'दुर्घटना'];
        const isEmergency = emergencyKeywords.some(keyword => input.toLowerCase().includes(keyword));

        if (isEmergency && !this.patientData.isEmergency) {
            this.patientData.isEmergency = true;
            this.updatePatientInfoDisplay();
            const name = this.patientData.name ? ` ${this.patientData.name} जी` : '';
            const emergencyMsg = `⚠️${name}, यह आपातकालीन स्थिति लगती है। मैं तुरंत priority registration कर रहा हूँ। कृपया प्रतीक्षा क्षेत्र में बैठें, डॉक्टर जल्द आएंगे।`;
            this.showMessage('bot', emergencyMsg);
            this.speak(emergencyMsg);
            await new Promise(resolve => setTimeout(resolve, 3000));
        }

        // Check if user is asking a question (interrupting registration)
        const questionKeywords = ['कहाँ', 'where', 'कैसे', 'how', 'क्यों', 'why', 'कब', 'when', 'कौन', 'who', 'क्या', 'what', '?'];
        const isQuestion = questionKeywords.some(keyword => input.toLowerCase().includes(keyword)) || input.includes('?');

        // Handle registration stages
        if (!this.registrationComplete) {
            // If it's a question, handle with LLM even during registration
            if (isQuestion) {
                await this.handleInterruption(input);
            } else {
                await this.handleRegistrationWithLLM(input);
            }
        } else {
            // After registration is complete, handle general queries with AI
            await this.handleGeneralQuery(input);
        }
    }

    async handleRegistrationWithLLM(input) {
        this.avatar.classList.add('thinking');
        this.updateStatus('thinking', 'समझ रहा हूँ...');

        // Store previous data state to detect if extraction worked
        const previousData = { ...this.patientData };

        // Add to conversation history
        this.conversationHistory.push({
            role: 'user',
            content: input
        });

        try {
            // Use LLM to extract information and continue registration
            const response = await this.getLLMForRegistration(input, previousData);

            // Add to conversation history
            this.conversationHistory.push({
                role: 'assistant',
                content: response
            });

            this.avatar.classList.remove('thinking');
            this.showMessage('bot', response);
            this.speak(response);

        } catch (error) {
            console.error('Error in LLM registration:', error);
            // Fallback to simple registration
            await this.handleRegistrationStageFallback(input);
        }
    }

    async handleInterruption(input) {
        // User asked a question during registration - handle with LLM
        this.avatar.classList.add('thinking');
        this.updateStatus('thinking', 'सोच रहा हूँ...');

        this.conversationHistory.push({
            role: 'user',
            content: input
        });

        try {
            const response = await this.getAIResponse(input);

            this.conversationHistory.push({
                role: 'assistant',
                content: response
            });

            this.avatar.classList.remove('thinking');

            // Answer the question, then prompt to continue registration
            const name = this.patientData.name ? ` ${this.patientData.name} जी` : '';
            const continuePrompt = this.getNextRegistrationPrompt();
            const fullResponse = `${response}\n\n${name}, ${continuePrompt}`;

            this.showMessage('bot', fullResponse);
            this.speak(fullResponse);

        } catch (error) {
            console.error('Error handling interruption:', error);
            const fallbackMsg = 'मैं इसका जवाब दे सकता हूँ, लेकिन पहले registration पूरा करते हैं। ' + this.getNextRegistrationPrompt();
            this.avatar.classList.remove('thinking');
            this.showMessage('bot', fallbackMsg);
            this.speak(fallbackMsg);
        }
    }

    getNextRegistrationPrompt() {
        // Return the next question based on missing information
        if (!this.patientData.name) return 'कृपया अपना नाम बताएं।';
        if (!this.patientData.age) return 'कृपया अपनी उम्र बताएं।';
        if (!this.patientData.phone) return 'कृपया अपना फ़ोन नंबर बताएं।';
        if (!this.patientData.chiefComplaint) return 'आपको क्या समस्या है?';
        if (this.patientData.previousConsultation === null) return 'क्या आप पहले डॉक्टर से मिले हैं?';
        return 'Registration पूरी होने वाली है।';
    }

    async handleRegistrationStageFallback(input) {
        console.log('🔄 Fallback mode - Input:', input);
        console.log('📊 Current data before fallback:', JSON.stringify(this.patientData, null, 2));

        // Extract info first
        const beforeExtraction = { ...this.patientData };
        this.extractPatientInfo(input);
        const afterExtraction = { ...this.patientData };

        // Check what was extracted
        const extracted = {
            name: beforeExtraction.name !== afterExtraction.name,
            age: beforeExtraction.age !== afterExtraction.age,
            phone: beforeExtraction.phone !== afterExtraction.phone,
            complaint: beforeExtraction.chiefComplaint !== afterExtraction.chiefComplaint
        };
        console.log('📋 Extraction results:', extracted);

        // Simpler fallback logic - DON'T blindly assign input
        let response = '';

        if (!this.patientData.name) {
            if (extracted.name) {
                // Name was just extracted
                response = `धन्यवाद ${this.patientData.name} जी। कृपया अपनी उम्र बताएं।`;
            } else {
                // Still no name, ask again
                response = `कृपया सिर्फ अपना नाम बताएं। उदाहरण: "Manoj" या "Priya"`;
            }
        } else if (!this.patientData.age) {
            if (extracted.age) {
                // Age was just extracted
                response = `ठीक है ${this.patientData.name} जी, ${this.patientData.age} साल। अब कृपया अपना फ़ोन नंबर बताएं।`;
            } else {
                response = `${this.patientData.name} जी, कृपया अपनी उम्र संख्या में बताएं। जैसे: "25" या "30 साल"`;
            }
        } else if (!this.patientData.phone) {
            if (extracted.phone) {
                // Phone was just extracted successfully
                response = `धन्यवाद ${this.patientData.name} जी। अब बताइए, आपको क्या समस्या है? (जैसे: सिर दर्द, बुखार, पेट दर्द)`;
            } else {
                // Phone extraction failed or invalid
                const cleanInput = input.replace(/\s/g, '');
                if (cleanInput.match(/^\d{10,}$/)) {
                    // Has 10+ digits but invalid
                    console.log('❌ Invalid phone number:', input);
                    response = `${this.patientData.name} जी, phone number 6, 7, 8, या 9 से शुरू होना चाहिए। कृपया valid phone number दें।`;
                } else {
                    response = `${this.patientData.name} जी, कृपया 10 अंकों का phone number बताएं। जैसे: "9876543210"`;
                }
            }
        } else if (!this.patientData.chiefComplaint) {
            // Clean input to check for phone numbers with spaces
            const cleanInput = input.replace(/[\s\-\(\)]/g, '');
            console.log('🩺 Complaint check - Input:', input, 'Cleaned:', cleanInput);

            // Check if it's a number (phone or age) - should NOT be accepted as complaint
            const isOnlyDigits = /^\d+$/.test(cleanInput);
            const isAgeFormat = /^\d{1,3}\s*(?:साल|saal|years?)$/i.test(input);

            if (isOnlyDigits || isAgeFormat) {
                console.log('❌ Rejected as complaint - looks like number/age:', {
                    isOnlyDigits,
                    isAgeFormat,
                    cleaned: cleanInput
                });
                response = `${this.patientData.name} जी, आपको क्या **स्वास्थ्य समस्या** है? कृपया अपनी health issue बताएं। जैसे: "सिर दर्द", "बुखार", "पेट दर्द"`;
            } else if (input.length > 2) {
                // Valid complaint - set it and ASK for previous consultation
                this.patientData.chiefComplaint = input;
                this.updatePatientInfoDisplay();
                console.log('✅ Set chief complaint:', input);
                response = `समझ गया ${this.patientData.name} जी। "${input}" की समस्या है। क्या पहले इसके लिए डॉक्टर से मिले हैं? (हाँ/नहीं)`;
            } else {
                console.log('⚠️ Complaint too short:', input);
                response = `${this.patientData.name} जी, कृपया अपनी समस्या बताएं।`;
            }
        } else if (this.patientData.previousConsultation === null && this.patientData.chiefComplaint) {
            // NOW we're expecting the answer to previous consultation question
            const hasYes = input.toLowerCase().includes('हाँ') || input.toLowerCase().includes('हां') ||
                input.toLowerCase().includes('yes') || input.toLowerCase().includes('मिले');
            const hasNo = input.toLowerCase().includes('नहीं') || input.toLowerCase().includes('नही') ||
                input.toLowerCase().includes('no') || input.toLowerCase().includes('never');

            if (hasYes && !hasNo) {
                this.patientData.previousConsultation = true;
            } else if (hasNo) {
                this.patientData.previousConsultation = false;
            } else {
                // Unclear response - ask again
                console.log('⚠️ Unclear previous consultation response:', input);
                response = `${this.patientData.name} जी, कृपया "हाँ" या "नहीं" में जवाब दें। क्या पहले डॉक्टर से मिले हैं?`;
                this.avatar.classList.remove('thinking');
                this.showMessage('bot', response);
                this.speak(response);
                return; // Don't proceed
            }

            this.updatePatientInfoDisplay();
            this.registrationComplete = true;
            response = `बहुत अच्छा ${this.patientData.name} जी! आपका registration पूरा हो गया है। ${this.patientData.isEmergency ? '⚠️ यह आपातकालीन case है।' : ''} कृपया waiting area में बैठें।`;

            console.log('✅ Registration Complete!', this.patientData);

            // Offer wellness advice after registration
            this.avatar.classList.remove('thinking');
            this.showMessage('bot', response);
            this.speak(response);

            // Wait a moment then provide wellness advice
            setTimeout(() => {
                this.provideWellnessAdvice();
            }, 2000);
            return; // Exit early since we're handling async
        }

        this.avatar.classList.remove('thinking');
        this.showMessage('bot', response);
        this.speak(response);
    }

    async provideWellnessAdvice() {
        if (this.patientData.isEmergency) {
            return; // Skip for emergency cases
        }

        if (!this.patientData.chiefComplaint) {
            console.log('⚠️ Cannot provide wellness advice - no chief complaint recorded');
            return;
        }

        const name = this.patientData.name ? `${this.patientData.name} जी` : '';
        this.avatar.classList.add('thinking');
        this.updateStatus('thinking', 'सलाह तैयार कर रहा हूँ...');

        console.log('💡 Generating wellness advice for:', this.patientData.chiefComplaint);

        try {
            const advice = await this.getWellnessAdviceFromLLM();
            this.avatar.classList.remove('thinking');
            this.updateStatus('ready', 'तैयार');

            // Natural conversational message
            const fullMessage = `${name}, जब तक doctor आते हैं, आप ये कर सकते हैं:\n\n${advice}`;
            this.showMessage('bot', fullMessage);
            this.speak(fullMessage);
        } catch (error) {
            console.error('❌ LLM wellness advice failed:', error);
            console.error('Falling back to simple advice');
            // Fallback to simple advice
            const fallbackAdvice = this.getSimpleWellnessAdvice();
            if (fallbackAdvice) {
                this.avatar.classList.remove('thinking');
                this.updateStatus('ready', 'तैयार');
                const message = `${name}, जब तक doctor आते हैं:\n\n${fallbackAdvice}`;
                this.showMessage('bot', message);
                this.speak(message);
            }
        }
    }

    async handleGeneralQuery(input) {
        // Check if asking for wellness advice
        const wellnessKeywords = ['exercise', 'breathing', 'व्यायाम', 'सांस', 'relief', 'आराम', 'practice', 'yoga', 'stretch', 'tips', 'सुझाव'];
        const askingWellness = wellnessKeywords.some(keyword => input.toLowerCase().includes(keyword));

        if (askingWellness && this.patientData.chiefComplaint) {
            await this.provideWellnessAdvice();
            return;
        }

        // Add to conversation history
        this.conversationHistory.push({
            role: 'user',
            content: input
        });

        // Keep only recent history
        if (this.conversationHistory.length > CONFIG.MAX_CONVERSATION_HISTORY * 2) {
            this.conversationHistory = this.conversationHistory.slice(-CONFIG.MAX_CONVERSATION_HISTORY * 2);
        }

        // Show thinking state
        this.avatar.classList.add('thinking');
        this.updateStatus('thinking', 'सोच रहा हूँ...');

        try {
            // Get AI response
            const response = await this.getAIResponse(input);

            // Add to conversation history
            this.conversationHistory.push({
                role: 'assistant',
                content: response
            });

            // Remove thinking state
            this.avatar.classList.remove('thinking');

            // Address by name if available
            const name = this.patientData.name ? `${this.patientData.name} जी, ` : '';
            const personalizedResponse = name + response;

            // Show and speak response
            this.showMessage('bot', personalizedResponse);
            this.speak(personalizedResponse);

        } catch (error) {
            console.error('Error getting AI response:', error);
            this.avatar.classList.remove('thinking');

            // Fallback to simple responses
            const fallbackResponse = this.getFallbackResponse(input);
            const name = this.patientData.name ? `${this.patientData.name} जी, ` : '';
            const personalizedFallback = name + fallbackResponse;
            this.showMessage('bot', personalizedFallback);
            this.speak(personalizedFallback);
        }
    }

    async getLLMForRegistration(input, previousData) {
        console.log('🤖 LLM Registration - Input:', input);
        console.log('📋 Current Stage - Missing fields:', {
            name: !this.patientData.name,
            age: !this.patientData.age,
            phone: !this.patientData.phone,
            complaint: !this.patientData.chiefComplaint,
            previousConsultation: this.patientData.previousConsultation === null
        });

        // Try to extract information from user input first
        this.extractPatientInfo(input);

        // Detect problematic scenarios
        const refusalKeywords = ['nahin', 'nahi', 'नहीं', 'not', 'no', 'refuse', 'betaoonga', 'बताऊंगा'];
        const hasRefusal = refusalKeywords.some(keyword => input.toLowerCase().includes(keyword));

        const invalidPhone = input.match(/\d{10,}/) && !this.patientData.phone; // Has 10+ digits but extraction failed

        const needsLLMHelp = hasRefusal || invalidPhone ||
            (previousData.name === this.patientData.name &&
                previousData.age === this.patientData.age &&
                previousData.phone === this.patientData.phone &&
                input.length > 5); // Nothing extracted from substantial input

        if (needsLLMHelp) {
            console.log('⚠️ Complex scenario detected - Using LLM to handle:', {
                hasRefusal,
                invalidPhone,
                noExtraction: previousData === this.patientData
            });
        }

        // Special LLM call for intelligent registration
        const patientStatus = `
Current Patient Info:
- Name: ${this.patientData.name || 'NOT PROVIDED'}
- Age: ${this.patientData.age || 'NOT PROVIDED'}
- Phone: ${this.patientData.phone || 'NOT PROVIDED'}
- Chief Complaint: ${this.patientData.chiefComplaint || 'NOT PROVIDED'}
- Previous Consultation: ${this.patientData.previousConsultation !== null ? (this.patientData.previousConsultation ? 'Yes' : 'No') : 'NOT PROVIDED'}
`;

        const systemPrompt = `You are ${CONFIG.AVATAR_NAME}, a Hospital Front Desk Receptionist conducting patient registration.

${patientStatus}

IMPORTANT: I extract name, age, phone automatically when provided correctly. Handle edge cases:

EXTRACTION EXAMPLES:
✅ "mera naam Raj hai" → Name: "Raj"
✅ "9876543210" → Phone: 9876543210
❌ "1121232141" → Invalid phone (doesn't start with 6-9)
❌ "mere pass phone nahin" → User doesn't have phone
❌ "main phone nahin betaoonga" → User refusing

HANDLE EDGE CASES:
1. Invalid phone format → Explain: "Phone number 6-9 से शुरू होना चाहिए और 10 अंक का होना चाहिए"
2. User doesn't have phone → Offer alternative: "Koi baat nahi, alternative contact number? Or we can skip for now"
3. User refuses → Explain importance: "Phone number registration के लिए जरूरी है, emergency contact के लिए"
4. No extraction possible → Ask politely to repeat: "Kripya phir se batayen"

REGISTRATION FLOW (STRICT ORDER):
1. Name → 2. Age → 3. Phone → 4. Chief Complaint (REQUIRED!) → 5. Previous Consultation

⚠️ CRITICAL: Do NOT ask about "previous consultation" until Chief Complaint is provided!
Chief Complaint = health issue/symptom (e.g., "सिर दर्द", "बुखार", "पेट दर्द")

TASK:
1. If data extracted → Acknowledge and ask for NEXT field in sequence
2. If invalid/refused → Handle professionally and offer solutions
3. Always use patient's name: "${this.patientData.name ? this.patientData.name + ' जी' : ''}"
4. Be understanding and flexible
5. Keep responses brief (2-3 sentences)
6. Respond in same language as user

User said: "${input}"
Extracted successfully: ${!needsLLMHelp ? 'Yes' : 'No - needs your help'}

Next REQUIRED field: ${!this.patientData.name ? 'NAME (first priority)' :
                !this.patientData.age ? 'AGE (ask now)' :
                    !this.patientData.phone ? 'PHONE (ask now)' :
                        !this.patientData.chiefComplaint ? 'COMPLAINT (MUST ask before previous consultation!)' :
                            this.patientData.previousConsultation === null ? 'PREVIOUS CONSULTATION (final step)' :
                                'ALL DONE'
            }`;

        const messages = [
            { role: 'system', content: systemPrompt },
            ...this.conversationHistory.slice(-4) // Last 2 exchanges for context
        ];

        try {
            let response;
            if (CONFIG.USE_LOCAL_LLM) {
                response = await this.callOllamaForRegistration(messages);
            } else {
                response = await this.callOpenAIForRegistration(messages);
            }

            console.log('📝 LLM Response:', response);

            // Check if registration is complete
            const isComplete = !!(this.patientData.name && this.patientData.age && this.patientData.phone &&
                this.patientData.chiefComplaint && this.patientData.previousConsultation !== null);

            console.log('🔍 Registration completion check:', {
                name: !!this.patientData.name,
                age: !!this.patientData.age,
                phone: !!this.patientData.phone,
                complaint: !!this.patientData.chiefComplaint,
                previousConsultation: this.patientData.previousConsultation !== null,
                isComplete: isComplete
            });

            if (isComplete) {
                this.registrationComplete = true;
                const name = this.patientData.name ? `${this.patientData.name} जी` : '';

                // Trigger wellness advice after a brief delay
                setTimeout(() => {
                    this.provideWellnessAdvice();
                }, 2000);

                return `${response}\n\n${name}, आपका registration पूरा हो गया है! कृपया waiting area में बैठें।`;
            }

            return response;

        } catch (error) {
            console.error('LLM Registration error:', error);
            throw error;
        }
    }

    extractPatientInfo(input) {
        console.log('🔍 Extracting info from:', input);

        // Check for explicit refusal first
        const refusalKeywords = ['nahin', 'nahi', 'नहीं', 'not', 'no', 'refuse', 'betaoonga', 'बताऊंगा', 'नही', 'mat', 'मत'];
        const hasRefusal = refusalKeywords.some(keyword => input.toLowerCase().includes(keyword));

        if (hasRefusal) {
            console.log('⚠️ User seems to be refusing or saying no');
            // Don't try to extract, let LLM handle
            return;
        }

        // Extract NAME - look for common patterns
        if (!this.patientData.name) {
            let extractedName = null;

            // Pattern 1: "mera naam X hai" or "my name is X"
            // Exclude common words like hai/है/hoon/हूँ from name
            const namePattern1 = input.match(/(?:मेरा नाम|my name is?|naam)\s+([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)/i);
            if (namePattern1) {
                let name = namePattern1[1].trim();
                // Remove trailing "hai/है/hoon/हूँ/hun" if present
                name = name.replace(/\s*(है|hai|हूँ|hoon|hun)$/i, '');
                extractedName = name;
                console.log('📝 Name Pattern 1 matched:', name);
            }

            // Pattern 2: "I am X" or "main X hoon"
            const namePattern2 = input.match(/(?:I am|main|मैं)\s+([a-zA-Z\u0900-\u097F]+)/i);
            if (namePattern2 && !namePattern1) {
                let name = namePattern2[1].trim();
                name = name.replace(/\s*(है|hai|हूँ|hoon|hun)$/i, '');
                extractedName = name;
                console.log('📝 Name Pattern 2 matched:', name);
            }

            // Pattern 3: Just a simple name (first response, short, no numbers)
            if (!extractedName && input.length < 30 && !input.match(/\d/) &&
                this.conversationHistory.length <= 2 &&
                !input.match(/hello|hi|namaste|नमस्ते/i)) {
                let name = input.trim();
                name = name.replace(/\s*(है|hai|हूँ|hoon|hun)$/i, '');
                extractedName = name;
                console.log('📝 Name Pattern 3 (simple) matched:', name);
            }

            if (extractedName && extractedName.length > 1) {
                // Clean up the name - capitalize first letter
                extractedName = extractedName.split(' ').map(word =>
                    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                ).join(' ');

                this.patientData.name = extractedName;
                this.updatePatientInfoDisplay();
                console.log('✅ FINAL Extracted name:', extractedName);
            }
        }

        // Extract AGE
        if (!this.patientData.age) {
            // Pattern 1: "X years/साल"
            const ageMatch1 = input.match(/(\d{1,3})\s*(?:साल|saal|years?|age|yr)/i);

            // Pattern 2: Just a number when age is expected
            const ageMatch2 = input.match(/\b(\d{1,3})\b/);

            if (ageMatch1) {
                const age = parseInt(ageMatch1[1]);
                if (age > 0 && age < 150) {
                    this.patientData.age = age;
                    this.updatePatientInfoDisplay();
                    console.log('✅ Extracted age:', age);
                }
            } else if (ageMatch2 && !this.patientData.phone) {
                // Only use plain number if it looks like age (not phone)
                const num = parseInt(ageMatch2[1]);
                if (num > 0 && num < 150) {
                    this.patientData.age = num;
                    this.updatePatientInfoDisplay();
                    console.log('✅ Extracted age:', num);
                }
            }
        }

        // Extract PHONE NUMBER - multiple patterns with VALIDATION
        if (!this.patientData.phone) {
            // Remove spaces and common separators for matching
            const cleanInput = input.replace(/[\s\-\(\)\.\+]/g, '');
            console.log('🔍 Phone extraction - Original:', input, 'Cleaned:', cleanInput);

            let phone = null;

            // Check if cleaned input is exactly 10 digits starting with 6-9
            if (cleanInput.match(/^[6-9]\d{9}$/)) {
                phone = cleanInput;
                console.log('📱 Pattern 1 (exact 10 digits): Matched');
            }
            // Check if cleaned input is 12 digits starting with 91 (country code)
            else if (cleanInput.match(/^91[6-9]\d{9}$/)) {
                phone = cleanInput.substring(2); // Remove 91 prefix
                console.log('📱 Pattern 2 (with 91 prefix): Matched');
            }
            // Try to find 10 consecutive digits starting with 6-9 anywhere in cleaned input
            else {
                const match = cleanInput.match(/([6-9]\d{9})/);
                if (match) {
                    phone = match[1];
                    console.log('📱 Pattern 3 (found in string): Matched');
                }
            }

            // Validate phone
            if (phone && phone.length === 10 && /^[6-9]/.test(phone)) {
                this.patientData.phone = phone;
                this.updatePatientInfoDisplay();
                console.log('✅ Extracted phone:', phone);
            } else {
                const cleanHasDigits = cleanInput.match(/\d+/);
                if (cleanHasDigits) {
                    console.log('❌ Phone extraction failed - Has digits but invalid format:', {
                        original: input,
                        cleaned: cleanInput,
                        digitCount: cleanInput.replace(/\D/g, '').length,
                        startsWithValid: /^[6-9]/.test(cleanInput)
                    });
                } else {
                    console.log('❌ Phone not found in:', input);
                }
            }
        }

        // Extract CHIEF COMPLAINT - if we have name, age, phone but no complaint yet
        if (!this.patientData.chiefComplaint && this.patientData.name && this.patientData.age && this.patientData.phone) {
            // Look for health-related keywords or symptoms
            const healthKeywords = ['दर्द', 'pain', 'बुखार', 'fever', 'सिर', 'head', 'पेट', 'stomach', 'खांसी', 'cough',
                'सर्दी', 'cold', 'चक्कर', 'dizzy', 'कमजोर', 'weak', 'थकान', 'tired', 'समस्या', 'issue',
                'परेशानी', 'problem', 'बीमार', 'sick', 'चोट', 'injury', 'उल्टी', 'vomit'];

            const hasHealthKeyword = healthKeywords.some(keyword => input.toLowerCase().includes(keyword));

            // If input has health keywords and is not too short, consider it a complaint
            // BUT: Don't extract if input looks like a yes/no answer (user might be answering a different question)
            const looksLikeYesNo = input.toLowerCase().match(/^(हाँ|हां|नहीं|नही|yes|no|yeah|nope)$/);

            if (hasHealthKeyword && input.length > 3 && !input.match(/[6-9]\d{9}/) && !looksLikeYesNo) {
                this.patientData.chiefComplaint = input;
                this.updatePatientInfoDisplay();
                console.log('✅ Extracted chief complaint:', input);
            }
        }

        // NOTE: previousConsultation extraction is handled in the fallback handler
        // We don't auto-extract it here to avoid setting it prematurely

        console.log('📊 Current patient data:', this.patientData);
    }

    async callOllamaForRegistration(messages) {
        const response = await fetch(CONFIG.OLLAMA_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: CONFIG.OLLAMA_MODEL,
                messages: messages,
                stream: false,
                options: {
                    temperature: 0.7,
                    num_predict: 150
                }
            })
        });

        if (!response.ok) throw new Error('Ollama request failed');
        const data = await response.json();
        return data.message.content.trim();
    }

    async callOpenAIForRegistration(messages) {
        const response = await fetch(CONFIG.OPENAI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: CONFIG.OPENAI_MODEL,
                messages: messages,
                temperature: 0.7,
                max_tokens: 150
            })
        });

        if (!response.ok) throw new Error('OpenAI request failed');
        const data = await response.json();
        return data.choices[0].message.content.trim();
    }

    async getAIResponse(input) {
        // Check if API is configured
        if (!CONFIG.isConfigured()) {
            return this.getFallbackResponse(input);
        }

        if (CONFIG.USE_LOCAL_LLM) {
            return await this.getLocalLLMResponse(input);
        } else {
            return await this.getOpenAIResponse(input);
        }
    }

    async getOpenAIResponse(input) {
        const messages = [
            {
                role: 'system',
                content: `You are ${CONFIG.AVATAR_NAME}, a professional Medical Assistant AI. Provide helpful medical information in Hindi or English.

Rules: Never diagnose or prescribe. Give general advice. Always add disclaimer about consulting doctors for serious issues. Be caring and professional. Keep responses concise.`
            },
            ...this.conversationHistory
        ];

        const response = await fetch(CONFIG.OPENAI_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${CONFIG.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: CONFIG.OPENAI_MODEL,
                messages: messages,
                temperature: CONFIG.RESPONSE_TEMPERATURE,
                max_tokens: CONFIG.MAX_TOKENS
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('OpenAI API Error:', errorData);
            throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
        }

        const data = await response.json();
        return data.choices[0].message.content.trim();
    }

    async getLocalLLMResponse(input) {
        const provider = CONFIG.LOCAL_LLM_PROVIDER.toLowerCase();

        if (provider === 'ollama') {
            return await this.getOllamaResponse(input);
        } else if (provider === 'lmstudio') {
            return await this.getLMStudioResponse(input);
        } else {
            return await this.getCustomLLMResponse(input);
        }
    }

    async getWellnessAdviceFromLLM() {
        const complaint = this.patientData.chiefComplaint;
        const age = this.patientData.age;

        console.log('🔍 Calling LLM for wellness advice:', { complaint, age, model: CONFIG.OLLAMA_MODEL });

        const wellnessPrompt = `Patient complaint: "${complaint}" (Age: ${age} years)

You are a compassionate hospital assistant. Provide SPECIFIC wellness advice for this symptom in a natural, conversational way.

Guidelines:
✅ Give 3-4 SPECIFIC tips for THIS symptom
✅ Use conversational Hindi/English mix naturally
✅ Be empathetic and reassuring
✅ Keep it practical - things they can do while waiting
✅ Safe, non-invasive only (NO medications)
✅ End with gentle reminder to see doctor

❌ Don't say: "के लिए" or mechanical phrases
❌ Don't give generic breathing advice unless relevant
❌ Don't recommend medicines

Example good response (for headache):
"🧘 पहले, आँखें बंद करके relax करें, light से दूर बैठें
💧 थोड़ा पानी पिएं, dehydration हो सकता है
🌬️ गहरी सांस लें - धीरे-धीरे, ये tension कम करता है
💆 गर्दन को हल्के-हल्के घुमाएं, tension release होगी

⚠️ Doctor आपको proper diagnosis देंगे, बस थोड़ा wait करें।"

Now respond naturally for: "${complaint}"`;

        const messages = [
            {
                role: 'system',
                content: 'You are a wellness advisor providing safe, non-invasive advice for common health issues. Always include proper disclaimers.'
            },
            {
                role: 'user',
                content: wellnessPrompt
            }
        ];

        try {
            console.log('📡 Sending wellness request to Ollama:', CONFIG.OLLAMA_URL);
            console.log('Using model:', CONFIG.OLLAMA_MODEL);
            console.log('For complaint:', complaint);

            // Add timeout (20 seconds for LLM response)
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 20000);

            const response = await fetch(CONFIG.OLLAMA_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: CONFIG.OLLAMA_MODEL,
                    messages: messages,
                    stream: false,
                    options: {
                        temperature: 0.8,  // More creative for natural advice
                        num_predict: 300   // Longer response for better advice
                    }
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Ollama HTTP error:', response.status, response.statusText);
                console.error('Error body:', errorText);
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            const advice = data.message.content.trim();
            console.log('✅ LLM wellness advice SUCCESS!');
            console.log('Preview:', advice.substring(0, 100) + '...');
            return advice;
        } catch (error) {
            if (error.name === 'AbortError') {
                console.error('❌ Wellness advice TIMEOUT (>20s) - falling back');
            } else {
                console.error('❌ Wellness advice LLM error:', error.message);
                console.error('Full error:', error);
            }
            throw error;
        }
    }

    getSimpleWellnessAdvice() {
        const complaint = this.patientData.chiefComplaint?.toLowerCase() || '';

        // Simple keyword-based wellness advice (more natural phrasing)
        const adviceMap = {
            'उल्टी': `🤢 अभी कुछ न खाएं, पेट को आराम दें
💧 थोड़ी-थोड़ी देर में पानी की छोटी sips लें
🪑 सीधे बैठें या करवट लेकर लेटें - flat न लेटें
🌬️ गहरी सांस लें, ये nausea कम करता है

⚠️ Doctor आपको proper treatment देंगे, थोड़ा wait करें।`,
            'vomit': `🤢 Don't eat anything for now, let stomach rest
💧 Small sips of water every few minutes
🪑 Sit upright or lie on your side - don't lie flat
🌬️ Deep breaths help reduce nausea

⚠️ Doctor will provide proper treatment soon.`,
            'nausea': `🤢 Small sips of water only
🪑 Sit upright, avoid lying down
🌬️ Deep slow breaths
⚠️ Doctor will help shortly.`,

            'बुखार': `🧘 गर्म पानी पिएं, dehydration न हो
🧊 माथे पर ठंडी पट्टी रखें
💤 आराम करें, energy बचाएं

⚠️ Doctor proper diagnosis देंगे।`,
            'fever': `🧘 Drink warm water to stay hydrated
🧊 Cool compress on forehead
💤 Rest and conserve energy

⚠️ Doctor will diagnose properly.`,

            'सिरदर्द': `🧘 आँखें बंद करें, light से दूर बैठें
💧 पानी पिएं - dehydration हो सकता है
🌬️ गहरी सांस: धीरे-धीरे inhale, exhale
💆 गर्दन हल्के-हल्के घुमाएं

⚠️ Doctor आपको देखेंगे।`,
            'सिर': `🧘 आँखें बंद करें, light से दूर बैठें
💧 पानी पिएं
🌬️ गहरी सांस लें
⚠️ Doctor देखेंगे।`,
            'headache': `🧘 Close eyes, stay away from bright light
💧 Drink water - might be dehydration
🌬️ Deep breaths: slow inhale, exhale
💆 Gently rotate neck

⚠️ Doctor will examine you.`,

            'पीठ': `🧘 सीधे बैठें, झुकें नहीं
🧘 हल्की stretches करें, जोर न लगाएं
🌬️ गहरी सांस relaxation के लिए

⚠️ Doctor proper check करेंगे।`,
            'back': `🧘 Sit straight, don't slouch
🧘 Gentle stretches, don't force
🌬️ Deep breaths for relaxation

⚠️ Doctor will check properly.`,

            'पेट': `🧘 सीधे बैठें या करवट लेकर लेटें
🌬️ गहरी सांस लें, आराम मिलेगा
💧 थोड़ा पानी पी सकते हैं

⚠️ Doctor examination करेंगे।`,
            'stomach': `🧘 Sit upright or lie on your side
🌬️ Deep breaths will help
💧 Small sips of water if needed

⚠️ Doctor will examine you.`,

            'सर्दी': `🌡️ गर्म पानी या chai पिएं
💨 भाप लें (steam) - नाक खुलेगी
💤 आराम करें

⚠️ Doctor treatment देंगे।`,
            'cold': `🌡️ Drink warm water or tea
💨 Take steam - will help breathing
💤 Rest

⚠️ Doctor will treat you.`,

            'खांसी': `💧 गर्म पानी पिएं, throat को राहत मिलेगी
🍯 Honey + warm water अच्छा रहता है
🌬️ धीरे-धीरे सांस लें

⚠️ Doctor देखेंगे।`,
            'cough': `💧 Drink warm water for throat relief
🍯 Honey + warm water helps
🌬️ Breathe slowly

⚠️ Doctor will check.`
        };

        // Find matching advice
        for (const [keyword, advice] of Object.entries(adviceMap)) {
            if (complaint.includes(keyword)) {
                console.log('✅ Found matching advice for keyword:', keyword);
                return advice;
            }
        }

        // Generic wellness advice
        console.log('⚠️ No specific advice found, using generic');
        return `🧘 शांति से बैठें, घबराएं नहीं
🌬️ गहरी सांस लें - धीरे-धीरे inhale, फिर exhale
💧 थोड़ा पानी पिएं

⚠️ Doctor आ रहे हैं, बस थोड़ा wait करें।`;
    }

    async getOllamaResponse(input) {
        // Build messages array with conversation history and patient context
        const patientContext = `Patient: ${this.patientData.name || 'N/A'} (Age: ${this.patientData.age || 'N/A'}, Issue: ${this.patientData.chiefComplaint || 'N/A'})`;
        const addressPatient = this.patientData.name ? `Always address them as "${this.patientData.name} जी"` : '';

        const messages = [
            {
                role: 'system',
                content: `You are ${CONFIG.AVATAR_NAME}, a professional Hospital Front Desk Receptionist AI. ${patientContext}. ${addressPatient}

RULES:
- Answer questions about: hospital procedures, waiting times, departments, doctors' availability, visiting hours
- For medical advice: "कृपया डॉक्टर से मिलें, वे बेहतर सलाह दे सकते हैं।"
- Can suggest non-invasive wellness practices: breathing exercises, gentle stretches, relaxation techniques
- Be welcoming, professional, and helpful
- Respond in the same language as question
- Keep responses brief (2-3 sentences)
- Remember to use patient's name when responding`
            },
            ...this.conversationHistory
        ];

        try {
            const response = await fetch(CONFIG.OLLAMA_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: CONFIG.OLLAMA_MODEL,
                    messages: messages,
                    stream: false,
                    options: {
                        temperature: CONFIG.RESPONSE_TEMPERATURE,
                        num_predict: CONFIG.MAX_TOKENS
                    }
                })
            });

            if (!response.ok) {
                console.error('Ollama request failed:', response.status);
                throw new Error('Ollama request failed');
            }

            const data = await response.json();
            return data.message.content.trim();
        } catch (error) {
            console.error('Ollama error:', error);
            throw error;
        }
    }

    async getLMStudioResponse(input) {
        const messages = [
            {
                role: 'system',
                content: `You are ${CONFIG.AVATAR_NAME}, a Hindi-speaking assistant. Respond only in Hindi.`
            },
            ...this.conversationHistory
        ];

        const response = await fetch(CONFIG.LMSTUDIO_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: CONFIG.LMSTUDIO_MODEL,
                messages: messages,
                temperature: CONFIG.RESPONSE_TEMPERATURE,
                max_tokens: CONFIG.MAX_TOKENS
            })
        });

        if (!response.ok) {
            throw new Error('LM Studio request failed');
        }

        const data = await response.json();
        return data.choices[0].message.content.trim();
    }

    async getCustomLLMResponse(input) {
        // Generic implementation for custom LLM endpoints
        const prompt = `You are ${CONFIG.AVATAR_NAME}, a Hindi-speaking avatar. Respond in Hindi.\n\nUser: ${input}\nAssistant:`;

        const response = await fetch(CONFIG.CUSTOM_LLM_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                prompt: prompt,
                temperature: CONFIG.RESPONSE_TEMPERATURE,
                max_tokens: CONFIG.MAX_TOKENS
            })
        });

        if (!response.ok) {
            throw new Error('Custom LLM request failed');
        }

        const data = await response.json();
        return data.response || data.text || data.content || '';
    }

    getFallbackResponse(input) {
        const lowerInput = input.toLowerCase();

        // Simple pattern matching for front desk queries
        const responses = {
            // Greetings
            'नमस्ते': `नमस्ते! आपका registration पूरा हो गया है। मैं आपकी और क्या मदद कर सकता हूँ?`,
            'हैलो': `हैलो! क्या मैं कुछ और सहायता कर सकता हूँ?`,
            'hello': `Hello! Your registration is complete. How else can I assist you?`,

            // Health queries
            'बुखार': 'बुखार होने पर आराम करें, खूब पानी पिएं, और तापमान 101°F से ऊपर हो तो डॉक्टर से संपर्क करें। यह सामान्य सलाह है।',
            'fever': 'For fever, rest well, drink plenty of fluids, and consult a doctor if temperature exceeds 101°F. This is general advice.',
            'सिरदर्द': 'सिरदर्द के लिए पर्याप्त पानी पिएं, आराम करें। बार-बार या गंभीर सिरदर्द हो तो डॉक्टर से मिलें।',
            'headache': 'For headaches, stay hydrated and rest. See a doctor for frequent or severe headaches.',
            'खांसी': 'खांसी के लिए गर्म पानी पिएं, भाप लें। 2 सप्ताह से ज्यादा रहे तो डॉक्टर को दिखाएं।',
            'cough': 'For cough, drink warm water, take steam. If it persists beyond 2 weeks, consult a doctor.',
            'पेट दर्द': 'हल्का पेट दर्द में हल्का भोजन लें। गंभीर या लंबे समय तक दर्द हो तो तुरंत डॉक्टर से मिलें।',
            'stomach': 'For mild stomach pain, eat light food. For severe or persistent pain, see a doctor immediately.',

            // Hospital queries
            'डॉक्टर': 'आपकी समस्या के अनुसार सही डॉक्टर आपको assign किया जाएगा। कृपया waiting area में प्रतीक्षा करें।',
            'doctor': 'A suitable doctor will be assigned based on your complaint. Please wait in the waiting area.',
            'कब': 'आपको जल्द ही बुलाया जाएगा। कृपया token number का इंतजार करें।',
            'when': 'You will be called soon. Please wait for your token number.',
            'समय': 'आमतौर पर 15-30 मिनट में patients को बुलाया जाता है। कृपया धैर्य रखें।',
            'wait time': 'Usually patients are called within 15-30 minutes. Please be patient.',

            // Fees and payments
            'fees': 'फीस की जानकारी billing counter पर मिलेगी। कृपया वहां पूछें।',
            'payment': 'Payment details are available at the billing counter.',

            // Departments
            'department': 'हमारे पास सभी मुख्य departments हैं - General Medicine, Surgery, Pediatrics, Orthopedics आदि।',
            'विभाग': 'आपकी समस्या के आधार पर सही department में भेजा जाएगा।',

            // Emergency
            'emergency': '⚠️ आपातकाल के लिए सीधे emergency counter पर जाएं या ambulance को inform करें।',
            'आपातकाल': '⚠️ Emergency cases को तुरंत priority दी जाती है। कृपया reception को बताएं।',

            // General help
            'help': 'मैं hospital procedures, departments, waiting times के बारे में बता सकता हूँ। क्या जानना चाहेंगे?',
            'मदद': 'मैं अस्पताल से जुड़ी जानकारी दे सकता हूँ। आपको क्या चाहिए?',

            // Thank you
            'धन्यवाद': 'आपका स्वागत है! अपना ख्याल रखें। कोई और सवाल हो तो बेझिझक पूछें।',
            'thank': 'You are welcome! Take care of your health. Feel free to ask if you have more questions.',
            'thanks': 'Happy to help! Stay healthy. Remember to consult a doctor for serious concerns.',

            // Goodbye
            'अलविदा': 'अलविदा! फिर मिलते हैं। अच्छा दिन हो! जल्दी वापस आइएगा।',
            'बाय': 'बाय बाय! आपसे बात करके अच्छा लगा। Take care!'
        };

        // Check for matching keywords
        for (const [keyword, response] of Object.entries(responses)) {
            if (lowerInput.includes(keyword)) {
                return response;
            }
        }

        // Default front desk responses
        const defaultResponses = [
            'आपका registration पूरा हो चुका है। कृपया waiting area में बैठें।',
            'क्या कोई और सवाल है? मैं अस्पताल से जुड़ी जानकारी दे सकता हूँ।',
            'medical सलाह के लिए कृपया डॉक्टर से मिलें। मैं सिर्फ registration और general information में help कर सकता हूँ।',
            'Your registration is complete. You will be called soon for consultation.',
            'For any hospital-related queries, feel free to ask. Medical advice will be provided by the doctor.',
            'कृपया अपना token number याद रखें। जल्द ही बुलाया जाएगा।',
            'क्या आपको और कोई जानकारी चाहिए? hospital timings, departments, या कुछ और?',
            'I can help with hospital information. For medical advice, please wait for the doctor.'
        ];

        return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
    }

    getHindiVoice() {
        const voices = this.synthesis.getVoices();
        // Try to find a Hindi voice
        return voices.find(voice => voice.lang === 'hi-IN') ||
            voices.find(voice => voice.lang.startsWith('hi')) ||
            voices[0]; // Fallback to first available voice
    }

    // ========== D-ID VIDEO AVATAR INTEGRATION ==========

    initDIDVideo() {
        this.didVideoElement = document.getElementById('didVideo');
        this.staticAvatar = document.getElementById('staticAvatar');

        if (this.useDID && this.didVideoElement) {
            console.log('🎬 D-ID Video Avatar initialized (static avatar will hide during video)');
            // Keep static avatar visible initially
            // It will hide when D-ID video plays
        }
    }

    async createDIDTalk(text) {
        try {
            console.log('🎬 Creating D-ID talk for:', text.substring(0, 50) + '...');

            const response = await fetch('https://api.d-id.com/talks', {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${CONFIG.DID_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    script: {
                        type: 'text',
                        input: text,
                        provider: {
                            type: CONFIG.DID_VOICE_PROVIDER,
                            voice_id: CONFIG.DID_VOICE_ID
                        }
                    },
                    config: {
                        fluent: true,
                        pad_audio: 0
                    },
                    // Use D-ID's presenter or custom image
                    source_url: CONFIG.DID_PRESENTER_ID ?
                        `https://create-images-results.d-id.com/api_docs/assets/noelle.jpeg` :
                        CONFIG.DID_AVATAR_URL
                })
            });

            if (!response.ok) {
                const error = await response.text();
                throw new Error(`D-ID API error: ${response.status} - ${error}`);
            }

            const data = await response.json();
            this.didCurrentTalkId = data.id;
            console.log('✅ D-ID talk created:', data.id);

            return data;
        } catch (error) {
            console.error('❌ D-ID talk creation failed:', error);
            throw error;
        }
    }

    async getDIDTalkStatus(talkId) {
        try {
            const response = await fetch(`https://api.d-id.com/talks/${talkId}`, {
                headers: {
                    'Authorization': `Basic ${CONFIG.DID_API_KEY}`
                }
            });

            if (!response.ok) throw new Error(`Status check failed: ${response.status}`);

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('❌ D-ID status check failed:', error);
            throw error;
        }
    }

    async playDIDVideo(videoUrl) {
        return new Promise((resolve, reject) => {
            if (!this.didVideoElement) {
                reject(new Error('D-ID video element not found'));
                return;
            }

            console.log('▶️ Playing D-ID video');

            // Hide static avatar, show video
            if (this.staticAvatar) {
                this.staticAvatar.style.display = 'none';
            }

            this.didVideoElement.src = videoUrl;
            this.didVideoElement.style.display = 'block';
            this.didVideoElement.muted = false; // Unmute for playback

            this.didVideoElement.onloadeddata = () => {
                this.didVideoElement.play();
            };

            this.didVideoElement.onended = () => {
                console.log('✅ D-ID video finished');
                this.didVideoElement.style.display = 'none';
                this.didVideoElement.src = '';

                // Show static avatar again
                if (this.staticAvatar) {
                    this.staticAvatar.style.display = '';  // Remove inline style to restore CSS default
                    console.log('🔄 Switched back to static avatar');
                }

                resolve();
            };

            this.didVideoElement.onerror = (error) => {
                console.error('❌ D-ID video playback error:', error);

                // Show static avatar on error
                if (this.staticAvatar) {
                    this.staticAvatar.style.display = '';  // Remove inline style
                    console.log('🔄 Switched back to static avatar (error fallback)');
                }

                reject(error);
            };
        });
    }

    async speakWithDID(text) {
        try {
            this.isSpeaking = true;
            this.avatar.classList.add('speaking');
            this.updateStatus('speaking', 'बोल रहा हूँ...');

            // Create talk
            const talk = await this.createDIDTalk(text);

            // Poll for video URL
            let attempts = 0;
            const maxAttempts = 30; // 30 seconds timeout

            while (attempts < maxAttempts) {
                await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second

                const status = await this.getDIDTalkStatus(talk.id);
                console.log(`⏳ D-ID status: ${status.status} (${attempts + 1}/${maxAttempts})`);

                if (status.status === 'done' && status.result_url) {
                    // Play the video
                    await this.playDIDVideo(status.result_url);
                    break;
                } else if (status.status === 'error') {
                    throw new Error('D-ID talk generation failed');
                }

                attempts++;
            }

            if (attempts >= maxAttempts) {
                throw new Error('D-ID talk generation timeout');
            }

        } catch (error) {
            console.error('❌ D-ID speak error, falling back to Web Speech:', error);

            // Make sure static avatar is visible for fallback
            if (this.staticAvatar) {
                this.staticAvatar.style.display = '';  // Remove inline style to restore CSS
                console.log('🔄 Showing static avatar for Web Speech fallback');
            }
            if (this.didVideoElement) {
                this.didVideoElement.style.display = 'none';
            }

            // Fallback to regular speech
            await this.speakWithWebAPI(text);
        } finally {
            this.isSpeaking = false;
            this.avatar.classList.remove('speaking');
            this.updateStatus('ready', 'तैयार');
        }
    }

    speakWithWebAPI(text) {
        return new Promise((resolve) => {
            // Cancel any ongoing speech
            this.synthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = CONFIG.LANGUAGE_CODE;
            utterance.rate = 0.9;
            utterance.pitch = 0.9;
            utterance.volume = 1;

            const hindiVoice = this.getHindiVoice();
            if (hindiVoice) utterance.voice = hindiVoice;

            utterance.onstart = () => {
                this.isSpeaking = true;
                this.avatar.classList.add('speaking');
                this.updateStatus('speaking', 'बोल रहा हूँ...');
            };

            utterance.onend = () => {
                this.isSpeaking = false;
                this.avatar.classList.remove('speaking');
                this.updateStatus('ready', 'तैयार');
                resolve();
            };

            utterance.onerror = (event) => {
                console.error('Speech synthesis error:', event);
                this.isSpeaking = false;
                this.avatar.classList.remove('speaking');
                this.updateStatus('ready', 'तैयार');
                resolve();
            };

            this.synthesis.speak(utterance);
        });
    }

    speak(text) {
        if (this.useDID) {
            return this.speakWithDID(text);
        } else {
            return this.speakWithWebAPI(text);
        }
    }

    updateStatus(status, text) {
        this.statusElement.className = `status ${status}`;
        this.statusText.textContent = text;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new HindiAvatarApp();
});
