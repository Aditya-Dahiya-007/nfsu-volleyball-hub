// --- public/js/main.js FILE ---
document.addEventListener('DOMContentLoaded', () => {

  const navTitle = document.querySelector('.nav-title');
  if (navTitle) {
    navTitle.style.cursor = 'pointer'; // This is fine, it signals clickability
    navTitle.addEventListener('click', () => {
      window.location.href = '/'; // Navigates to the homepage
    });
  }
  const path = window.location.pathname;

  if (path === '/roster.html') {
    loadRoster();
  } else if (path === '/schedule.html') {
    loadSchedule();
  } else if (path === '/results.html') {
    loadResults();
  } else if (path === '/') {
    loadNextMatch();
  }
});

// Helper to format date
function formatDateTime(dateTimeString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateTimeString).toLocaleString(undefined, options);
}

// --- Load Roster ---
async function loadRoster() {
  const container = document.getElementById('roster-container');
  try {
    const response = await fetch('/api/players');
    const players = await response.json();

    if (players.length === 0) {
      container.innerHTML = '<p>No players added to the roster yet.</p>';
      return;
    }

    container.innerHTML = ''; // Clear "Loading..."
    players.forEach(player => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        ${player.image_url ? `<img src="${player.image_url}" alt="${player.name}">` : ''}
        <h3>${player.name}</h3>
        <p><strong>Position:</strong> ${player.position || 'N/A'}</p>
        <p><strong>Jersey:</strong> #${player.jersey_number || 'N/A'}</p>
        <p><strong>Year:</strong> ${player.academic_year || 'N/A'}</p>
      `;
      container.appendChild(card);
    });
  } catch (err) {
    container.innerHTML = '<p>Error loading roster. Please try again later.</p>';
  }
}

// --- Load Schedule ---
async function loadSchedule() {
  const container = document.getElementById('schedule-container');
  try {
    // Fetch all incomplete events
    const response = await fetch('/api/events?completed=false');
    const events = await response.json();

    if (events.length === 0) {
      container.innerHTML = '<p>No upcoming events scheduled.</p>';
      return;
    }

    container.innerHTML = ''; // Clear "Loading..."
    events.forEach(event => {
      const card = document.createElement('div');
      card.className = 'card';
      let eventDetails = `
        <h3>${event.title}</h3>
        <p><strong>Type:</strong> ${event.event_type}</p>
        <p><strong>Date:</strong> ${formatDateTime(event.event_date)}</p>
        <p><strong>Location:</strong> ${event.location}</p>
      `;
      if (event.event_type === 'Match' && event.opponent_name) {
        eventDetails += `<p><strong>Opponent:</strong> ${event.opponent_name}</p>`;
      }
      card.innerHTML = eventDetails;
      container.appendChild(card);
    });
  } catch (err) {
    container.innerHTML = '<p>Error loading schedule. Please try again later.</p>';
  }
}

// --- Load Results ---
async function loadResults() {
  const container = document.getElementById('results-container');
  try {
    // Fetch all completed matches
    const response = await fetch('/api/events?completed=true&event_type=Match');
    const matches = await response.json();

    if (matches.length === 0) {
      container.innerHTML = '<p>No completed matches found.</p>';
      return;
    }

    container.innerHTML = ''; // Clear "Loading..."
    matches.forEach(match => {
      const card = document.createElement('div');
      card.className = 'card';
      
      const win = match.our_score > match.opponent_score;
      const resultText = win ? 'VICTORY' : 'DEFEAT';
      const resultClass = win ? 'text-success' : 'text-danger'; // You'd need to style these classes

      card.innerHTML = `
        <h3 class="${resultClass}">${resultText}</h3>
        <h4>${match.title}</h4>
        <p><strong>Opponent:</strong> ${match.opponent_name}</p>
        <p><strong>Score:</strong> ${match.our_score} - ${match.opponent_score}</p>
        <p><strong>Date:</strong> ${formatDateTime(match.event_date)}</p>
      `;
      container.appendChild(card);
    });
  } catch (err) {
    container.innerHTML = '<p>Error loading results. Please try again later.</p>';
  }
}

// --- Load Next Match (for Home Page) ---
async function loadNextMatch() {
    const container = document.getElementById('next-match-container');
    if (!container) return; // Not on home page
    try {
        const response = await fetch('/api/events?completed=false&event_type=Match');
        const matches = await response.json();
        
        // Find the soonest match
        const nextMatch = matches.sort((a, b) => new Date(a.event_date) - new Date(b.event_date))[0];

        if (nextMatch) {
            container.innerHTML = `
                <div class="card">
                    <h3>${nextMatch.title}</h3>
                    <p><strong>Opponent:</strong> ${nextMatch.opponent_name}</p>
                    <p><strong>Date:</strong> ${formatDateTime(nextMatch.event_date)}</p>
                    <p><strong>Location:</strong> ${nextMatch.location}</p>
                </div>
            `;
        } else {
            container.innerHTML = '<p>No upcoming matches are scheduled.</p>';
        }
    } catch (err) {
        container.innerHTML = '<p>Error loading match data.</p>';
    }
}