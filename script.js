// ============================================
// LOGIN & OTP SYSTEM
// ============================================

let otpTimer = 60;
let otpGenerated = '';
let currentPhoneNumber = '';
let loginAttempts = {};

// Generate a random 6-digit OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Handle phone number submission
function handlePhoneSubmit(event) {
  event.preventDefault();
  const phoneInput = document.getElementById('phoneInput');
  const phoneNumber = phoneInput.value.trim();

  if (phoneNumber.length !== 10) {
    showNotification('Please enter a valid 10-digit phone number', 'error');
    return;
  }

  // Rate limiting - max 3 attempts per 5 minutes
  const now = Date.now();
  if (loginAttempts[phoneNumber]) {
    const lastAttempt = loginAttempts[phoneNumber];
    if (now - lastAttempt < 300000) { // 5 minutes
      showNotification('Too many attempts. Please try again later.', 'error');
      return;
    }
  }

  currentPhoneNumber = phoneNumber;
  otpGenerated = generateOTP();

  // Simulate sending OTP (in real app, this would call a backend API)
  console.log(`📱 OTP sent to +91-${phoneNumber}: ${otpGenerated}`);

  // Show success message
  showNotification(`OTP sent to +91-${phoneNumber}`, 'success');

  // Update phone display and switch to OTP section
  document.getElementById('phoneDisplay').textContent = `Verification code sent to +91-${phoneNumber.slice(0, 2)}***${phoneNumber.slice(-2)}`;
  switchLoginSection('otpSection');

  // Start timer
  startOTPTimer();
  loginAttempts[phoneNumber] = now;
}

// Handle OTP submission
function handleOTPSubmit(event) {
  event.preventDefault();
  const otpInputs = document.querySelectorAll('.otp-input');
  let enteredOTP = '';

  otpInputs.forEach(input => {
    enteredOTP += input.value;
  });

  if (enteredOTP.length !== 6) {
    showNotification('Please enter all 6 digits', 'error');
    return;
  }

  if (enteredOTP === otpGenerated) {
    showNotification('Login successful!', 'success');
    switchLoginSection('successSection');
    
    // Store user data in session
    sessionStorage.setItem('userPhone', currentPhoneNumber);
    sessionStorage.setItem('loggedIn', 'true');
    sessionStorage.setItem('loginTime', new Date().toISOString());

    // Proceed after 1.5 seconds
    setTimeout(() => {
      proceedToApp();
    }, 1500);
  } else {
    showNotification('Invalid OTP. Please try again.', 'error');
    // Clear inputs on wrong OTP
    otpInputs.forEach(input => input.value = '');
    otpInputs[0].focus();
  }
}

// Switch between login sections
function switchLoginSection(sectionId) {
  const sections = document.querySelectorAll('.login-section');
  sections.forEach(section => section.classList.remove('active'));
  document.getElementById(sectionId).classList.add('active');
}

// Start OTP timer
function startOTPTimer() {
  otpTimer = 60;
  const resendBtn = document.getElementById('resendBtn');
  const timerDisplay = document.getElementById('timerDisplay');
  resendBtn.disabled = true;

  const timerInterval = setInterval(() => {
    otpTimer--;
    timerDisplay.textContent = otpTimer;

    if (otpTimer <= 0) {
      clearInterval(timerInterval);
      resendBtn.disabled = false;
    }
  }, 1000);
}

// Resend OTP
function resendOTP() {
  if (currentPhoneNumber) {
    otpGenerated = generateOTP();
    console.log(`📱 OTP resent to +91-${currentPhoneNumber}: ${otpGenerated}`);
    showNotification(`OTP resent to +91-${currentPhoneNumber}`, 'success');
    
    // Clear inputs
    document.querySelectorAll('.otp-input').forEach(input => input.value = '');
    document.querySelector('.otp-input').focus();
    
    // Restart timer
    startOTPTimer();
  }
}

// Go back to phone entry
function backToPhone() {
  document.getElementById('phoneInput').value = '';
  document.querySelectorAll('.otp-input').forEach(input => input.value = '');
  switchLoginSection('phoneSection');
  clearInterval(otpTimer);
}

// Proceed to main app
function proceedToApp() {
  document.getElementById('loginScreen').classList.remove('active');
  document.getElementById('appContainer').classList.add('visible');
  
  // Initialize the app
  initializeApp();
  
  // Show welcome message
  showNotification(`Welcome back! Your data is ready.`, 'success');
}

// Logout function
function logout() {
  if (confirm('Are you sure you want to logout?')) {
    sessionStorage.removeItem('userPhone');
    sessionStorage.removeItem('loggedIn');
    sessionStorage.removeItem('loginTime');
    
    // Hide app and show login
    document.getElementById('appContainer').classList.remove('visible');
    document.getElementById('loginScreen').classList.add('active');
    
    // Reset login form
    switchLoginSection('phoneSection');
    document.getElementById('phoneInput').value = '';
    document.querySelectorAll('.otp-input').forEach(input => input.value = '');
    
    showNotification('You have been logged out', 'info');
  }
}

// OTP input auto-move to next field
document.addEventListener('keyup', function(e) {
  const otpInputs = document.querySelectorAll('.otp-input');
  const target = e.target;

  if (target.classList.contains('otp-input')) {
    if (target.value && target.nextElementSibling && target.nextElementSibling.classList.contains('otp-input')) {
      target.nextElementSibling.focus();
    }

    if (target.value.length > 1) {
      target.value = target.value.slice(-1);
    }

    // Mark as filled
    if (target.value) {
      target.classList.add('filled');
    } else {
      target.classList.remove('filled');
    }
  }
});

// Handle backspace
document.addEventListener('keydown', function(e) {
  const otpInputs = document.querySelectorAll('.otp-input');
  const target = e.target;

  if (target.classList.contains('otp-input') && e.key === 'Backspace' && !target.value && target.previousElementSibling && target.previousElementSibling.classList.contains('otp-input')) {
    target.previousElementSibling.focus();
  }
});

// ============================================
// MAIN APPLICATION
// ============================================

// Initialize data storage
let medications = JSON.parse(localStorage.getItem('medications')) || [
  {
    id: 1,
    name: 'Lisinopril',
    dosage: '10mg',
    frequency: 'Once daily',
    purpose: 'Blood Pressure Control',
    started: 'January 15, 2024'
  },
  {
    id: 2,
    name: 'Metformin',
    dosage: '500mg',
    frequency: 'Twice daily',
    purpose: 'Type 2 Diabetes Management',
    started: 'February 20, 2024'
  },
  {
    id: 3,
    name: 'Atorvastatin',
    dosage: '20mg',
    frequency: 'Once daily',
    purpose: 'Cholesterol Management',
    started: 'March 10, 2024'
  }
];

let reminders = JSON.parse(localStorage.getItem('reminders')) || [
  {
    id: 1,
    medication: 'Lisinopril',
    time: '08:00',
    frequency: 'Daily',
    enabled: true
  },
  {
    id: 2,
    medication: 'Metformin',
    time: '14:00',
    frequency: 'Daily',
    enabled: true
  },
  {
    id: 3,
    medication: 'Atorvastatin',
    time: '20:00',
    frequency: 'Daily',
    enabled: true
  }
];

let scheduleData = JSON.parse(localStorage.getItem('scheduleData')) || {};

// Save data to localStorage
function saveMedications() {
  localStorage.setItem('medications', JSON.stringify(medications));
}

function saveReminders() {
  localStorage.setItem('reminders', JSON.stringify(reminders));
}

function saveScheduleData() {
  localStorage.setItem('scheduleData', JSON.stringify(scheduleData));
}

// Initialize app on page load
function initializeApp() {
  updateTimeAndDate();
  renderMedicationsList();
  renderSchedule();
  renderRemindersList();
  renderDashboard();
  updateReminderDropdown();
  
  setInterval(updateTimeAndDate, 1000);
  setInterval(renderSchedule, 60000);
}

// Update time and date display
function updateTimeAndDate() {
  const now = new Date();
  const timeString = now.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit',
    hour12: false 
  });
  const dateString = now.toLocaleDateString('en-US', { 
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  document.getElementById('currentTime').textContent = timeString;
  document.getElementById('currentDate').textContent = dateString;
  
  checkReminders(now);
}

// Check if it's time for reminders
function checkReminders(now) {
  const currentHour = String(now.getHours()).padStart(2, '0');
  const currentMinute = String(now.getMinutes()).padStart(2, '0');
  const currentTime = `${currentHour}:${currentMinute}`;
  const dayOfWeek = now.getDay();
  
  reminders.forEach(reminder => {
    if (reminder.enabled && reminder.time === currentTime) {
      const shouldRemind = checkFrequency(reminder.frequency, dayOfWeek);
      if (shouldRemind) {
        showReminder(reminder);
      }
    }
  });
}

function checkFrequency(frequency, dayOfWeek) {
  if (frequency === 'Daily') return true;
  if (frequency === 'Weekdays only') return dayOfWeek >= 1 && dayOfWeek <= 5;
  if (frequency === 'Weekends only') return dayOfWeek === 0 || dayOfWeek === 6;
  return false;
}

function showReminder(reminder) {
  const now = new Date();
  const reminderKey = `${reminder.id}_${now.toDateString()}`;
  
  if (!sessionStorage.getItem(`shown_${reminderKey}`)) {
    const alert = document.createElement('div');
    alert.className = 'reminder-alert';
    alert.innerHTML = `
      <button class="close-btn" onclick="this.parentElement.remove()">&times;</button>
      <h4><i class="fas fa-bell"></i> Medication Reminder</h4>
      <p><strong>${reminder.medication}</strong></p>
      <p>Time to take your medication!</p>
    `;
    document.body.appendChild(alert);
    
    const sound = document.getElementById('tickTockSound');
    if (sound) sound.play().catch(err => console.log('Audio play prevented'));
    
    sessionStorage.setItem(`shown_${reminderKey}`, 'true');
    
    setTimeout(() => alert.remove(), 10000);
  }
}

// Render medications list
function renderMedicationsList() {
  const container = document.getElementById('medicationsContainer');
  if (!container) return;
  
  if (medications.length === 0) {
    container.innerHTML = '<p style="color: #999; text-align: center;">No medications added yet.</p>';
    return;
  }
  
  container.innerHTML = medications.map(med => `
    <div class="medication-card">
      <h4>${med.name}</h4>
      <p><strong>Dosage:</strong> ${med.dosage}</p>
      <p><strong>Frequency:</strong> ${med.frequency}</p>
      <p><strong>Purpose:</strong> ${med.purpose}</p>
      <p><strong>Started:</strong> ${med.started}</p>
      <button class="btn btn-danger" onclick="deleteMedication(${med.id})">
        <i class="fas fa-trash"></i> Delete
      </button>
    </div>
  `).join('');
}

// Add medication
function addMedication(event) {
  event.preventDefault();
  const form = event.target;
  const inputs = form.querySelectorAll('input, select, textarea');
  
  const newMed = {
    id: Date.now(),
    name: inputs[0].value,
    dosage: inputs[1].value,
    frequency: inputs[2].value,
    purpose: inputs[3].value,
    started: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  };
  
  medications.push(newMed);
  saveMedications();
  renderMedicationsList();
  updateReminderDropdown();
  closeModal('addMedicationModal');
  form.reset();
  showNotification('Medication added successfully!', 'success');
}

// Delete medication
function deleteMedication(id) {
  if (confirm('Are you sure you want to delete this medication?')) {
    medications = medications.filter(med => med.id !== id);
    saveMedications();
    renderMedicationsList();
    showNotification('Medication deleted', 'success');
  }
}

// Render schedule
function renderSchedule() {
  const scheduleContent = document.getElementById('scheduleContent');
  const dashboardSchedule = document.getElementById('dashboardSchedule');
  
  const scheduleItems = [
    { time: '08:00', medication: 'Lisinopril 10mg', status: 'completed' },
    { time: '12:00', medication: 'Metformin 500mg', status: 'completed' },
    { time: '20:00', medication: 'Atorvastatin 20mg', status: 'pending' }
  ];
  
  const now = new Date();
  const today = now.toDateString();
  if (!scheduleData[today]) {
    scheduleData[today] = {};
  }
  
  const html = scheduleItems.map(item => `
    <div class="schedule-item">
      <div class="schedule-item-time">${item.time}</div>
      <div class="schedule-item-med">${item.medication}</div>
      <button class="schedule-item-status ${scheduleData[today][item.time] || 'status-' + item.status}" 
              onclick="toggleScheduleStatus('${item.time}', event)">
        ${scheduleData[today][item.time]?.replace('status-', '').toUpperCase() || item.status.toUpperCase()}
      </button>
    </div>
  `).join('');
  
  if (scheduleContent) scheduleContent.innerHTML = html;
  if (dashboardSchedule) dashboardSchedule.innerHTML = html;
}

// Toggle schedule status
function toggleScheduleStatus(time, event) {
  const now = new Date();
  const today = now.toDateString();
  
  if (!scheduleData[today]) {
    scheduleData[today] = {};
  }
  
  const statuses = ['status-pending', 'status-completed', 'status-missed'];
  const currentClass = event.target.className.split(' ').find(c => c.startsWith('status-')) || 'status-pending';
  const currentIndex = statuses.indexOf(currentClass);
  const nextStatus = statuses[(currentIndex + 1) % statuses.length];
  
  event.target.className = `schedule-item-status ${nextStatus}`;
  scheduleData[today][time] = nextStatus;
  saveScheduleData();
}

// Render reminders list
function renderRemindersList() {
  const remindersList = document.getElementById('remindersList');
  if (!remindersList) return;
  
  if (reminders.length === 0) {
    remindersList.innerHTML = '<li style="color: #999; text-align: center;">No reminders set.</li>';
    return;
  }
  
  remindersList.innerHTML = reminders.map(reminder => `
    <li class="reminder-item">
      <i class="fas fa-${reminder.enabled ? 'check-circle' : 'circle'}"></i>
      <p><strong>${reminder.medication}</strong> at ${reminder.time} (${reminder.frequency})</p>
      <button class="btn btn-danger" style="padding: 5px 10px; font-size: 12px;" onclick="deleteReminder(${reminder.id})">
        <i class="fas fa-trash"></i>
      </button>
    </li>
  `).join('');
}

// Add reminder
function addReminder(event) {
  event.preventDefault();
  const form = event.target;
  const medication = form.querySelector('#reminderMedicationSelect').value;
  const time = form.querySelector('#reminderTime').value;
  const frequency = form.querySelector('#reminderFrequency').value;
  
  if (!medication || !time || !frequency) {
    showNotification('Please fill all fields', 'error');
    return;
  }
  
  const newReminder = {
    id: Date.now(),
    medication,
    time,
    frequency,
    enabled: true
  };
  
  reminders.push(newReminder);
  saveReminders();
  renderRemindersList();
  closeModal('addReminderModal');
  form.reset();
  showNotification('Reminder added successfully!', 'success');
}

// Delete reminder
function deleteReminder(id) {
  reminders = reminders.filter(r => r.id !== id);
  saveReminders();
  renderRemindersList();
  showNotification('Reminder deleted', 'success');
}

// Update reminder dropdown
function updateReminderDropdown() {
  const select = document.getElementById('reminderMedicationSelect');
  if (!select) return;
  
  const options = '<option value="">Choose a medication</option>' + medications.map(med => 
    `<option value="${med.name}">${med.name} (${med.dosage})</option>`
  ).join('');
  
  select.innerHTML = options;
}

// Save reminder settings
function saveReminderSettings() {
  showNotification('Reminder settings saved!', 'success');
}

// Render dashboard
function renderDashboard() {
  const now = new Date();
  const today = now.toDateString();
  const todaySchedule = scheduleData[today] || {};
  
  const statuses = Object.values(todaySchedule);
  const completed = statuses.filter(s => s === 'status-completed').length;
  const pending = statuses.filter(s => s === 'status-pending').length;
  const missed = statuses.filter(s => s === 'status-missed').length;
  
  if (document.getElementById('medicationsToday')) {
    document.getElementById('medicationsToday').textContent = (completed + pending + missed) || '3';
  }
  if (document.getElementById('completedToday')) {
    document.getElementById('completedToday').textContent = completed || '0';
  }
  if (document.getElementById('pendingToday')) {
    document.getElementById('pendingToday').textContent = pending || '1';
  }
}

// Navigation
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('nav-link')) {
    e.preventDefault();
    const pageId = e.target.getAttribute('data-page');
    
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    
    document.getElementById(pageId).classList.add('active');
    e.target.classList.add('active');
  }
});

// Modal functions
function openModal(modalId) {
  document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

window.onclick = function(event) {
  if (event.target.classList.contains('modal')) {
    event.target.classList.remove('active');
  }
};

// Utility functions
function exportData(format) {
  showNotification(`Exporting as ${format.toUpperCase()}...`, 'info');
  // Implementation for export
}

function shareWithDoctor() {
  showNotification('Share link copied to clipboard!', 'success');
  // Implementation for sharing
}

// Notification system
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `alert alert-${type}`;
  notification.innerHTML = `
    <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
    <div>${message}</div>
  `;
  document.body.appendChild(notification);
  
  setTimeout(() => notification.remove(), 3000);
}

// Check if user is logged in
function checkLogin() {
  const isLoggedIn = sessionStorage.getItem('loggedIn') === 'true';
  
  if (isLoggedIn) {
    document.getElementById('loginScreen').classList.remove('active');
    document.getElementById('appContainer').classList.add('visible');
    initializeApp();
  } else {
    document.getElementById('loginScreen').classList.add('active');
    document.getElementById('appContainer').classList.remove('visible');
  }
}

// Run on page load
document.addEventListener('DOMContentLoaded', function() {
  checkLogin();
});
