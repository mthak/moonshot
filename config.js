// Configuration file for Hindi Speaking Avatar
// No API keys needed when using local open source LLMs!

const CONFIG = {
    // ========== LLM CONFIGURATION ==========

    // Set to true to use FREE local open source LLMs (RECOMMENDED)
    USE_LOCAL_LLM: true,

    // Local LLM Provider: 'ollama', 'lmstudio', 'llamacpp', or 'custom'
    LOCAL_LLM_PROVIDER: 'ollama',

    // Ollama Configuration (Default - FREE and EASY)
    OLLAMA_URL: 'http://localhost:11434/api/chat',
    OLLAMA_MODEL: 'llama3.2:3b', // Other options: 'qwen2.5:7b', 'llama2', 'mistral', 'gemma2'

    // LM Studio Configuration (Alternative)
    LMSTUDIO_URL: 'http://localhost:1234/v1/chat/completions',
    LMSTUDIO_MODEL: 'local-model',

    // Custom Local LLM Configuration
    CUSTOM_LLM_URL: 'http://localhost:8000/api/chat',

    // ========== CLOUD API CONFIGURATION (Optional) ==========
    // Only needed if you want to use cloud APIs instead of local
    USE_CLOUD_API: false,
    OPENAI_API_KEY: '', // Leave empty if using local LLM
    OPENAI_API_URL: 'https://api.openai.com/v1/chat/completions',
    OPENAI_MODEL: 'gpt-4o-mini',

    // ========== AVATAR CONFIGURATION ==========
    AVATAR_NAME: 'राज', // Front Desk Assistant name
    AVATAR_ROLE: 'Hospital Front Desk Receptionist',
    AVATAR_PERSONALITY: 'professional', // professional, helpful, welcoming receptionist

    // ========== D-ID TALKING AVATAR CONFIGURATION ==========
    USE_DID_AVATAR: true,  // Set to false to use static photo with animations only
    DID_API_KEY: 'bWFudS50aGFra2FyQGdtYWlsLmNvbQ:RKzOugf2jqCrJ2X0i43R-',

    // D-ID Presenter (Professional avatars)
    // Options: 'amy-jcwCkr1grs', 'anna-Ld1iz5Fzjk', 'john-pJMbMapDH8', 'william-vJKIc7oj0U'
    DID_PRESENTER_ID: 'john-pJMbMapDH8',  // Professional male presenter (Indian look)

    // Or use your own photo:
    // DID_AVATAR_URL: './avatar.jpg',

    DID_VOICE_ID: 'hi-IN-MadhurNeural',  // Hindi male voice (Microsoft Azure)
    DID_VOICE_PROVIDER: 'microsoft',

    // Alternative Hindi voices:
    // Male: 'hi-IN-MadhurNeural' (warm, professional), 'hi-IN-Kalpana' (neutral)
    // Female: 'hi-IN-SwaraNeural' (clear), 'hi-IN-Kalpana' (traditional)

    // ========== LANGUAGE SETTINGS ==========
    PRIMARY_LANGUAGE: 'Hindi',
    LANGUAGE_CODE: 'hi-IN',

    // ========== CONVERSATION SETTINGS ==========
    MAX_CONVERSATION_HISTORY: 10, // Number of previous messages to remember
    RESPONSE_TEMPERATURE: 0.7, // 0.0 to 1.0 - Higher = more creative
    MAX_TOKENS: 200, // Maximum length of response

    // ========== ADVANCED SETTINGS ==========
    ENABLE_CONTEXT_MEMORY: true, // Remember conversation context
    FALLBACK_TO_SIMPLE: true, // Use simple responses if LLM fails
};

// Helper function to check if LLM is configured
CONFIG.isConfigured = function () {
    if (this.USE_LOCAL_LLM) {
        return true; // Local LLM doesn't need API key
    }
    if (this.USE_CLOUD_API && this.OPENAI_API_KEY) {
        return true;
    }
    return false; // Will use fallback responses
};

// Get the appropriate LLM endpoint based on configuration
CONFIG.getLLMEndpoint = function () {
    if (!this.USE_LOCAL_LLM) {
        return this.OPENAI_API_URL;
    }

    switch (this.LOCAL_LLM_PROVIDER.toLowerCase()) {
        case 'ollama':
            return this.OLLAMA_URL;
        case 'lmstudio':
            return this.LMSTUDIO_URL;
        case 'llamacpp':
        case 'custom':
            return this.CUSTOM_LLM_URL;
        default:
            return this.OLLAMA_URL;
    }
};

// Get the model name based on configuration
CONFIG.getModelName = function () {
    if (!this.USE_LOCAL_LLM) {
        return this.OPENAI_MODEL;
    }

    switch (this.LOCAL_LLM_PROVIDER.toLowerCase()) {
        case 'ollama':
            return this.OLLAMA_MODEL;
        case 'lmstudio':
            return this.LMSTUDIO_MODEL;
        default:
            return 'local-model';
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}

