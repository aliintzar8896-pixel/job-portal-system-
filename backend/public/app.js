const state = {
  token: localStorage.getItem('huntjob-token') || '',
  user: null,
  mode: 'login',
};

const authForm = document.getElementById('authForm');
const authSubmit = document.getElementById('authSubmit');
const authName = document.getElementById('authName');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');
const authRole = document.getElementById('authRole');
const logoutBtn = document.getElementById('logoutBtn');
const searchInput = document.getElementById('searchInput');
const locationInput = document.getElementById('locationInput');
const jobsList = document.getElementById('jobsList');
const jobForm = document.getElementById('jobForm');
const tabs = document.querySelectorAll('.tab');

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Request failed.');
  }

  return data;
}

function setMode(mode) {
  state.mode = mode;
  const isRegister = mode === 'register';
  authName.classList.toggle('hidden', !isRegister);
  authRole.classList.toggle('hidden', !isRegister);
  authSubmit.textContent = isRegister ? 'Register' : 'Login';
  tabs.forEach((tab) => tab.classList.toggle('active', tab.dataset.mode === mode));
}

function renderAuthState() {
  const isLoggedIn = Boolean(state.user);
  logoutBtn.classList.toggle('hidden', !isLoggedIn);
  authForm.classList.toggle('hidden', isLoggedIn);
  jobForm.parentElement.classList.toggle('hidden', !isLoggedIn || state.user?.role !== 'recruiter');

  if (!isLoggedIn) {
    return;
  }

  const roleText = state.user.role === 'recruiter' ? 'Recruiter' : 'Job seeker';
  authSubmit.textContent = `Welcome, ${state.user.name} (${roleText})`;
}

async function fetchCurrentUser() {
  if (!state.token) {
    state.user = null;
    renderAuthState();
    return;
  }

  try {
    const data = await apiRequest('/api/me');
    state.user = data.user;
    localStorage.setItem('huntjob-token', state.token);
  } catch (error) {
    state.token = '';
    localStorage.removeItem('huntjob-token');
    state.user = null;
  }

  renderAuthState();
}

async function loadJobs() {
  const search = searchInput.value.trim();
  const location = locationInput.value.trim();

  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (location) params.set('location', location);

  try {
    const data = await apiRequest(`/api/jobs?${params.toString()}`);
    jobsList.innerHTML = data.jobs.map((job) => `
      <article class="job-card">
        <div class="badge">${job.jobType}</div>
        <h3>${job.title}</h3>
        <div class="meta">${job.company} • ${job.location}</div>
        <p>${job.description}</p>
        <div class="meta"><strong>Salary:</strong> ${job.salary || 'Competitive'}</div>
      </article>
    `).join('') || '<p>No jobs found for this search.</p>';
  } catch (error) {
    jobsList.innerHTML = `<p>${error.message}</p>`;
  }
}

authForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    email: authEmail.value,
    password: authPassword.value,
  };

  if (state.mode === 'register') {
    payload.name = authName.value;
    payload.role = authRole.value;
  }

  try {
    const endpoint = state.mode === 'register' ? '/api/register' : '/api/login';
    const data = await apiRequest(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    state.token = data.token;
    state.user = data.user;
    localStorage.setItem('huntjob-token', data.token);
    authForm.reset();
    renderAuthState();
    loadJobs();
  } catch (error) {
    alert(error.message);
  }
});

logoutBtn.addEventListener('click', () => {
  state.token = '';
  state.user = null;
  localStorage.removeItem('huntjob-token');
  renderAuthState();
});

searchInput.addEventListener('input', loadJobs);
locationInput.addEventListener('input', loadJobs);
tabs.forEach((tab) => tab.addEventListener('click', () => setMode(tab.dataset.mode)));

jobForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (!state.user || state.user.role !== 'recruiter') {
    alert('Only recruiters can post jobs.');
    return;
  }

  try {
    await apiRequest('/api/jobs', {
      method: 'POST',
      body: JSON.stringify({
        title: document.getElementById('jobTitle').value,
        company: document.getElementById('jobCompany').value,
        location: document.getElementById('jobLocation').value,
        jobType: document.getElementById('jobType').value,
        salary: document.getElementById('jobSalary').value,
        description: document.getElementById('jobDescription').value,
      }),
    });

    jobForm.reset();
    loadJobs();
  } catch (error) {
    alert(error.message);
  }
});

setMode('login');
fetchCurrentUser();
loadJobs();
