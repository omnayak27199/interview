# omprakash - Coding Practice Platform

A full-featured local web-based coding practice platform with question management, integrated code editor, and terminal for code execution.

## Features

- 📝 **Browse Coding Questions** - Automatically loads questions from your local files
- 💻 **Integrated Code Editor** - Syntax highlighting with CodeMirror
- ▶️ **Execute Code** - Run code in multiple languages (C++, C, Python, JavaScript)
- 🖥️ **Terminal Output** - View execution results in a terminal
- 📚 **View Solutions & Approaches** - See detailed explanations and code solutions
- ✏️ **Edit Questions** - Modify existing questions, solutions, and approaches
- ➕ **Add New Questions** - Create custom coding problems
- 🗑️ **Delete Questions** - Remove questions you don't need
- 🎯 **Filter by Category** - Organize and filter questions by topic
- 🌙 **Professional Dark Theme** - Modern, eye-friendly interface

## Prerequisites

- Node.js (v14 or higher)
- g++ compiler (for C++)
- gcc compiler (for C)
- Python 3 (for Python code execution)

## Installation

1. Navigate to the Qserver directory:
```bash
cd /home/om/cnod/Qserver
```

2. Install dependencies:
```bash
npm install
```

## Running the Server

Start the server with:
```bash
npm start
```

Or for development with auto-restart:
```bash
npm run dev
```

The server will start on `http://localhost:3000`

## Usage

1. Open your browser and go to `http://localhost:3000`
2. Browse questions from the sidebar
3. Click on a question to view its description
4. View the **Approach** tab to see the problem-solving strategy
5. View the **Solution** tab to see the code solution
6. Write your code in the editor
7. Select your programming language
8. Click "Run Code" to execute
9. View output in the terminal section

### Managing Questions

**Add New Question:**
- Click the "➕ Add New Question" button in the sidebar
- Fill in the title, category, difficulty, description, approach, and solution
- Click "Create Question"

**Edit Question:**
- Select a question from the sidebar
- Click the "✏️ Edit" tab
- Modify any fields (title, category, difficulty, description, approach, solution)
- Click "💾 Save Changes"

**Delete Question:**
- Select a question from the sidebar
- Click the "✏️ Edit" tab
- Click "🗑️ Delete Question"
- Confirm deletion

## Project Structure

```
Qserver/
├── server.js           # Express backend server
├── package.json        # Node.js dependencies
├── README.md          # This file
└── public/            # Frontend files
    ├── index.html     # Main HTML page
    ├── styles.css     # Styling
    └── app.js         # Frontend JavaScript
```

## How It Works

- The server reads question files from the parent `cnod` folder
- Questions are loaded from `.txt` and `.md` files
- Code execution happens in temporary files on your system
- Results are returned and displayed in the terminal

## Supported Languages

- C++ (`.cpp`)
- C (`.c`)
- Python (`.py`)
- JavaScript (`.js`)

## Security Note

This is a local development tool. The code execution feature runs code directly on your system. Only use this on your local machine and do not expose it to the internet.

## Troubleshooting

**Questions not loading:**
- Make sure the question files exist in the parent `cnod` folder
- Check the server console for error messages

**Code not executing:**
- Ensure compilers are installed (g++, gcc, python3, node)
- Check if the code has syntax errors

**Port already in use:**
- Change the PORT variable in `server.js` to a different port number

## License

ISC
