document.addEventListener('DOMContentLoaded', () => {
    let activities = [
        { name: 'Workout', category: 'Health', time: '7:00 - 8:00' },
        { name: 'Meditation', category: 'Health', time: '6:30 - 7:00' },
        { name: 'Diet', category: 'Health', time: 'All Day' },
        { name: 'Job - Game Designing', category: 'Wealth', time: '10:30 - 18:00' },
        { name: 'Games Building and Publishing', category: 'Wealth', time: '8:00 - 9:30' },
        { name: 'Teaching Game Design', category: 'Wealth', time: '10:00 - 11:00' },
        { name: 'Grooming Hair and Skin', category: 'Optics', time: '8:00 - 9:30' },
        { name: 'Clothes and Shoes', category: 'Optics', time: '8:00 - 9:30' },
        { name: 'Communication (Vocal, Written)', category: 'Optics', time: '9:30 - 10:00' },
        { name: 'Bike', category: 'Optics', time: '6:00 - 7:30' },
        { name: 'Boxing', category: 'Optics', time: 'Not Scheduled' }
    ];

    const activityList = document.getElementById('activity-list');
    const addActivityBtn = document.getElementById('add-activity-btn');
    const newActivityNameInput = document.getElementById('new-activity-name');
    const calendarContainer = document.getElementById('calendar-container');
    const calendar = jsCalendar.new(calendarContainer);

    let completionData = {}; // { 'YYYY-MM-DD': { activity_index: true } }
    let selectedDate = new Date().toISOString().slice(0, 10);

    function renderActivities(dateString = selectedDate) {
        selectedDate = dateString; // Update selectedDate
        activityList.innerHTML = '';
        activities.forEach((activity, index) => {
            const li = document.createElement('li');
            const isCompleted = completionData[dateString] && completionData[dateString][index];
            li.innerHTML = `
                <input type="checkbox" class="activity-checkbox" data-index="${index}" data-date="${dateString}" ${isCompleted ? 'checked' : ''}>
                ${activity.name} (${activity.time})
                <button class="remove-btn" data-index="${index}">Remove</button>
            `;
            activityList.appendChild(li);
        });
        updateProgress(dateString);
    }

    function addActivity() {
        const name = newActivityNameInput.value.trim();
        if (name) {
            activities.push({ name, category: 'Custom', time: 'Not Scheduled' });
            newActivityNameInput.value = '';
            renderActivities(); // Rerender with current date
        }
    }

    function removeActivity(index) {
        Object.keys(completionData).forEach(date => {
            if (completionData[date][index]) {
                delete completionData[date][index];
            }
        });
        activities.splice(index, 1);
        renderActivities(); // Rerender with current date
    }

    addActivityBtn.addEventListener('click', addActivity);

    activityList.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-btn')) {
            const index = e.target.getAttribute('data-index');
            removeActivity(index);
        }
    });

    const progressBar = document.getElementById('progress-bar');

    function updateProgress(dateString = selectedDate) {
        const dailyCompletions = completionData[dateString] || {};
        const completedCount = Object.values(dailyCompletions).filter(Boolean).length;
        const totalActivities = activities.length;
        const progress = totalActivities > 0 ? (completedCount / totalActivities) * 100 : 0;

        progressBar.style.width = `${progress}%`;
        progressBar.textContent = `${Math.round(progress)}%`;
    }

    const achievementList = document.getElementById('achievement-list');
    const achievements = [
        { name: 'First Steps', description: 'Complete your first activity.', unlocked: false },
        { name: 'Productive Day', description: 'Complete all activities in a single day.', unlocked: false },
        { name: 'Consistent Performer', description: 'Complete at least one activity for 3 consecutive days.', unlocked: false },
    ];
    let earnedAchievements = new Set();

    function checkAchievements(dateString) {
        // First Steps
        if (!earnedAchievements.has(0) && Object.values(completionData).some(day => Object.values(day).some(Boolean))) {
            earnedAchievements.add(0);
            achievements[0].unlocked = true;
        }

        // Productive Day
        if (!earnedAchievements.has(1)) {
            const dailyCompletions = completionData[dateString] || {};
            if (activities.length > 0 && Object.values(dailyCompletions).filter(Boolean).length === activities.length) {
                earnedAchievements.add(1);
                achievements[1].unlocked = true;
            }
        }

        // Consistent Performer
        if (!earnedAchievements.has(2)) {
            let consecutiveDays = 0;
            const sortedDates = Object.keys(completionData).sort();
            if (sortedDates.length >= 3) {
                for (let i = 0; i < sortedDates.length - 2; i++) {
                    const d1 = new Date(sortedDates[i]);
                    const d2 = new Date(sortedDates[i+1]);
                    const d3 = new Date(sortedDates[i+2]);
                    if ((d2 - d1) / (1000 * 60 * 60 * 24) === 1 && (d3 - d2) / (1000 * 60 * 60 * 24) === 1) {
                        if (Object.values(completionData[sortedDates[i]]).some(Boolean) &&
                            Object.values(completionData[sortedDates[i+1]]).some(Boolean) &&
                            Object.values(completionData[sortedDates[i+2]]).some(Boolean)) {
                            consecutiveDays = 3;
                            break;
                        }
                    }
                }
            }
            if (consecutiveDays >= 3) {
                earnedAchievements.add(2);
                achievements[2].unlocked = true;
            }
        }
        renderAchievements();
    }

    function renderAchievements() {
        achievementList.innerHTML = '';
        achievements.forEach(ach => {
            if (ach.unlocked) {
                const li = document.createElement('li');
                li.textContent = `${ach.name}: ${ach.description}`;
                achievementList.appendChild(li);
            }
        });
    }

    activityList.addEventListener('change', (e) => {
        if (e.target.matches('.activity-checkbox')) {
            const index = e.target.getAttribute('data-index');
            const dateString = e.target.getAttribute('data-date');
            if (!completionData[dateString]) {
                completionData[dateString] = {};
            }
            completionData[dateString][index] = e.target.checked;
            updateProgress(dateString);
            checkAchievements(dateString);
        }
    });

    calendar.onDateClick((event, date) => {
        const dateString = date.toISOString().slice(0, 10);
        renderActivities(dateString);
    });

    renderActivities(); // Initial render
    renderAchievements();
});