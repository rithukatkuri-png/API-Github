/* ============================================================
   GitPulse — script.js
   GitHub API integration with Fetch API
   ============================================================ */

// ---------- DOM References ----------
const searchInput   = document.getElementById('searchInput');
const searchBtn     = document.getElementById('searchBtn');
const loadingState  = document.getElementById('loadingState');
const errorState    = document.getElementById('errorState');
const errorTitle    = document.getElementById('errorTitle');
const errorMsg      = document.getElementById('errorMsg');
const retryBtn      = document.getElementById('retryBtn');
const profileSection = document.getElementById('profileSection');

// Profile elements
const avatar      = document.getElementById('avatar');
const fullName    = document.getElementById('fullName');
const loginLink   = document.getElementById('loginLink');
const loginName   = document.getElementById('loginName');
const bio         = document.getElementById('bio');
const metaRow     = document.getElementById('metaRow');
const repos       = document.getElementById('repos');
const followers   = document.getElementById('followers');
const following   = document.getElementById('following');
const gists       = document.getElementById('gists');
const joinedDate  = document.getElementById('joinedDate');
const profileLink = document.getElementById('profileLink');
const reposList   = document.getElementById('reposList');
const reposSection = document.getElementById('reposSection');

// ---------- State ----------
let lastSearchedUser = '';

// ---------- Helpers ----------

/**
 * Show only one section at a time.
 * @param {'loading'|'error'|'profile'|'none'} section
 */
function showSection(section) {
  loadingState.classList.add('hidden');
  errorState.classList.add('hidden');
  profileSection.classList.add('hidden');

  if (section === 'loading') loadingState.classList.remove('hidden');
  if (section === 'error')   errorState.classList.remove('hidden');
  if (section === 'profile') profileSection.classList.remove('hidden');
}

/** Format large numbers: 12300 → 12.3k */
function formatNumber(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'k';
  return n.toString();
}

/** Format ISO date string to readable form */
function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

/** Language → colour mapping (common languages) */
const LANG_COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
  Java: '#b07219', 'C++': '#f34b7d', C: '#555555', 'C#': '#178600',
  Ruby: '#701516', Go: '#00ADD8', Rust: '#dea584', PHP: '#4F5D95',
  Swift: '#F05138', Kotlin: '#A97BFF', HTML: '#e34c26', CSS: '#563d7c',
  Shell: '#89e051', Dart: '#00B4AB', Vue: '#41b883', Svelte: '#ff3e00',
};

function getLangColor(lang) {
  return LANG_COLORS[lang] || '#ba55d3';
}

// ---------- Render Profile ----------
function renderProfile(user) {
  // Avatar & names
  avatar.src = user.avatar_url;
  avatar.alt = `${user.login}'s avatar`;
  fullName.textContent = user.name || user.login;
  loginName.textContent = `@${user.login}`;
  loginLink.href = user.html_url;

  // Bio
  if (user.bio) {
    bio.textContent = user.bio;
    bio.classList.remove('hidden');
  } else {
    bio.textContent = '';
    bio.classList.add('hidden');
  }

  // Meta row (location, company, blog)
  metaRow.innerHTML = '';
  const metaItems = [
    { icon: 'fa-location-dot',  value: user.location,                    link: null },
    { icon: 'fa-building',      value: user.company?.replace(/^@/, ''),  link: null },
    { icon: 'fa-link',          value: user.blog,                        link: user.blog },
    { icon: 'fa-envelope',      value: user.email,                       link: user.email ? `mailto:${user.email}` : null },
    { icon: 'fa-twitter',       value: user.twitter_username ? `@${user.twitter_username}` : null,
                                 link: user.twitter_username ? `https://twitter.com/${user.twitter_username}` : null },
  ];

  metaItems.forEach(({ icon, value, link }) => {
    if (!value) return;
    const div = document.createElement('div');
    div.className = 'meta-item';
    const content = link
      ? `<i class="fa-solid ${icon}"></i><a href="${link}" target="_blank" rel="noopener">${value}</a>`
      : `<i class="fa-solid ${icon}"></i><span>${value}</span>`;
    div.innerHTML = content;
    metaRow.appendChild(div);
  });

  // Stats
  repos.textContent     = formatNumber(user.public_repos);
  followers.textContent = formatNumber(user.followers);
  following.textContent = formatNumber(user.following);
  gists.textContent     = formatNumber(user.public_gists);

  // Joined date
  joinedDate.innerHTML = `<i class="fa-regular fa-calendar"></i> Joined ${formatDate(user.created_at)}`;

  // Profile link
  profileLink.href = user.html_url;
}

// ---------- Render Repos ----------
function renderRepos(repoData) {
  reposList.innerHTML = '';

  if (!repoData || repoData.length === 0) {
    reposSection.classList.add('hidden');
    return;
  }

  reposSection.classList.remove('hidden');

  // Sort by stars descending, take top 9
  const sorted = [...repoData]
    .sort((a, b) => b.stargazers_count - a.stargazers_count)
    .slice(0, 9);

  sorted.forEach(repo => {
    const card = document.createElement('div');
    card.className = 'repo-card';

    const langDot = repo.language
      ? `<span class="lang-dot" style="background:${getLangColor(repo.language)}"></span>${repo.language}`
      : '';

    card.innerHTML = `
      <a class="repo-name" href="${repo.html_url}" target="_blank" rel="noopener">
        <i class="fa-solid fa-book"></i>
        ${repo.name}
      </a>
      ${repo.description
        ? `<p class="repo-desc">${repo.description}</p>`
        : `<p class="repo-desc" style="font-style:italic;opacity:0.5">No description provided.</p>`
      }
      <div class="repo-meta">
        <span class="repo-stat stars">
          <i class="fa-solid fa-star"></i> ${formatNumber(repo.stargazers_count)}
        </span>
        <span class="repo-stat forks">
          <i class="fa-solid fa-code-fork"></i> ${formatNumber(repo.forks_count)}
        </span>
        ${repo.language ? `<span class="repo-lang">${langDot}</span>` : ''}
      </div>
    `;

    reposList.appendChild(card);
  });
}

// ---------- Show Error ----------
function showError(title, message) {
  errorTitle.textContent = title;
  errorMsg.textContent   = message;
  showSection('error');
}

// ---------- Fetch GitHub Data ----------
async function fetchGitHubUser(username) {
  const trimmed = username.trim();
  if (!trimmed) {
    searchInput.focus();
    return;
  }

  lastSearchedUser = trimmed;
  searchBtn.disabled = true;
  showSection('loading');

  try {
    // Fetch user profile and repos in parallel
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(trimmed)}`),
      fetch(`https://api.github.com/users/${encodeURIComponent(trimmed)}/repos?per_page=100&sort=pushed`),
    ]);

    // Handle HTTP errors
    if (userRes.status === 404) {
      showError('User Not Found', `No GitHub account found for "${trimmed}". Check the spelling and try again.`);
      return;
    }
    if (userRes.status === 403) {
      showError('Rate Limit Exceeded', 'GitHub API rate limit reached. Please wait a minute and try again.');
      return;
    }
    if (!userRes.ok) {
      showError('Something Went Wrong', `GitHub returned an error (${userRes.status}). Please try again later.`);
      return;
    }

    const userData  = await userRes.json();
    const reposData = reposRes.ok ? await reposRes.json() : [];

    renderProfile(userData);
    renderRepos(reposData);
    showSection('profile');

    // Smooth scroll to profile
    profileSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

  } catch (err) {
    // Network / connection errors
    if (!navigator.onLine) {
      showError('No Internet Connection', 'You appear to be offline. Please check your network and try again.');
    } else {
      showError('Network Error', 'Unable to reach the GitHub API. Please check your connection and try again.');
    }
  } finally {
    searchBtn.disabled = false;
  }
}

// ---------- Theme Toggle ----------
const themeToggle = document.getElementById('themeToggle');
const themeLabel  = document.getElementById('themeLabel');

function applyTheme(isLight) {
  document.body.classList.toggle('light', isLight);
  themeLabel.textContent = isLight ? 'Dark Mode' : 'Light Mode';
  localStorage.setItem('gitnova-theme', isLight ? 'light' : 'dark');
}

themeToggle.addEventListener('click', () => {
  applyTheme(!document.body.classList.contains('light'));
});

// ---------- Event Listeners ----------

// Search button click
searchBtn.addEventListener('click', () => {
  fetchGitHubUser(searchInput.value);
});

// Enter key in input
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') fetchGitHubUser(searchInput.value);
});

// Quick-search chips
document.querySelectorAll('.qs-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const user = chip.dataset.user;
    searchInput.value = user;
    fetchGitHubUser(user);
  });
});

// Retry button
retryBtn.addEventListener('click', () => {
  if (lastSearchedUser) {
    searchInput.value = lastSearchedUser;
    fetchGitHubUser(lastSearchedUser);
  } else {
    showSection('none');
    searchInput.focus();
  }
});

// Auto-focus search on load
window.addEventListener('DOMContentLoaded', () => {
  // Restore saved theme preference
  const saved = localStorage.getItem('gitnova-theme');
  if (saved === 'light') applyTheme(true);

  searchInput.focus();
});
