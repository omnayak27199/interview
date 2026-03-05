const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));


// Path to questions file

const questionsFilePath = path.join(__dirname, 'questions.json');
const solutionsFilePath = path.join(__dirname, 'solutions.json');
const approachesFilePath = path.join(__dirname, 'approaches.json');

// Defensive initialization to prevent crashes if files are empty or malformed
let questionsData = [];
let solutionsData = {};
let approachesData = {};
try {
    const qRaw = fs.existsSync(questionsFilePath) ? fs.readFileSync(questionsFilePath, 'utf-8') : '[]';
    const parsedQ = JSON.parse(qRaw);
    questionsData = Array.isArray(parsedQ) ? parsedQ : [];
} catch (e) {
    questionsData = [];
}
try {
    const sRaw = fs.existsSync(solutionsFilePath) ? fs.readFileSync(solutionsFilePath, 'utf-8') : '{}';
    const parsedS = JSON.parse(sRaw);
    solutionsData = parsedS && typeof parsedS === 'object' && !Array.isArray(parsedS) ? parsedS : {};
} catch (e) {
    solutionsData = {};
}
try {
    const aRaw = fs.existsSync(approachesFilePath) ? fs.readFileSync(approachesFilePath, 'utf-8') : '{}';
    const parsedA = JSON.parse(aRaw);
    approachesData = parsedA && typeof parsedA === 'object' && !Array.isArray(parsedA) ? parsedA : {};
} catch (e) {
    approachesData = {};
}

function loadQuestions() {
    try {
        if (fs.existsSync(questionsFilePath)) {
            const raw = fs.readFileSync(questionsFilePath, 'utf-8');
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                questionsData = parsed;
            } else {
                questionsData = [];
            }
        } else {
            questionsData = [];
            fs.writeFileSync(questionsFilePath, '[]');
        }
    } catch (err) {
        questionsData = [];
    }
}

function loadSolutions() {
    try {
        if (fs.existsSync(solutionsFilePath)) {
            solutionsData = JSON.parse(fs.readFileSync(solutionsFilePath, 'utf-8'));
        } else {
            solutionsData = {};
            fs.writeFileSync(solutionsFilePath, '{}');
        }
    } catch (err) {
        solutionsData = {};
    }
}

function loadApproaches() {
    try {
        if (fs.existsSync(approachesFilePath)) {
            approachesData = JSON.parse(fs.readFileSync(approachesFilePath, 'utf-8'));
        } else {
            approachesData = {};
            fs.writeFileSync(approachesFilePath, '{}');
        }
    } catch (err) {
        approachesData = {};
    }
}

function saveQuestions() {
    try {
        fs.writeFileSync(questionsFilePath, JSON.stringify(questionsData, null, 2));
    } catch (err) {}
}
function saveSolutions() {
    try {
        fs.writeFileSync(solutionsFilePath, JSON.stringify(solutionsData, null, 2));
    } catch (err) {}
}
function saveApproaches() {
    try {
        fs.writeFileSync(approachesFilePath, JSON.stringify(approachesData, null, 2));
    } catch (err) {}
}

function parseQuestions(content, category) {
    const questions = [];
    const lines = content.split('\n');
    let currentQuestion = null;
    let inSolution = false;
    let inApproach = false;
    
    lines.forEach((line, idx) => {
        line = line.trim();
        
        // Check for question start
        if (line.match(/^\d+\./)) {
            if (currentQuestion) {
                questions.push(currentQuestion);
            }
            currentQuestion = {
                id: questions.length + 1,
                category: category,
                title: line.replace(/^\d+\.\s*/, ''),
                description: '',
                approach: '',
                solution: '',
                difficulty: 'Medium'
            };
            inSolution = false;
            inApproach = false;
        } 
        // Check for approach/logic section
        else if (line.match(/^(Logic:|Approach:|APPROACH)/i)) {
            inApproach = true;
            inSolution = false;
        }
        // Check for solution/code section
        else if (line.match(/^(Code:|Solution:|SOLUTION)/i)) {
            inSolution = true;
            inApproach = false;
        }
        // Add content to appropriate field
        else if (currentQuestion && line) {
            if (inSolution) {
                currentQuestion.solution += line + '\n';
            } else if (inApproach) {
                currentQuestion.approach += line + '\n';
            } else {
                currentQuestion.description += line + '\n';
            }
        }
    });
    
    if (currentQuestion) {
        questions.push(currentQuestion);
    }
    
    return questions;
}

function parseMarkdownQuestions(content) {
    const questions = [];
    const sections = content.split(/^##\s+/m).filter(s => s.trim());
    
    sections.forEach((section, idx) => {
        const lines = section.split('\n');
        const title = lines[0].trim();
        let description = '';
        let approach = '';
        let solution = '';
        let inSolution = false;
        let inApproach = false;
        
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i];
            
            // Check for section markers
            if (line.match(/^###\s+(Solution|Code)/i)) {
                inSolution = true;
                inApproach = false;
                continue;
            } else if (line.match(/^###\s+(Approach|Logic)/i) || line.match(/^Approach:/i)) {
                inApproach = true;
                inSolution = false;
                continue;
            } else if (line.match(/^Answer:/i)) {
                inSolution = true;
                inApproach = false;
                continue;
            }
            
            // Add content to appropriate section
            if (inSolution) {
                solution += line + '\n';
            } else if (inApproach) {
                approach += line + '\n';
            } else {
                description += line + '\n';
            }
        }
        
        questions.push({
            id: idx + 100,
            category: 'Interview Questions',
            title: title,
            description: description.trim(),
            approach: approach.trim(),
            solution: solution.trim(),
            difficulty: 'Medium'
        });
    });
    
    return questions;
}

// Initialize questions
loadQuestions();

// Routes


// Get all questions (question text only)
app.get('/api/questions', (req, res) => {
    loadQuestions();
    res.json(questionsData);
});

// Get solution for a question
app.get('/api/solutions/:id', (req, res) => {
    loadSolutions();
    const id = req.params.id;
    res.json({ solution: solutionsData[id] || '' });
});

// Get approach for a question
app.get('/api/approaches/:id', (req, res) => {
    loadApproaches();
    const id = req.params.id;
    res.json({ approach: approachesData[id] || '' });
});



// Get question by ID (question text only)
app.get('/api/questions/:id', (req, res) => {
    loadQuestions();
    const question = questionsData.find(q => q.id === parseInt(req.params.id));
    if (question) {
        res.json(question);
    } else {
        res.status(404).json({ error: 'Question not found' });
    }
});

app.post('/api/execute', (req, res) => {
    const { code, language } = req.body;
    
    if (!code) {
        return res.status(400).json({ error: 'No code provided' });
    }
    
    const tempDir = os.tmpdir();
    let fileName, command;
    
    // Determine file extension and command based on language
    switch (language) {
        case 'cpp':
        case 'c++':
            fileName = path.join(tempDir, `temp_${Date.now()}.cpp`);
            const outputFile = path.join(tempDir, `temp_${Date.now()}`);
            fs.writeFileSync(fileName, code);
            command = `g++ "${fileName}" -o "${outputFile}" && "${outputFile}"`;
            break;
        case 'python':
            fileName = path.join(tempDir, `temp_${Date.now()}.py`);
            fs.writeFileSync(fileName, code);
            command = `python3 "${fileName}"`;
            break;
        case 'javascript':
            fileName = path.join(tempDir, `temp_${Date.now()}.js`);
            fs.writeFileSync(fileName, code);
            command = `node "${fileName}"`;
            break;
        case 'c':
            fileName = path.join(tempDir, `temp_${Date.now()}.c`);
            const cOutputFile = path.join(tempDir, `temp_${Date.now()}`);
            fs.writeFileSync(fileName, code);
            command = `gcc "${fileName}" -o "${cOutputFile}" && "${cOutputFile}"`;
            break;
        default:
            return res.status(400).json({ error: 'Unsupported language' });
    }
    
    // Execute the code with a timeout
    exec(command, { timeout: 5000 }, (error, stdout, stderr) => {
        // Clean up temp file
        try {
            if (fs.existsSync(fileName)) fs.unlinkSync(fileName);
        } catch (e) {}
        
        if (error) {
            return res.json({
                success: false,
                output: stderr || error.message,
                error: true
            });
        }
        
        res.json({
            success: true,
            output: stdout || stderr,
            error: false
        });
    });
});



// CREATE new question (question text only)
app.post('/api/questions', (req, res) => {
    loadQuestions();
    const { title, category, description, difficulty } = req.body;
    if (!title || !category) {
        return res.status(400).json({ error: 'Title and category are required' });
    }
    const newQuestion = {
        id: Date.now(),
        title,
        category,
        description: description || '',
        difficulty: difficulty || 'Medium'
    };
    questionsData.push(newQuestion);
    saveQuestions();
    res.json(newQuestion);
});

// CREATE/UPDATE solution for a question
app.post('/api/solutions/:id', (req, res) => {
    loadSolutions();
    const id = req.params.id;
    const { solution } = req.body;
    solutionsData[id] = solution || '';
    saveSolutions();
    res.json({ success: true });
});

// CREATE/UPDATE approach for a question
app.post('/api/approaches/:id', (req, res) => {
    loadApproaches();
    const id = req.params.id;
    const { approach } = req.body;
    approachesData[id] = approach || '';
    saveApproaches();
    res.json({ success: true });
});



// UPDATE existing question (question text only)
app.put('/api/questions/:id', (req, res) => {
    loadQuestions();
    const questionId = parseInt(req.params.id);
    const questionIndex = questionsData.findIndex(q => q.id === questionId);
    if (questionIndex === -1) {
        return res.status(404).json({ error: 'Question not found' });
    }
    const { title, category, description, difficulty } = req.body;
    questionsData[questionIndex] = {
        ...questionsData[questionIndex],
        title: title || questionsData[questionIndex].title,
        category: category || questionsData[questionIndex].category,
        description: description !== undefined ? description : questionsData[questionIndex].description,
        difficulty: difficulty || questionsData[questionIndex].difficulty
    };
    saveQuestions();
    res.json(questionsData[questionIndex]);
});



// DELETE question (and remove from solutions/approaches)
app.delete('/api/questions/:id', (req, res) => {
    loadQuestions();
    loadSolutions();
    loadApproaches();
    const questionId = parseInt(req.params.id);
    const questionIndex = questionsData.findIndex(q => q.id === questionId);
    if (questionIndex === -1) {
        return res.status(404).json({ error: 'Question not found' });
    }
    const deletedQuestion = questionsData.splice(questionIndex, 1)[0];
    delete solutionsData[questionId];
    delete approachesData[questionId];
    saveQuestions();
    saveSolutions();
    saveApproaches();
    res.json({ message: 'Question deleted successfully', question: deletedQuestion });
});


// Initial load
loadQuestions();
loadSolutions();
loadApproaches();

app.listen(PORT, () => {
    console.log(`🚀 omprakash Coding Platform running on http://localhost:${PORT}`);
    console.log(`📚 Using questions.json, solutions.json, approaches.json`);
    console.log(`✏️  Features: View, Create, Edit, Delete questions, solutions, approaches`);
});
