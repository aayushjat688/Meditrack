  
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
      
      // Check for reminders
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
          // Check if reminder should trigger today
          let shouldTrigger = false;
          
          if (reminder.frequency === 'Daily') {
            shouldTrigger = true;
          } else if (reminder.frequency === 'Weekdays only' && dayOfWeek >= 1 && dayOfWeek <= 5) {
            shouldTrigger = true;
          } else if (reminder.frequency === 'Weekends only' && (dayOfWeek === 0 || dayOfWeek === 6)) {
            shouldTrigger = true;
          }
          
          if (shouldTrigger) {
            playTickTockSound();
            showReminderAlert(reminder);
          }
        }
      });
    }
    
    // Play tick-tock sound
    function playTickTockSound() {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Tick sound
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
      
      // Tock sound
      oscillator.start(audioContext.currentTime + 0.15);
      oscillator.frequency.value = 600;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime + 0.15);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25);
      oscillator.stop(audioContext.currentTime + 0.25);
    }
    
    // Show reminder alert
    function showReminderAlert(reminder) {
      const alert = document.createElement('div');
      alert.className = 'reminder-alert';
      alert.innerHTML = `
        <button class="close-btn" onclick="this.parentElement.remove()">&times;</button>
        <h4><i class="fas fa-bell tick-tock-sound"></i> Medication Reminder!</h4>
        <p><strong>${reminder.medication}</strong></p>
        <p>It's time to take your medication!</p>
        <p style="font-size: 12px; margin-top: 10px; opacity: 0.9;">Time: ${reminder.time}</p>
      `;
      
      document.body.appendChild(alert);
      
      // Auto-remove after 10 seconds
      setTimeout(() => {
        if (alert.parentElement) {
          alert.remove();
        }
      }, 10000);
    }
    
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const pageName = link.getAttribute('data-page');
        showPage(pageName);
      });
    });
    
    function showPage(pageName) {
      document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
      });
      
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
      });
      
      document.getElementById(pageName).classList.add('active');
      document.querySelector(`[data-page="${pageName}"]`).classList.add('active');
      
      if (pageName === 'medications') {
        displayMedications();
      } else if (pageName === 'reminders') {
        displayReminders();
      } else if (pageName === 'schedule') {
        displaySchedule();
      }
    }
    
    // Modal Functions
    function openModal(modalId) {
      document.getElementById(modalId).classList.add('active');
      
      if (modalId === 'addReminderModal') {
        const medSelect = document.getElementById('reminderMedicationSelect');
        medSelect.innerHTML = '<option value="">Choose a medication</option>';
        medications.forEach(med => {
          const option = document.createElement('option');
          option.value = med.name;
          option.textContent = med.name;
          medSelect.appendChild(option);
        });
      }
    }
    
    function closeModal(modalId) {
      document.getElementById(modalId).classList.remove('active');
    }
    
    window.onclick = function(event) {
      if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
      }
    }
    
    // Display Medications
    function displayMedications() {
      let medicationHTML = '';
      medications.forEach((med) => {
        medicationHTML += `
          <div class="medication-card">
            <h4>${med.name}</h4>
            <p><strong>Dosage:</strong> ${med.dosage}</p>
            <p><strong>Frequency:</strong> ${med.frequency}</p>
            <p><strong>Purpose:</strong> ${med.purpose}</p>
            <p><strong>Started:</strong> ${med.started}</p>
            <div style="margin-top: 12px;">
              <span class="badge badge-success">Active</span>
              <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 12px; margin-left: 8px;" onclick="editMedication(${med.id})">Edit</button>
              <button class="btn btn-danger" style="padding: 6px 12px; font-size: 12px; margin-left: 4px;" onclick="deleteMedication(${med.id})">Delete</button>
            </div>
          </div>
        `;
      });
      
      const container = document.getElementById('medicationsContainer');
      container.innerHTML = medicationHTML;
    }
    
    // Display Reminders
    function displayReminders() {
      let reminderHTML = '';
      
      reminders.forEach((reminder) => {
        const status = reminder.enabled ? 'ON' : 'OFF';
        const statusClass = reminder.enabled ? 'badge-success' : 'badge-danger';
        
        reminderHTML += `
          <li class="reminder-item">
            <i class="fas fa-clock"></i>
            <div>
              <p><strong>${reminder.medication}</strong></p>
              <small style="color: #999;">Every ${reminder.frequency.toLowerCase()} at ${reminder.time}</small>
            </div>
            <div style="margin-left: auto; display: flex; gap: 10px; align-items: center;">
              <span class="badge ${statusClass}" style="cursor: pointer;" onclick="toggleReminder(${reminder.id})">${status}</span>
              <button class="btn btn-danger" style="padding: 4px 8px; font-size: 11px;" onclick="deleteReminder(${reminder.id})">Delete</button>
            </div>
          </li>
        `;
      });
      
      const reminderList = document.getElementById('remindersList');
      if (reminderList) {
        reminderList.innerHTML = reminderHTML;
      }
    }
    
    // Display Schedule with dynamic dates
    function displaySchedule() {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      let scheduleHTML = '';
      
      // Today's schedule
      const todayKey = today.toDateString();
      const todaySchedule = generateDaySchedule(today, reminders, medications);
      
      scheduleHTML += `
        <h3 style="color: #333; margin: 15px 0 15px 0;">
          TODAY - ${today.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </h3>
      `;
      
      todaySchedule.forEach(item => {
        const status = scheduleData[`${todayKey}-${item.medication}`] || 'pending';
        const statusClass = status === 'completed' ? 'status-completed' : status === 'missed' ? 'status-missed' : 'status-pending';
        const statusText = status === 'completed' ? '✓ Completed' : status === 'missed' ? '✗ Missed' : '⏳ Pending';
        
        scheduleHTML += `
          <div class="schedule-item">
            <div class="schedule-item-time">${item.time}</div>
            <div class="schedule-item-med">
              <div><strong>${item.medication} ${item.dosage}</strong></div>
              <small style="color: #999;">${item.purpose}</small>
            </div>
            <div class="schedule-item-status ${statusClass}" onclick="updateScheduleStatus('${todayKey}', '${item.medication}', this)">
              ${statusText}
            </div>
          </div>
        `;
      });
      
      // Tomorrow's schedule
      const tomorrowKey = tomorrow.toDateString();
      const tomorrowSchedule = generateDaySchedule(tomorrow, reminders, medications);
      
      scheduleHTML += `
        <h3 style="color: #333; margin: 25px 0 15px 0;">
          TOMORROW - ${tomorrow.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </h3>
      `;
      
      tomorrowSchedule.forEach(item => {
        const status = scheduleData[`${tomorrowKey}-${item.medication}`] || 'pending';
        const statusClass = status === 'completed' ? 'status-completed' : status === 'missed' ? 'status-missed' : 'status-pending';
        const statusText = status === 'completed' ? '✓ Completed' : status === 'missed' ? '✗ Missed' : '⏳ Pending';
        
        scheduleHTML += `
          <div class="schedule-item">
            <div class="schedule-item-time">${item.time}</div>
            <div class="schedule-item-med">
              <div><strong>${item.medication} ${item.dosage}</strong></div>
              <small style="color: #999;">${item.purpose}</small>
            </div>
            <div class="schedule-item-status ${statusClass}" onclick="updateScheduleStatus('${tomorrowKey}', '${item.medication}', this)">
              ${statusText}
            </div>
          </div>
        `;
      });
      
      const container = document.getElementById('scheduleContent');
      container.innerHTML = scheduleHTML;
      
      // Update dashboard schedule
      updateDashboardSchedule();
    }
    
    // Generate day schedule from reminders
    function generateDaySchedule(date, remindersList, medicationsList) {
      const dayOfWeek = date.getDay();
      const schedule = [];
      
      remindersList.forEach(reminder => {
        let shouldInclude = false;
        
        if (reminder.frequency === 'Daily') {
          shouldInclude = true;
        } else if (reminder.frequency === 'Weekdays only' && dayOfWeek >= 1 && dayOfWeek <= 5) {
          shouldInclude = true;
        } else if (reminder.frequency === 'Weekends only' && (dayOfWeek === 0 || dayOfWeek === 6)) {
          shouldInclude = true;
        }
        
        if (shouldInclude) {
          const med = medicationsList.find(m => m.name === reminder.medication);
          if (med) {
            schedule.push({
              time: reminder.time,
              medication: reminder.medication,
              dosage: med.dosage,
              purpose: med.purpose
            });
          }
        }
      });
      
      return schedule.sort((a, b) => a.time.localeCompare(b.time));
    }
    
    // Update schedule status
    function updateScheduleStatus(dateKey, medication, element) {
      const key = `${dateKey}-${medication}`;
      const currentStatus = scheduleData[key] || 'pending';
      
      let newStatus;
      if (currentStatus === 'pending') {
        newStatus = 'completed';
      } else if (currentStatus === 'completed') {
        newStatus = 'pending';
      } else {
        newStatus = 'pending';
      }
      
      scheduleData[key] = newStatus;
      saveScheduleData();
      
      // Update UI
      element.classList.remove('status-pending', 'status-completed', 'status-missed');
      
      if (newStatus === 'completed') {
        element.classList.add('status-completed');
        element.textContent = '✓ Completed';
        playTickTockSound();
        showSuccessNotification('Great! Medication marked as taken.');
      } else {
        element.classList.add('status-pending');
        element.textContent = '⏳ Pending';
      }
    }
    
    // Update dashboard schedule
    function updateDashboardSchedule() {
      const today = new Date();
      const todayKey = today.toDateString();
      const todaySchedule = generateDaySchedule(today, reminders, medications);
      
      let dashboardHTML = '';
      let completed = 0;
      let pending = 0;
      
      todaySchedule.forEach(item => {
        const status = scheduleData[`${todayKey}-${item.medication}`] || 'pending';
        const statusClass = status === 'completed' ? 'status-completed' : 'status-pending';
        const statusText = status === 'completed' ? '✓ Completed' : '⏳ Pending';
        
        if (status === 'completed') completed++;
        if (status === 'pending') pending++;
        
        dashboardHTML += `
          <div class="schedule-item">
            <div class="schedule-item-time">${item.time}</div>
            <div class="schedule-item-med">
              <strong>${item.medication}</strong> - ${item.dosage}
            </div>
            <div class="schedule-item-status ${statusClass}">${statusText}</div>
          </div>
        `;
      });
      
      document.getElementById('dashboardSchedule').innerHTML = dashboardHTML;
      document.getElementById('medicationsToday').textContent = todaySchedule.length;
      document.getElementById('completedToday').textContent = completed;
      document.getElementById('pendingToday').textContent = pending;
      
      const todayTitle = today.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
      document.getElementById('todayScheduleTitle').textContent = `Today's Medication Schedule - ${todayTitle}`;
    }
    
    // Add Medication
    function addMedication(event) {
      event.preventDefault();
      
      const form = event.target;
      const inputs = form.querySelectorAll('input, select, textarea');
      
      const newMedication = {
        id: Date.now(),
        name: inputs[0].value,
        dosage: inputs[1].value,
        frequency: inputs[2].value,
        purpose: inputs[3].value,
        started: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
      };
      
      if (newMedication.name && newMedication.dosage && newMedication.frequency && newMedication.purpose) {
        medications.push(newMedication);
        saveMedications();
        
        const successMsg = document.createElement('div');
        successMsg.className = 'alert alert-success';
        successMsg.style.position = 'fixed';
        successMsg.style.top = '20px';
        successMsg.style.right = '20px';
        successMsg.style.zIndex = '2000';
        successMsg.innerHTML = '<i class="fas fa-check-circle"></i><div>Medication added successfully!</div>';
        document.body.appendChild(successMsg);
        
        setTimeout(() => successMsg.remove(), 3000);
        
        form.reset();
        closeModal('addMedicationModal');
        displayMedications();
      } else {
        alert('Please fill in all fields!');
      }
    }
    
    // Edit Medication
    function editMedication(id) {
      const med = medications.find(m => m.id === id);
      if (med) {
        const newName = prompt('Medication Name:', med.name);
        if (newName) {
          med.name = newName;
          const newDosage = prompt('Dosage:', med.dosage);
          if (newDosage) {
            med.dosage = newDosage;
            saveMedications();
            displayMedications();
            
            const successMsg = document.createElement('div');
            successMsg.className = 'alert alert-success';
            successMsg.style.position = 'fixed';
            successMsg.style.top = '20px';
            successMsg.style.right = '20px';
            successMsg.style.zIndex = '2000';
            successMsg.innerHTML = '<i class="fas fa-check-circle"></i><div>Medication updated successfully!</div>';
            document.body.appendChild(successMsg);
            
            setTimeout(() => successMsg.remove(), 3000);
          }
        }
      }
    }
    
    // Delete Medication
    function deleteMedication(id) {
      if (confirm('Are you sure you want to delete this medication?')) {
        medications = medications.filter(m => m.id !== id);
        saveMedications();
        displayMedications();
        
        const successMsg = document.createElement('div');
        successMsg.className = 'alert alert-danger';
        successMsg.style.position = 'fixed';
        successMsg.style.top = '20px';
        successMsg.style.right = '20px';
        successMsg.style.zIndex = '2000';
        successMsg.innerHTML = '<i class="fas fa-trash"></i><div>Medication deleted successfully!</div>';
        document.body.appendChild(successMsg);
        
        setTimeout(() => successMsg.remove(), 3000);
      }
    }
    
    // Add Reminder
    function addReminder(event) {
      event.preventDefault();
      
      const medication = document.getElementById('reminderMedicationSelect').value;
      const time = document.getElementById('reminderTime').value;
      const frequency = document.getElementById('reminderFrequency').value;
      
      if (medication && time && frequency) {
        const newReminder = {
          id: Date.now(),
          medication: medication,
          time: time,
          frequency: frequency,
          enabled: true
        };
        
        reminders.push(newReminder);
        saveReminders();
        
        const successMsg = document.createElement('div');
        successMsg.className = 'alert alert-success';
        successMsg.style.position = 'fixed';
        successMsg.style.top = '20px';
        successMsg.style.right = '20px';
        successMsg.style.zIndex = '2000';
        successMsg.innerHTML = '<i class="fas fa-check-circle"></i><div>Reminder added successfully!</div>';
        document.body.appendChild(successMsg);
        
        setTimeout(() => successMsg.remove(), 3000);
        
        event.target.reset();
        closeModal('addReminderModal');
        displayReminders();
        displaySchedule();
      } else {
        alert('Please fill in all fields!');
      }
    }
    
    // Delete Reminder
    function deleteReminder(id) {
      if (confirm('Are you sure you want to delete this reminder?')) {
        reminders = reminders.filter(r => r.id !== id);
        saveReminders();
        displayReminders();
        displaySchedule();
        
        const successMsg = document.createElement('div');
        successMsg.className = 'alert alert-danger';
        successMsg.style.position = 'fixed';
        successMsg.style.top = '20px';
        successMsg.style.right = '20px';
        successMsg.style.zIndex = '2000';
        successMsg.innerHTML = '<i class="fas fa-trash"></i><div>Reminder deleted successfully!</div>';
        document.body.appendChild(successMsg);
        
        setTimeout(() => successMsg.remove(), 3000);
      }
    }
    
    // Toggle Reminder
    function toggleReminder(id) {
      const reminder = reminders.find(r => r.id === id);
      if (reminder) {
        reminder.enabled = !reminder.enabled;
        saveReminders();
        displayReminders();
      }
    }
    
    // Save Reminder Settings
    function saveReminderSettings() {
      const successMsg = document.createElement('div');
      successMsg.className = 'alert alert-success';
      successMsg.style.position = 'fixed';
      successMsg.style.top = '20px';
      successMsg.style.right = '20px';
      successMsg.style.zIndex = '2000';
      successMsg.innerHTML = '<i class="fas fa-check-circle"></i><div>Reminder settings saved successfully!</div>';
      document.body.appendChild(successMsg);
      
      setTimeout(() => successMsg.remove(), 3000);
    }
    
    // Show success notification
    function showSuccessNotification(message) {
      const successMsg = document.createElement('div');
      successMsg.className = 'alert alert-success';
      successMsg.style.position = 'fixed';
      successMsg.style.top = '20px';
      successMsg.style.right = '20px';
      successMsg.style.zIndex = '2000';
      successMsg.innerHTML = `<i class="fas fa-check-circle"></i><div>${message}</div>`;
      document.body.appendChild(successMsg);
      
      setTimeout(() => successMsg.remove(), 3000);
    }
    
    // Export Data
    function exportData(format) {
      if (format === 'csv') {
        let csv = 'Medication Name,Dosage,Frequency,Purpose,Started\n';
        medications.forEach(med => {
          csv += `"${med.name}","${med.dosage}","${med.frequency}","${med.purpose}","${med.started}"\n`;
        });
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'medications.csv';
        a.click();
        window.URL.revokeObjectURL(url);
        
        showSuccessNotification('CSV file downloaded successfully!');
      } else {
        alert('PDF export would require a library like jsPDF');
      }
    }
    
    // Share with Doctor
    function shareWithDoctor() {
      const medicationsList = medications.map(m => `${m.name} ${m.dosage} - ${m.frequency}`).join('\n');
      const message = `My Current Medications:\n\n${medicationsList}`;
      
      if (navigator.share) {
        navigator.share({
          title: 'My Medications',
          text: message
        });
      } else {
        alert('Share functionality:\n\n' + message);
      }
    }
    
    // Initialize
    window.addEventListener('load', function() {
      updateTimeAndDate();
      setInterval(updateTimeAndDate, 1000);
      
      displayMedications();
      displayReminders();
      displaySchedule();
      updateDashboardSchedule();
    });
