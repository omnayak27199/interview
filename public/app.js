// Global variables
let questions = [];
let currentQuestion = null;
let editor = null;

// API base URL
const API_URL = 'http://localhost:3000/api';

// Default code templates
const codeTemplates = {
    cpp: `#include <iostream>
using namespace std;

int main() {
    // Write your code here
    cout << "Hello, World!" << endl;
    return 0;
}`,
    c: `#include <stdio.h>

int main() {
    // Write your code here
    printf("Hello, World!\\n");
    return 0;
}`,
    python: `# Write your code here
print("Hello, World!")`,
    javascript: `// Write your code here
console.log("Hello, World!");`
};

// Initialize the application
async function init() {
    // Initialize CodeMirror editor
    editor = CodeMirror(document.getElementById('code-editor'), {
        mode: 'text/x-csrc',
        theme: 'monokai',
        lineNumbers: true,
        indentUnit: 4,
        tabSize: 4,
        lineWrapping: false,
        value: codeTemplates.c
    });

    // Editor is hidden by default; toggle on button click
    const toggleBtn = document.getElementById('toggle-editor-btn');
    const editorSection = document.getElementById('editor-section');
    const resizer = document.getElementById('resizer');
    let editorVisible = false;

    toggleBtn.addEventListener('click', () => {
        editorVisible = !editorVisible;
        if (editorVisible) {
            editorSection.style.display = 'flex';
            resizer.style.display = '';
            toggleBtn.textContent = '✖ Hide Editor';
            toggleBtn.classList.add('active');
            setTimeout(() => editor.refresh(), 50);
        } else {
            editorSection.style.display = 'none';
            resizer.style.display = 'none';
            toggleBtn.textContent = '⚡ Code Editor';
            toggleBtn.classList.remove('active');
        }
    });
    // Initially hide resizer too
    if (resizer) resizer.style.display = 'none';

    // Load questions
    await loadQuestions();

    // Setup event listeners
    setupEventListeners();
}

// Load questions from API
async function loadQuestions() {
    try {
        const response = await fetch(`${API_URL}/questions`);
        questions = await response.json();
        
        // Populate category filter
        populateCategoryFilter();
        
        // Display questions list
        displayQuestionsList(questions);
        
        addTerminalLine(`Loaded ${questions.length} questions`, 'success');
    } catch (error) {
        console.error('Error loading questions:', error);
        addTerminalLine('Error loading questions. Make sure server is running.', 'error');
    }
}

// Populate category filter dropdown
function populateCategoryFilter() {
    const categoryFilter = document.getElementById('category-filter');
    const categories = ['all', ...new Set(questions.map(q => q.category))];
    
    categoryFilter.innerHTML = categories.map(cat => 
        `<option value="${cat}">${cat === 'all' ? 'All Categories' : cat}</option>`
    ).join('');
}

// Display questions in sidebar
function displayQuestionsList(questionsToDisplay) {
    const questionsList = document.getElementById('questions-list');
    
    if (questionsToDisplay.length === 0) {
        questionsList.innerHTML = '<p style="color: #858585; padding: 10px;">No questions found</p>';
        return;
    }
    
    questionsList.innerHTML = questionsToDisplay.map((q, index) => `
        <div class="question-item" data-id="${q.id}">
            <div class="question-item-header">
                <span class="question-number">#${index + 1}</span>
                <span class="question-category">${q.category}</span>
            </div>
            <div class="question-item-title">${q.title}</div>
        </div>
    `).join('');
    
    // Add click listeners to question items
    document.querySelectorAll('.question-item').forEach(item => {
        item.addEventListener('click', () => {
            const questionId = parseInt(item.dataset.id);
            loadQuestion(questionId);
            
            // Update active state
            document.querySelectorAll('.question-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        });
    });
}

// Load a specific question
async function loadQuestion(questionId) {
    try {
        // Fetch question metadata
        const response = await fetch(`${API_URL}/questions/${questionId}`);
        currentQuestion = await response.json();

        // Fetch approach and solution in parallel
        const [approachRes, solutionRes] = await Promise.all([
            fetch(`${API_URL}/approaches/${questionId}`),
            fetch(`${API_URL}/solutions/${questionId}`)
        ]);
        const approachData = await approachRes.json();
        const solutionData = await solutionRes.json();

        // Update question details
        document.getElementById('question-title').textContent = currentQuestion.title;
        document.getElementById('question-description').innerHTML = formatProse(currentQuestion.description);
        document.getElementById('question-approach').innerHTML = formatProse(approachData.approach || '');
        document.getElementById('question-solution').innerHTML = formatSolution(solutionData.solution || '');

        // Update difficulty badge
        const badge = document.getElementById('difficulty-badge');
        badge.textContent = currentQuestion.difficulty;
        badge.className = `difficulty-badge ${currentQuestion.difficulty.toLowerCase()}`;

        // Populate edit form
        document.getElementById('edit-title').value = currentQuestion.title;
        document.getElementById('edit-category').value = currentQuestion.category;
        document.getElementById('edit-difficulty').value = currentQuestion.difficulty;
        document.getElementById('edit-description').value = currentQuestion.description;
        document.getElementById('edit-approach').value = approachData.approach || '';
        document.getElementById('edit-solution').value = solutionData.solution || '';

        addTerminalLine(`Loaded: ${currentQuestion.title}`, 'success');
    } catch (error) {
        console.error('Error loading question:', error);
        addTerminalLine('Error loading question details', 'error');
    }
}

// Format prose text (description, approach)
function formatProse(text) {
    if (!text) return '<p class="placeholder-text">No content available.</p>';
    const escaped = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    // Convert **bold**
    let html = escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    // Convert `inline code`
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Convert lines to paragraphs
    const lines = html.split('\n');
    let result = '';
    for (const line of lines) {
        if (line.trim() === '') {
            result += '<br>';
        } else if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
            result += '<li>' + line.trim().slice(2) + '</li>';
        } else {
            result += '<p>' + line + '</p>';
        }
    }
    return '<div class="prose">' + result + '</div>';
}

// Format solution as a styled code block
function formatSolution(text) {
    if (!text) return '<p class="placeholder-text" style="padding:16px">No solution available yet.</p>';
    const escaped = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    return `<div class="solution-view">
        <div class="sol-header">
            <span class="dot red"></span>
            <span class="dot yellow"></span>
            <span class="dot green"></span>
            <span style="margin-left:8px">solution.c</span>
        </div>
        <pre>${escaped}</pre>
    </div>`;
}

// Setup event listeners
function setupEventListeners() {
    // Language selector
    document.getElementById('language-select').addEventListener('change', (e) => {
        const language = e.target.value;
        updateEditorMode(language);
        editor.setValue(codeTemplates[language] || '');
    });
    
    // Run button
    document.getElementById('run-btn').addEventListener('click', runCode);
    
    // Clear button
    document.getElementById('clear-btn').addEventListener('click', () => {
        const language = document.getElementById('language-select').value;
        editor.setValue(codeTemplates[language]);
        addTerminalLine('Editor cleared', 'success');
    });
    
    // Category filter
    document.getElementById('category-filter').addEventListener('change', (e) => {
        const category = e.target.value;
        if (category === 'all') {
            displayQuestionsList(questions);
        } else {
            const filtered = questions.filter(q => q.category === category);
            displayQuestionsList(filtered);
        }
    });
    
    // Tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            
            // Update active tab button
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Show corresponding tab content
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(`${tab}-tab`).classList.add('active');
        });
    });
    
    // Add question button
    document.getElementById('add-question-btn').addEventListener('click', openAddModal);
    
    // Create question button
    document.getElementById('create-question-btn').addEventListener('click', createQuestion);
    
    // Save question button (edit)
    document.getElementById('save-question-btn').addEventListener('click', saveQuestion);
    
    // Delete question button
    document.getElementById('delete-question-btn').addEventListener('click', deleteQuestion);
}

// Update editor mode based on language
function updateEditorMode(language) {
    const modes = {
        cpp: 'text/x-c++src',
        c: 'text/x-csrc',
        python: 'text/x-python',
        javascript: 'text/javascript'
    };
    
    editor.setOption('mode', modes[language]);
}

// Run code
async function runCode() {
    const code = editor.getValue();
    const language = document.getElementById('language-select').value;
    
    if (!code.trim()) {
        addTerminalLine('Error: No code to execute', 'error');
        return;
    }
    
    // Clear terminal and show executing message
    clearTerminal();
    addTerminalLine(`Executing ${language} code...`, 'normal');
    
    // Disable run button
    const runBtn = document.getElementById('run-btn');
    runBtn.disabled = true;
    runBtn.textContent = '⏳ Running...';
    
    try {
        const response = await fetch(`${API_URL}/execute`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ code, language })
        });
        
        const result = await response.json();
        
        if (result.success) {
            addTerminalLine('Execution completed successfully:', 'success');
            addTerminalLine(result.output, 'normal');
        } else {
            addTerminalLine('Execution failed:', 'error');
            addTerminalLine(result.output, 'error');
        }
    } catch (error) {
        addTerminalLine('Error: Could not execute code', 'error');
        addTerminalLine(error.message, 'error');
    } finally {
        // Re-enable run button
        runBtn.disabled = false;
        runBtn.textContent = '▶ Run';
    }
}

// Terminal helper functions
function addTerminalLine(text, type = 'normal') {
    const terminal = document.getElementById('terminal');
    const line = document.createElement('div');
    
    if (type === 'error') {
        line.className = 'terminal-line error';
        line.textContent = `[error] ${text}`;
    } else if (type === 'success') {
        line.className = 'terminal-line success';
        line.textContent = `[ok] ${text}`;
    } else if (type === 'normal') {
        line.className = 'terminal-line';
        line.textContent = `$ ${text}`;
    } else {
        line.className = 'terminal-line info';
        line.textContent = text;
    }
    
    terminal.appendChild(line);
    terminal.scrollTop = terminal.scrollHeight;
}

function clearTerminal() {
    const terminal = document.getElementById('terminal');
    terminal.innerHTML = '';
}

// Modal functions
function openAddModal() {
    document.getElementById('add-question-modal').classList.add('active');
    // Clear form fields
    document.getElementById('new-title').value = '';
    document.getElementById('new-category').value = '';
    document.getElementById('new-difficulty').value = 'Medium';
    document.getElementById('new-description').value = '';
    document.getElementById('new-approach').value = '';
    document.getElementById('new-solution').value = '';
}

function closeAddModal() {
    document.getElementById('add-question-modal').classList.remove('active');
}

// Create new question
async function createQuestion() {
    const title = document.getElementById('new-title').value.trim();
    const category = document.getElementById('new-category').value.trim();
    const difficulty = document.getElementById('new-difficulty').value;
    const description = document.getElementById('new-description').value.trim();
    const approach = document.getElementById('new-approach').value.trim();
    const solution = document.getElementById('new-solution').value.trim();
    
    if (!title || !category) {
        alert('Please provide at least a title and category for the question.');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/questions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title,
                category,
                difficulty,
                description,
                approach,
                solution
            })
        });
        
        const newQuestion = await response.json();
        
        if (response.ok) {
            questions.push(newQuestion);
            displayQuestionsList(questions);
            populateCategoryFilter();
            closeAddModal();
            addTerminalLine(`Created new question: ${title}`, 'success');
            
            // Load the new question
            loadQuestion(newQuestion.id);
        } else {
            addTerminalLine('Error creating question', 'error');
        }
    } catch (error) {
        console.error('Error creating question:', error);
        addTerminalLine('Error creating question', 'error');
    }
}

// Save question (update)
async function saveQuestion() {
    if (!currentQuestion) {
        addTerminalLine('No question selected to save', 'error');
        return;
    }
    
    const title = document.getElementById('edit-title').value.trim();
    const category = document.getElementById('edit-category').value.trim();
    const difficulty = document.getElementById('edit-difficulty').value;
    const description = document.getElementById('edit-description').value.trim();
    const approach = document.getElementById('edit-approach').value.trim();
    const solution = document.getElementById('edit-solution').value.trim();
    
    if (!title || !category) {
        alert('Title and category are required.');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/questions/${currentQuestion.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title,
                category,
                difficulty,
                description,
                approach,
                solution
            })
        });
        
        const updatedQuestion = await response.json();
        
        if (response.ok) {
            // Update in local questions array
            const index = questions.findIndex(q => q.id === currentQuestion.id);
            if (index !== -1) {
                questions[index] = updatedQuestion;
            }
            
            displayQuestionsList(questions);
            populateCategoryFilter();
            loadQuestion(updatedQuestion.id);
            addTerminalLine(`Saved changes to: ${title}`, 'success');
            
            // Switch back to description tab
            document.querySelector('.tab-btn[data-tab="description"]').click();
        } else {
            addTerminalLine('Error saving question', 'error');
        }
    } catch (error) {
        console.error('Error saving question:', error);
        addTerminalLine('Error saving question', 'error');
    }
}

// Delete question
async function deleteQuestion() {
    if (!currentQuestion) {
        addTerminalLine('No question selected to delete', 'error');
        return;
    }
    
    if (!confirm(`Are you sure you want to delete "${currentQuestion.title}"?`)) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/questions/${currentQuestion.id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            // Remove from local questions array
            questions = questions.filter(q => q.id !== currentQuestion.id);
            
            displayQuestionsList(questions);
            populateCategoryFilter();
            addTerminalLine(`Deleted question: ${currentQuestion.title}`, 'success');
            
            // Clear current question display
            currentQuestion = null;
            document.getElementById('question-title').textContent = 'Select a question to begin';
            document.getElementById('question-description').innerHTML = '<p class="placeholder-text">Choose a question from the sidebar.</p>';
            document.getElementById('question-approach').innerHTML = '<p class="placeholder-text">Approach will be shown here.</p>';
            document.getElementById('question-solution').innerHTML = '<p class="placeholder-text" style="padding:16px">Solution will be shown here.</p>';
            document.getElementById('difficulty-badge').textContent = '';
            
            // Switch to description tab
            document.querySelector('.tab-btn[data-tab="description"]').click();
        } else {
            addTerminalLine('Error deleting question', 'error');
        }
    } catch (error) {
        console.error('Error deleting question:', error);
        addTerminalLine('Error deleting question', 'error');
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);
