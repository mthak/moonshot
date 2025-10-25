# Quick Start Guide - Hindi Speaking Avatar

## 🚀 Get Started in 5 Minutes (No API Keys!)

### Step 1: Install Ollama (2 minutes)

**macOS/Linux:**
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

**Windows:**
Download from: https://ollama.ai/download

### Step 2: Download AI Model (2 minutes)

```bash
ollama pull llama3.2
```

Wait for download to complete (~2GB)

### Step 3: Verify Setup (30 seconds)

```bash
# Check if Ollama is running
ollama list

# Should show "llama3.2" in the list
```

### Step 4: Run the Application (30 seconds)

1. Double-click `index.html` file
2. Or open terminal and run:
   ```bash
   open index.html
   ```

### Step 5: Start Talking! 🎤

1. Click "बोलना शुरू करें" (Start Speaking)
2. Allow microphone access when asked
3. Say "नमस्ते" (Hello)
4. Wait for the avatar to respond!

## ✅ Verification Checklist

- [ ] Ollama installed
- [ ] llama3.2 model downloaded
- [ ] index.html opened in browser
- [ ] Microphone permission granted
- [ ] Avatar responds to your Hindi input

## 🐛 Quick Troubleshooting

### Ollama Not Working?

```bash
# Start Ollama manually
ollama serve
```

### Model Not Found?

```bash
# Re-download the model
ollama pull llama3.2
```

### Browser CORS Error?

Use a local server:
```bash
python3 -m http.server 8000
# Then visit: http://localhost:8000
```

### Microphone Not Working?

1. Use Chrome or Edge browser
2. Check browser Settings → Privacy → Microphone
3. Make sure you're on `localhost` or `https://`

## 🎉 That's It!

You now have a fully functional Hindi-speaking AI avatar running **completely free** on your computer!

## 💡 Pro Tips

- Use text input if microphone isn't working
- Try different models: `ollama pull mistral` or `ollama pull phi3`
- Adjust settings in `config.js` for customization

## 📖 Need More Help?

Read the full `README.md` for:
- Detailed troubleshooting
- Configuration options
- Model comparisons
- Advanced features

## 🗣️ Example Conversations

Try these:
- "मुझे कुछ बताओ" (Tell me something)
- "आज का मौसम कैसा है?" (How's the weather?)
- "तुम कौन हो?" (Who are you?)
- "मुझे एक कहानी सुनाओ" (Tell me a story)

---

**अब शुरू करें! Start now!** 🚀

