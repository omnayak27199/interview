#!/bin/bash

echo "🔍 Checking prerequisites for Qserver..."
echo ""

# Check Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "✓ Node.js is installed: $NODE_VERSION"
else
    echo "❌ Node.js is NOT installed"
    echo "   Install from: https://nodejs.org/ or use your package manager:"
    echo "   Ubuntu/Debian: sudo apt install nodejs npm"
    echo "   Fedora: sudo dnf install nodejs npm"
    echo "   Arch: sudo pacman -S nodejs npm"
    echo ""
fi

# Check npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm --version)
    echo "✓ npm is installed: $NPM_VERSION"
else
    echo "❌ npm is NOT installed"
    echo ""
fi

# Check Python
if command -v python3 &> /dev/null; then
    PYTHON_VERSION=$(python3 --version)
    echo "✓ Python 3 is installed: $PYTHON_VERSION"
else
    echo "⚠ Python 3 is NOT installed (needed for Python code execution)"
    echo "   Install: sudo apt install python3"
    echo ""
fi

# Check g++
if command -v g++ &> /dev/null; then
    GCC_VERSION=$(g++ --version | head -n1)
    echo "✓ g++ is installed: $GCC_VERSION"
else
    echo "⚠ g++ is NOT installed (needed for C++ code execution)"
    echo "   Install: sudo apt install g++"
    echo ""
fi

# Check gcc
if command -v gcc &> /dev/null; then
    GCC_VERSION=$(gcc --version | head -n1)
    echo "✓ gcc is installed: $GCC_VERSION"
else
    echo "⚠ gcc is NOT installed (needed for C code execution)"
    echo "   Install: sudo apt install gcc"
    echo ""
fi

echo ""
echo "================================================"
echo ""

if command -v node &> /dev/null && command -v npm &> /dev/null; then
    echo "✓ All core prerequisites are installed!"
    echo ""
    echo "To install dependencies and start the server:"
    echo "  1. cd /home/om/cnod/Qserver"
    echo "  2. npm install"
    echo "  3. npm start"
    echo ""
    echo "Then open: http://localhost:3000"
else
    echo "⚠ Please install Node.js and npm first, then run this script again."
    echo ""
    echo "Quick install on Debian/Ubuntu:"
    echo "  sudo apt update"
    echo "  sudo apt install nodejs npm"
    echo ""
fi
