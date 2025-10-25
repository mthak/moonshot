#!/bin/bash
# Hindi Speaking Avatar - Automated Setup Script
# This script installs Ollama and downloads the recommended model

set -e

echo "================================================"
echo "Hindi Speaking Avatar - Setup Script"
echo "================================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check OS
OS="$(uname -s)"
echo "${BLUE}Detected OS: $OS${NC}"
echo ""

# Function to check if Ollama is installed
check_ollama() {
    if command -v ollama &> /dev/null; then
        echo "${GREEN}✓ Ollama is already installed${NC}"
        return 0
    else
        echo "${YELLOW}✗ Ollama is not installed${NC}"
        return 1
    fi
}

# Function to install Ollama
install_ollama() {
    echo "${BLUE}Installing Ollama...${NC}"

    case "$OS" in
        Darwin*|Linux*)
            curl -fsSL https://ollama.ai/install.sh | sh
            ;;
        MINGW*|MSYS*|CYGWIN*)
            echo "${YELLOW}Windows detected. Please download Ollama from:${NC}"
            echo "https://ollama.ai/download"
            echo ""
            echo "After installation, run this script again."
            exit 1
            ;;
        *)
            echo "${YELLOW}Unsupported OS. Please install Ollama manually from:${NC}"
            echo "https://ollama.ai/download"
            exit 1
            ;;
    esac
}

# Function to start Ollama service
start_ollama() {
    echo "${BLUE}Starting Ollama service...${NC}"

    # Check if already running
    if pgrep -x "ollama" > /dev/null; then
        echo "${GREEN}✓ Ollama service is already running${NC}"
    else
        # Start in background
        ollama serve > /dev/null 2>&1 &
        sleep 2
        echo "${GREEN}✓ Ollama service started${NC}"
    fi
}

# Function to download model
download_model() {
    local model=$1
    echo ""
    echo "${BLUE}Downloading model: $model${NC}"
    echo "This may take a few minutes depending on your internet speed..."
    echo ""

    if ollama pull "$model"; then
        echo "${GREEN}✓ Model $model downloaded successfully${NC}"
        return 0
    else
        echo "${YELLOW}✗ Failed to download model $model${NC}"
        return 1
    fi
}

# Function to test model
test_model() {
    local model=$1
    echo ""
    echo "${BLUE}Testing model: $model${NC}"
    echo ""

    response=$(ollama run "$model" "नमस्ते" 2>&1 | head -n 1)

    if [ -n "$response" ]; then
        echo "${GREEN}✓ Model test successful!${NC}"
        echo "Response: $response"
        return 0
    else
        echo "${YELLOW}✗ Model test failed${NC}"
        return 1
    fi
}

# Main setup flow
echo "Step 1: Checking Ollama installation..."
if ! check_ollama; then
    echo ""
    read -p "Would you like to install Ollama now? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        install_ollama
        echo ""
    else
        echo "Setup cancelled. Please install Ollama manually and run this script again."
        exit 0
    fi
fi

echo ""
echo "Step 2: Starting Ollama service..."
start_ollama

echo ""
echo "Step 3: Choosing AI model..."
echo ""
echo "Available models:"
echo "  1) llama3.2    - RECOMMENDED (3GB, balanced)"
echo "  2) gemma2:2b   - Lightweight (2GB, fast)"
echo "  3) mistral     - High quality (4GB, slower)"
echo "  4) phi3        - Microsoft (2.3GB, efficient)"
echo ""

read -p "Enter your choice (1-4, default: 1): " model_choice
model_choice=${model_choice:-1}

case $model_choice in
    1) MODEL="llama3.2" ;;
    2) MODEL="gemma2:2b" ;;
    3) MODEL="mistral" ;;
    4) MODEL="phi3" ;;
    *) MODEL="llama3.2" ;;
esac

echo ""
echo "Selected model: $MODEL"

# Check if model is already downloaded
if ollama list | grep -q "$MODEL"; then
    echo "${GREEN}✓ Model $MODEL is already downloaded${NC}"
else
    download_model "$MODEL"
fi

# Update config.js with selected model
echo ""
echo "Step 4: Updating configuration..."
if [ -f "config.js" ]; then
    # Update the model in config.js
    if [[ "$OS" == "Darwin"* ]]; then
        # macOS
        sed -i '' "s/OLLAMA_MODEL: '[^']*'/OLLAMA_MODEL: '$MODEL'/" config.js
    else
        # Linux
        sed -i "s/OLLAMA_MODEL: '[^']*'/OLLAMA_MODEL: '$MODEL'/" config.js
    fi
    echo "${GREEN}✓ Configuration updated${NC}"
else
    echo "${YELLOW}Warning: config.js not found in current directory${NC}"
fi

# Test the setup
echo ""
echo "Step 5: Testing the setup..."
if test_model "$MODEL"; then
    echo ""
    echo "${GREEN}================================================${NC}"
    echo "${GREEN}       Setup completed successfully! 🎉${NC}"
    echo "${GREEN}================================================${NC}"
    echo ""
    echo "Next steps:"
    echo "  1. Open index.html in your browser"
    echo "  2. Click 'बोलना शुरू करें' (Start Speaking)"
    echo "  3. Allow microphone access"
    echo "  4. Start chatting in Hindi!"
    echo ""
    echo "For text input without microphone:"
    echo "  Click 'टेक्स्ट लिखें' (Type Text)"
    echo ""

    # Try to open the application
    read -p "Would you like to open the application now? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        if [ -f "index.html" ]; then
            case "$OS" in
                Darwin*)
                    open index.html
                    ;;
                Linux*)
                    xdg-open index.html 2>/dev/null || echo "Please open index.html manually"
                    ;;
            esac
        else
            echo "${YELLOW}index.html not found. Please navigate to the correct directory.${NC}"
        fi
    fi
else
    echo ""
    echo "${YELLOW}Setup completed but model test failed.${NC}"
    echo "Please check:"
    echo "  1. Ollama is running: ollama list"
    echo "  2. Try running: ollama run $MODEL"
    echo ""
fi

echo ""
echo "Need help? Check README.md for detailed documentation."
echo ""

