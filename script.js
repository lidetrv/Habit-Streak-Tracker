// Habit Streak Tracker - Main JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Initialize app
    initApp();
});

// App state
let habits = [];
const STORAGE_KEY = 'habitStreakTrackerData';

// Initialize the application
function initApp() {
    // Set today's date
    updateCurrentDate();
    
    // Load habits from localStorage
    loadHabits();
    
    // Generate calendar
    generateCalendar();
    
    // Set up event listeners
    document.getElementById('add-habit-btn').addEventListener('click', addNewHabit);
    document.getElementById('habit-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addNewHabit();
    });
    
    // Update stats
    updateStats();
}

// Update current date display
function updateCurrentDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', options);
}

// Load habits from localStorage
function loadHabits() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
        habits = JSON.parse(savedData);
        renderHabits();
    } else {
        // Add some example habits if none exist
        habits = [
            { id: 1, name: 'Morning Exercise', streak: 0, history: {}, createdAt: new Date().toISOString() },
            { id: 2, name: 'Read 30 min', streak: 0, history: {}, createdAt: new Date().toISOString() }
        ];
        saveHabits();
        renderHabits();
    }
}

// Save habits to localStorage
function saveHabits() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    updateStats();
}

// Render all habits
function renderHabits() {
    const container = document.getElementById('habits-container');
    container.innerHTML = '';
    
    habits.forEach(habit => {
        const habitElement = createHabitElement(habit);
        container.appendChild(habitElement);
    });
}

// Create HTML for a habit
function createHabitElement(habit) {
    const today = getTodayString();
    const isChecked = habit.history[today] === true;
    
    const habitDiv = document.createElement('div');
    habitDiv.className = 'habit-item';
    habitDiv.dataset.id = habit.id;
    
    habitDiv.innerHTML = `
        <div class="habit-info">
            <span class="habit-name">${habit.name}</span>
            <span class="habit-streak">🔥 ${habit.streak} days</span>
        </div>
        <div class="habit-actions">
            <button class="check-btn ${isChecked ? 'checked' : ''}" title="${isChecked ? 'Mark as undone' : 'Mark as done'}">
                <i class="fas ${isChecked ? 'fa-check-circle' : 'fa-check'}"></i>
            </button>
            <button class="delete-btn" title="Delete habit">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    // Add event listeners to buttons
    const checkBtn = habitDiv.querySelector('.check-btn');
    const deleteBtn = habitDiv.querySelector('.delete-btn');
    
    checkBtn.addEventListener('click', function() {
        toggleHabitDone(habit.id);
    });
    
    deleteBtn.addEventListener('click', function() {
        deleteHabit(habit.id);
    });
    
    return habitDiv;
}

// Add a new habit
function addNewHabit() {
    const input = document.getElementById('habit-input');
    const name = input.value.trim();
    
    if (name === '') {
        alert('Please enter a habit name');
        return;
    }
    
    // Check if habit already exists
    if (habits.some(habit => habit.name.toLowerCase() === name.toLowerCase())) {
        alert('This habit already exists!');
        return;
    }
    
    // Create new habit
    const newHabit = {
        id: Date.now(), // Simple unique ID
        name: name,
        streak: 0,
        history: {},
        createdAt: new Date().toISOString()
    };
    
    habits.push(newHabit);
    saveHabits();
    renderHabits();
    
    // Clear input
    input.value = '';
    input.focus();
}

// Toggle habit completion for today
function toggleHabitDone(habitId) {
    const today = getTodayString();
    const habit = habits.find(h => h.id === habitId);
    
    if (!habit) return;
    
    // Toggle completion
    if (habit.history[today] === true) {
        // Mark as undone
        delete habit.history[today];
    } else {
        // Mark as done
        habit.history[today] = true;
    }
    
    // Recalculate streak
    habit.streak = calculateStreak(habit.history);
    
    saveHabits();
    renderHabits();
    generateCalendar(); // Update calendar display
}

// Delete a habit
function deleteHabit(habitId) {
    if (!confirm('Are you sure you want to delete this habit?')) return;
    
    habits = habits.filter(habit => habit.id !== habitId);
    saveHabits();
    renderHabits();
}

// Calculate current streak from history
function calculateStreak(history) {
    const dates = Object.keys(history).filter(date => history[date] === true);
    dates.sort((a, b) => new Date(b) - new Date(a)); // Sort descending
    
    if (dates.length === 0) return 0;
    
    let streak = 0;
    let currentDate = new Date();
    const todayString = getTodayString();
    
    // Check if today is completed
    if (history[todayString] === true) {
        streak = 1;
        currentDate.setDate(currentDate.getDate() - 1);
    }
    
    // Count consecutive days backwards
    while (true) {
        const dateString = formatDate(currentDate);
        if (dates.includes(dateString) && history[dateString] === true) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            break;
        }
    }
    
    return streak;
}

// Generate calendar view
function generateCalendar() {
    const calendar = document.getElementById('calendar');
    calendar.innerHTML = '';
    
    const today = new Date();
    const todayString = getTodayString();
    
    // Create 30 days of calendar (including today and 29 previous days)
    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(today.getDate() - i);
        const dateString = formatDate(date);
        
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = date.getDate();
        
        // Add appropriate class based on date
        if (dateString === todayString) {
            dayElement.classList.add('today');
        }
        
        // Check if any habit was completed on this day
        let hasCompleted = false;
        let hasMissed = false;
        
        habits.forEach(habit => {
            if (habit.history[dateString] === true) {
                hasCompleted = true;
            }
        });
        
        // Simple logic: if it's a past day and no habit was completed, mark as missed
        if (date < today && !hasCompleted && habits.length > 0) {
            hasMissed = true;
        }
        
        if (hasCompleted) {
            dayElement.classList.add('completed');
        } else if (hasMissed) {
            dayElement.classList.add('missed');
        }
        
        // Add date as title for hover info
        dayElement.title = date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        
        calendar.appendChild(dayElement);
    }
}

// Update statistics
function updateStats() {
    // Count active streaks (habits with streak > 0)
    const activeStreaks = habits.filter(habit => habit.streak > 0).length;
    
    // Find longest streak among all habits
    const longestStreak = habits.length > 0 
        ? Math.max(...habits.map(habit => habit.streak)) 
        : 0;
    
    document.getElementById('active-streaks').textContent = activeStreaks;
    document.getElementById('longest-streak').textContent = longestStreak;
}

// Utility: Format date as YYYY-MM-DD
function formatDate(date) {
    return date.toISOString().split('T')[0];
}

// Utility: Get today's date string
function getTodayString() {
    return formatDate(new Date());
}