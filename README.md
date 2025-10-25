# हिंदी बोलने वाला अवतार (Hindi Speaking Avatar) with AI

A beautiful, interactive web application featuring a realistic animated male avatar that can listen to and respond in Hindi using speech recognition, text-to-speech, and **FREE open source LLM models** - NO API KEYS REQUIRED!

## 🌟 Features

- **🎤 Speech Recognition**: Speak in Hindi and the avatar will understand you
- **🔊 Text-to-Speech**: The avatar responds back in Hindi with voice
- **🤖 AI-Powered Conversations**: Uses local open source LLMs for intelligent, natural responses
- **💰 100% FREE**: No API keys, no subscriptions - completely open source
- **👤 Realistic Avatar**: Professional-looking male avatar with facial animations
- **🧠 Context Awareness**: Remembers conversation history for more natural dialogue
- **⌨️ Text Input**: Alternative input method for typing messages
- **📱 Responsive Design**: Works on desktop and mobile devices

## 🚀 Quick Start

### Option 1: Using Ollama (Recommended - Easiest)

**Ollama** is a free, easy-to-use tool that runs LLMs locally on your computer.

#### Step 1: Install Ollama

Visit [ollama.ai](https://ollama.ai) and download for your platform:

```bash
# macOS and Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Or download from: https://ollama.ai/download
```

For Windows: Download the installer from [ollama.ai/download](https://ollama.ai/download)

#### Step 2: Download a Model

Choose one of these models (lighter models run faster):

```bash
# Option 1: Llama 3.2 (3B) - RECOMMENDED for this app
ollama pull llama3.2

# Option 2: Llama 2 (7B) - Good balance
ollama pull llama2

# Option 3: Mistral (7B) - Fast and capable
ollama pull mistral

# Option 4: Gemma 2 (2B) - Very lightweight
ollama pull gemma2:2b

# Option 5: Phi 3 (3.8B) - Microsoft's efficient model
ollama pull phi3
```

**Model Recommendations:**
- **Low-end PC/Laptop (8GB RAM)**: `gemma2:2b` or `llama3.2:1b`
- **Mid-range (16GB RAM)**: `llama3.2` or `phi3` ✅ **RECOMMENDED**
- **High-end (32GB+ RAM)**: `llama2` or `mistral`

#### Step 3: Start Ollama

```bash
# Ollama should start automatically, but you can verify:
ollama serve
```

#### Step 4: Run the Avatar Application

1. Open `config.js` and verify these settings:
```javascript
USE_LOCAL_LLM: true,
LOCAL_LLM_PROVIDER: 'ollama',
OLLAMA_MODEL: 'llama3.2',  // or whichever model you downloaded
```

2. Open `index.html` in your browser:
```bash
# On macOS
open index.html

# On Linux
xdg-open index.html

# Or double-click the file
```

3. Allow microphone permissions when prompted

4. Start talking to your AI avatar in Hindi! 🎉

### Option 2: Using LM Studio (Alternative)

**LM Studio** provides a user-friendly GUI for running local LLMs.

#### Step 1: Install LM Studio

Download from [lmstudio.ai](https://lmstudio.ai)

#### Step 2: Download a Model

1. Open LM Studio
2. Go to the "Discover" tab
3. Search for and download:
   - "Llama 3.2" (recommended)
   - "Mistral 7B"
   - "Phi-3"

#### Step 3: Start the Local Server

1. In LM Studio, go to "Local Server" tab
2. Select your downloaded model
3. Click "Start Server"
4. Note the port (usually 1234)

#### Step 4: Configure and Run

Update `config.js`:
```javascript
USE_LOCAL_LLM: true,
LOCAL_LLM_PROVIDER: 'lmstudio',
LMSTUDIO_URL: 'http://localhost:1234/v1/chat/completions',
```

Then open `index.html` in your browser!

## 📋 System Requirements

### Minimum Requirements:
- **RAM**: 8GB (for smaller models like gemma2:2b)
- **Storage**: 2-4GB free space per model
- **CPU**: Modern multi-core processor
- **Browser**: Chrome, Edge, or Safari (for speech features)

### Recommended:
- **RAM**: 16GB+
- **Storage**: 10GB+ free space
- **CPU**: Recent processor (last 5 years)
- **GPU**: Optional but speeds up inference significantly

## 🛠️ Configuration Options

Edit `config.js` to customize:

### Using Different Local LLM Providers

```javascript
// For Ollama (DEFAULT)
USE_LOCAL_LLM: true,
LOCAL_LLM_PROVIDER: 'ollama',
OLLAMA_MODEL: 'llama3.2',

// For LM Studio
USE_LOCAL_LLM: true,
LOCAL_LLM_PROVIDER: 'lmstudio',

// For Custom endpoint (llama.cpp, etc.)
USE_LOCAL_LLM: true,
LOCAL_LLM_PROVIDER: 'custom',
CUSTOM_LLM_URL: 'http://localhost:8000/api/chat',
```

### Avatar Personality

```javascript
AVATAR_NAME: 'राज',  // Change the avatar's name
AVATAR_PERSONALITY: 'friendly',  // Options: 'friendly', 'professional', 'casual', 'humorous'
```

### Conversation Settings

```javascript
MAX_CONVERSATION_HISTORY: 10,  // How many messages to remember
RESPONSE_TEMPERATURE: 0.7,     // 0.0 = focused, 1.0 = creative
MAX_TOKENS: 200,               // Max length of responses
```

## 🎯 How to Use

### Voice Interaction

1. Click **"बोलना शुरू करें"** (Start Speaking)
2. Wait for **"सुन रहा हूँ..."** (Listening...)
3. Speak clearly in Hindi
4. The avatar will think, then respond with voice

### Text Interaction

1. Click **"टेक्स्ट लिखें"** (Type Text)
2. Type your message in Hindi
3. Press Enter or click **"भेजें"** (Send)
4. The avatar will respond

### Conversation Examples

Try these with the AI avatar:

- "मुझे भारत के बारे में बताओ" (Tell me about India)
- "आज मौसम कैसा है?" (How's the weather today?)
- "कोई मजेदार कहानी सुनाओ" (Tell me a funny story)
- "मैं आज उदास हूँ" (I'm sad today)
- "तुम्हारा क्या नाम है?" (What's your name?)

## 🔧 Troubleshooting

### Ollama Issues

**Problem**: "Ollama connection failed"

**Solutions**:
```bash
# Check if Ollama is running
ollama list

# Restart Ollama
ollama serve

# Test the model
ollama run llama3.2 "नमस्ते"
```

**Problem**: "Model not found"

**Solution**:
```bash
# List downloaded models
ollama list

# Download the model
ollama pull llama3.2
```

### CORS Issues

If you get CORS errors when running from `file://`:

**Solution 1**: Use a local server
```bash
# Python 3
python3 -m http.server 8000

# Then visit: http://localhost:8000
```

**Solution 2**: Use Firefox
- Firefox is more permissive with local file CORS

**Solution 3**: Configure Ollama CORS
```bash
# Set environment variable before starting Ollama
export OLLAMA_ORIGINS="*"
ollama serve
```

### Speech Recognition Issues

**Problem**: Microphone not working

**Solutions**:
1. Check browser permissions (Settings → Privacy → Microphone)
2. Use HTTPS or localhost (required for mic access)
3. Try a different browser (Chrome/Edge recommended)

**Problem**: Hindi not recognized

**Solutions**:
1. Speak clearly and at moderate pace
2. Reduce background noise
3. Use text input as alternative

### Performance Issues

**Problem**: Responses are slow

**Solutions**:
1. Use a smaller model: `ollama pull gemma2:2b`
2. Reduce `MAX_TOKENS` in config.js (try 100)
3. Close other applications
4. Consider using GPU acceleration

**Check GPU support**:
```bash
# For NVIDIA GPUs
nvidia-smi

# Ollama will automatically use GPU if available
```

## 🚀 Advanced Setup

### GPU Acceleration

Ollama automatically uses GPU if available. To verify:

```bash
# Check if GPU is being used
ollama run llama3.2 --verbose

# For NVIDIA (requires CUDA)
# Already supported by Ollama

# For AMD (requires ROCm)
# Check Ollama documentation

# For Apple Silicon (M1/M2/M3)
# Automatically uses Metal
```

### Running on a Remote Server

You can run the LLM on a powerful server and access it from any device:

1. **On the server**, start Ollama with network binding:
```bash
OLLAMA_HOST=0.0.0.0:11434 ollama serve
```

2. **Update config.js** on client:
```javascript
OLLAMA_URL: 'http://your-server-ip:11434/api/chat',
```

3. **Security note**: Use this only on trusted networks or set up proper authentication

### Using Other Open Source LLMs

#### llama.cpp
```bash
# Install
git clone https://github.com/ggerganov/llama.cpp
cd llama.cpp && make

# Run server
./server -m models/llama-model.gguf --host 0.0.0.0 --port 8080
```

Update config.js:
```javascript
LOCAL_LLM_PROVIDER: 'custom',
CUSTOM_LLM_URL: 'http://localhost:8080/completion',
```

#### Jan (Desktop App)
1. Download from [jan.ai](https://jan.ai)
2. Start local API server
3. Configure URL in config.js

## 📊 Model Comparison

| Model        | Size | RAM Needed | Speed | Quality | Best For        |
| ------------ | ---- | ---------- | ----- | ------- | --------------- |
| **llama3.2** | 3B   | 8GB        | ⚡⚡⚡   | ⭐⭐⭐⭐    | **Recommended** |
| gemma2:2b    | 2B   | 6GB        | ⚡⚡⚡⚡  | ⭐⭐⭐     | Low-end PCs     |
| phi3         | 3.8B | 8GB        | ⚡⚡⚡   | ⭐⭐⭐⭐    | Windows users   |
| mistral      | 7B   | 16GB       | ⚡⚡    | ⭐⭐⭐⭐⭐   | Best quality    |
| llama2       | 7B   | 16GB       | ⚡⚡    | ⭐⭐⭐⭐    | Classic choice  |

## 🔒 Privacy & Security

✅ **Your data stays on your computer**
- No data sent to external servers
- All processing happens locally
- Conversations are not saved or logged

✅ **No tracking or analytics**
✅ **No internet required** (after setup)
✅ **Completely open source**

## 📁 File Structure

```
moonshot/
├── index.html          # Main HTML file with avatar
├── style.css           # Styles and animations
├── script.js           # Application logic with LLM integration
├── config.js           # Configuration (LLM settings)
└── README.md          # This file
```

## 🎨 Customization

### Change Avatar Appearance

Edit the SVG in `index.html` (lines 20-86) to modify:
- Skin tone (change `#D4A574` color values)
- Hair style and color (`#2C2416`)
- Clothing color (`#2C5F7C`)
- Face shape and features

### Adjust Voice Settings

In `script.js`, modify the `speak()` method:
```javascript
utterance.rate = 0.9;   // Speech speed (0.1 to 10)
utterance.pitch = 0.9;  // Voice pitch (0 to 2) - lower for male
utterance.volume = 1;   // Volume (0 to 1)
```

### Customize Responses

Edit system prompts in `script.js` (line 283) to change personality:
```javascript
content: `You are ${CONFIG.AVATAR_NAME}, a friendly and helpful Hindi-speaking male avatar...`
```

## 🆚 Cloud API vs Local LLM

### Cloud API (OpenAI, etc.)
✅ Fast responses
✅ High quality
❌ Costs money
❌ Requires internet
❌ Privacy concerns

### Local LLM (Ollama, etc.)
✅ **100% FREE**
✅ **Complete privacy**
✅ **Works offline**
✅ **No usage limits**
❌ Needs good hardware
❌ Initial setup required

## 💡 Tips for Best Results

1. **For Hindi responses**: Some models trained primarily on English may mix languages. Use models with good multilingual support like llama3.2 or mistral.

2. **Speed up responses**: Reduce `MAX_TOKENS` to 100-150 for quicker replies

3. **Better conversations**: Increase `MAX_CONVERSATION_HISTORY` to 15-20 for longer memory

4. **Natural speech**: Use voice input when possible - the avatar responds more naturally to spoken queries

5. **Context matters**: Have longer conversations - the AI gets better as it learns about you

## 🐛 Known Limitations

- **Language mixing**: Some models may occasionally respond in English. Llama3.2 handles Hindi best.
- **Response time**: First response after starting takes longer (model loading)
- **Speech synthesis**: Browser's Hindi voice quality varies by OS
- **Resource usage**: Local LLMs use significant CPU/RAM during inference

## 🚧 Future Enhancements

- [ ] Support for more Indian languages (Tamil, Telugu, Bengali, etc.)
- [ ] Voice cloning for more natural avatar speech
- [ ] Video/webcam avatar option
- [ ] Mobile app version
- [ ] Conversation export/import
- [ ] Multiple avatar options (different faces, genders)
- [ ] Fine-tuned models specifically for Hindi conversation

## 🤝 Contributing

Feel free to contribute! Ideas:

- Test different LLM models and share results
- Improve Hindi language responses
- Add more avatar styles
- Create better fallback responses
- Optimize performance

## 📄 License

This project is open source and free to use for educational and personal purposes.

## 🙏 Credits

- **Web Speech API** by W3C
- **Ollama** for easy local LLM deployment
- **Meta's Llama** models
- **Open source LLM community**

## 📞 Support & Help

### Getting Help

1. Check this README thoroughly
2. Read error messages in browser console (F12)
3. Verify Ollama is running: `ollama list`
4. Test your model: `ollama run llama3.2 "test"`

### Common Questions

**Q: Do I need an internet connection?**
A: Only for initial setup. After downloading the model, everything works offline.

**Q: Is this really free?**
A: Yes! 100% free. No hidden costs, no API keys, no subscriptions.

**Q: Which model should I use?**
A: Start with `llama3.2` - it's fast, capable, and works well with Hindi.

**Q: Can I use this commercially?**
A: Check the specific model's license. Most open source models (Llama, Mistral) allow commercial use.

**Q: Why is my avatar responding in English?**
A: Try a different model or adjust the system prompt to emphasize Hindi-only responses.

---

## 🎉 Ready to Start?

1. Install Ollama: `curl -fsSL https://ollama.ai/install.sh | sh`
2. Download model: `ollama pull llama3.2`
3. Open `index.html`
4. Start chatting in Hindi!

**अपने AI अवतार के साथ बातचीत का आनंद लें! 🗣️**

**Enjoy chatting with your AI avatar! 🎤**
