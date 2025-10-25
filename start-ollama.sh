#!/bin/bash
# Start Ollama Server for Hindi Avatar App

echo "🚀 Starting Ollama server for Hindi Speaking Avatar..."

# Check if Ollama is already running
if pgrep -x "ollama" > /dev/null; then
    echo "✅ Ollama is already running!"
    echo "📊 Available models:"
    ollama list
else
    echo "🔄 Starting Ollama server..."
    ollama serve > /dev/null 2>&1 &

    # Wait for server to start
    sleep 2

    if pgrep -x "ollama" > /dev/null; then
        echo "✅ Ollama server started successfully!"
        echo "📊 Available models:"
        ollama list
    else
        echo "❌ Failed to start Ollama server"
        exit 1
    fi
fi

echo ""
echo "🎉 Ready to use! Now open index.html in your browser."
echo ""
echo "💡 Tip: Keep this terminal open while using the avatar."
echo ""

