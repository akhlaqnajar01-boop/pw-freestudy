// API endpoints
const JOK_API = 'https://v2.jokeapi.dev/joke';
const CATEGORIES = {
    'any': 'Any',
    'general': 'General',
    'knock-knock': 'Knock-Knock',
    'programming': 'Programming'
};

// DOM Elements
const getJokeBtn = document.getElementById('getJokeBtn');
const shareBtn = document.getElementById('shareBtn');
const copyBtn = document.getElementById('copyBtn');
const jokeText = document.getElementById('jokeText');
const jokeType = document.getElementById('jokeType');
const notification = document.getElementById('notification');
const loading = document.getElementById('loading');
const counter = document.getElementById('counter');
const categoryBtns = document.querySelectorAll('.category-btn');

// State
let currentJoke = '';
let selectedCategory = 'any';
let jokeCount = 0;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('%c🤖 Welcome to Random Joke Generator!', 'color: #667eea; font-size: 20px; font-weight: bold;');
    loadJokeCount();
    getJokeBtn.addEventListener('click', fetchJoke);
    shareBtn.addEventListener('click', shareJoke);
    copyBtn.addEventListener('click', copyJoke);
    
    // Category filter
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            selectedCategory = e.target.dataset.category;
        });
    });
});

// Fetch joke from API
async function fetchJoke() {
    try {
        getJokeBtn.disabled = true;
        loading.style.display = 'flex';
        
        // Build API URL
        let apiUrl = JOK_API;
        if (selectedCategory !== 'any') {
            apiUrl += `/${selectedCategory}`;
        } else {
            apiUrl += '/Any';
        }
        
        // Add range parameter to get safe jokes (no explicit content)
        apiUrl += '?type=single,twopart';
        
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
            showNotification('Error fetching joke. Please try again!', 'error');
            return;
        }
        
        // Display joke
        displayJoke(data);
        updateCounter();
        
    } catch (error) {
        console.error('Error fetching joke:', error);
        showNotification('Error fetching joke. Please check your internet connection!', 'error');
    } finally {
        getJokeBtn.disabled = false;
        loading.style.display = 'none';
    }
}

// Display joke on screen
function displayJoke(data) {
    let joke = '';
    
    if (data.type === 'single') {
        joke = data.joke;
    } else if (data.type === 'twopart') {
        joke = `${data.setup}\n\n${data.delivery}`;
    }
    
    currentJoke = joke;
    jokeText.textContent = joke;
    
    // Show joke category and type
    const categoryLabel = CATEGORIES[data.category] || data.category;
    jokeType.textContent = `Category: ${categoryLabel} | Type: ${data.type === 'single' ? 'One-liner' : 'Two-part'}`;
    
    // Animate the joke content
    jokeText.style.animation = 'none';
    setTimeout(() => {
        jokeText.style.animation = 'fadeIn 0.5s ease';
    }, 10);
}

// Share joke
function shareJoke() {
    if (!currentJoke) {
        showNotification('Generate a joke first!', 'error');
        return;
    }
    
    const text = `Check out this joke: ${currentJoke}`;
    
    // Try to use Web Share API
    if (navigator.share) {
        navigator.share({
            title: 'Random Joke',
            text: text
        }).catch(err => console.log('Error sharing:', err));
    } else {
        // Fallback: Copy to clipboard
        copyToClipboard(text);
        showNotification('Joke copied to clipboard! Share it manually.', 'success');
    }
}

// Copy joke to clipboard
function copyJoke() {
    if (!currentJoke) {
        showNotification('Generate a joke first!', 'error');
        return;
    }
    
    copyToClipboard(currentJoke);
    showNotification('Joke copied to clipboard!', 'success');
}

// Copy text to clipboard
function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(err => {
            console.error('Failed to copy:', err);
            fallbackCopy(text);
        });
    } else {
        fallbackCopy(text);
    }
}

// Fallback copy method for older browsers
function fallbackCopy(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
}

// Show notification
function showNotification(message, type = 'success') {
    notification.textContent = message;
    notification.className = `notification show ${type}`;
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Update joke counter
function updateCounter() {
    jokeCount++;
    counter.textContent = jokeCount;
    saveJokeCount();
}

// Save joke count to localStorage
function saveJokeCount() {
    localStorage.setItem('jokeCount', jokeCount);
}

// Load joke count from localStorage
function loadJokeCount() {
    const saved = localStorage.getItem('jokeCount');
    if (saved) {
        jokeCount = parseInt(saved);
        counter.textContent = jokeCount;
    }
}

// Add keyboard support
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        fetchJoke();
    }
});