// --- public/js/admin.js FILE ---
document.addEventListener('DOMContentLoaded', () => {
  const navTitle = document.querySelector('.nav-title');
  if (navTitle) {
    navTitle.style.cursor = 'pointer'; // Changes the mouse to a pointer on hover
    navTitle.addEventListener('click', () => {
      window.location.href = '/'; // Navigates to the homepage
    });
  }
  // Page elements
  const loginContainer = document.getElementById('login-form-container');
  const adminPanel = document.getElementById('admin-panel');
  const loginForm = document.getElementById('login-form');
  const loginMessage = document.getElementById('login-message');
  
  const adminUsername = document.getElementById('admin-username');
  const logoutButton = document.getElementById('logout-button');

  const addPlayerForm = document.getElementById('add-player-form');
  const playerMessage = document.getElementById('player-message');
  
  const addEventForm = document.getElementById('add-event-form');
  const eventMessage = document.getElementById('event-message');

  const updateScoresContainer = document.getElementById('update-scores-container');

  // Check login status on page load
  checkLoginStatus();

  async function checkLoginStatus() {
    try {
      const response = await fetch('/auth/status');
      const data = await response.json();

      if (data.loggedIn) {
        // Show admin panel, hide login
        loginContainer.style.display = 'none';
        adminPanel.style.display = 'block';
        adminUsername.textContent = data.username;
        // Load admin-only data
        loadPendingMatches();
      } else {
        // Show login, hide admin panel
        loginContainer.style.display = 'block';
        adminPanel.style.display = 'none';
      }
    } catch (err) {
      loginMessage.textContent = 'Error checking login status.';
    }
  }

  // --- Event Listeners ---

  // 1. Login Form
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(loginForm);
    const data = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await response.json();
      if (response.ok) {
        loginMessage.textContent = result.message;
        await checkLoginStatus(); // Re-check status to show panel
      } else {
        loginMessage.textContent = `Error: ${result.message}`;
      }
    } catch (err) {
      loginMessage.textContent = 'An error occurred during login.';
    }
  });

  // 2. Logout Button
  logoutButton.addEventListener('click', async () => {
    try {
      await fetch('/auth/logout', { method: 'POST' });
      await checkLoginStatus(); // Re-check status to show login
    } catch (err) {
      alert('Error logging out.');
    }
  });

  // 3. Add Player Form
  addPlayerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(addPlayerForm);
    const data = Object.fromEntries(formData.entries());
    
    playerMessage.textContent = 'Adding...';
    try {
      const response = await fetch('/api/players', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      
      if (response.ok) {
        playerMessage.textContent = result.message;
        addPlayerForm.reset();
      } else {
        playerMessage.textContent = `Error: ${result.message}`;
      }
    } catch (err) {
      playerMessage.textContent = 'An error occurred.';
    }
  });

  // 4. Add Event Form
  addEventForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(addEventForm);
    const data = Object.fromEntries(formData.entries());

    eventMessage.textContent = 'Adding...';
    try {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await response.json();
      
      if (response.ok) {
        eventMessage.textContent = result.message;
        addEventForm.reset();
        await loadPendingMatches(); // Refresh the update-scores list
      } else {
        eventMessage.textContent = `Error: ${result.message}`;
      }
    } catch (err) {
      eventMessage.textContent = 'An error occurred.';
    }
  });
  
  // --- Functions for Admin Panel ---
  
  // Load matches that need scores
  async function loadPendingMatches() {
    updateScoresContainer.innerHTML = 'Loading pending matches...';
    try {
        const response = await fetch('/api/events?completed=false&event_type=Match');
        const matches = await response.json();
        
        if(matches.length === 0) {
            updateScoresContainer.innerHTML = '<p>No matches are pending scores.</p>';
            return;
        }
        
        updateScoresContainer.innerHTML = ''; // Clear
        matches.forEach(match => {
            const form = document.createElement('form');
            form.className = 'update-score-form';
            form.dataset.matchId = match.event_id;
            
            form.innerHTML = `
              <h4>${match.title} (vs ${match.opponent_name})</h4>
              <label>Our Score: <input type="number" name="our_score" required></label>
              <label>Opponent Score: <input type="number" name="opponent_score" required></label>
              <button type="submit">Update Score</button>
            `;
            updateScoresContainer.appendChild(form);
        });

        // Add event listeners to *all* new forms
        document.querySelectorAll('.update-score-form').forEach(form => {
            form.addEventListener('submit', handleScoreUpdate);
        });

    } catch (err) {
        updateScoresContainer.innerHTML = 'Error loading matches.';
    }
  }

  // Handle score update form submission
  async function handleScoreUpdate(e) {
    e.preventDefault();
    const form = e.target;
    const matchId = form.dataset.matchId;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    try {
        const response = await fetch(`/api/events/${matchId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        if (response.ok) {
            alert(result.message);
            await loadPendingMatches(); // Refresh the list
        } else {
            alert(`Error: ${result.message}`);
        }
    } catch (err) {
        alert('An error occurred.');
    }
  }

});