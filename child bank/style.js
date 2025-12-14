const USERS_KEY = 'cb_users';
const TX_KEY = 'cb_transactions';
const REWARDS_KEY = 'cb_rewards';
const ADMIN_PASS_KEY = 'cb_admin_pass';
const LAST_BONUS_KEY = 'cb_last_monthly_bonus';

let users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
let transactions = JSON.parse(localStorage.getItem(TX_KEY) || '[]');
let rewards = JSON.parse(localStorage.getItem(REWARDS_KEY) || '[]');
let adminPassword = localStorage.getItem(ADMIN_PASS_KEY) || 'hardikadmin';
let currentUser = null;

function showTab(tab) {
  document.querySelectorAll('#profile, #rewards, #admin, #login-screen').forEach(el => el.classList.add('hidden'));
  document.getElementById(tab).classList.remove('hidden');
  document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
  document.getElementById('tab-' + tab).classList.add('active');
}

function login() {
  const email = document.getElementById('email').value.trim().toLowerCase();
  const pass = document.getElementById('password').value;
  if (users[email] && users[email].pass === pass) {
    currentUser = email;
    loadUserData();
    checkMonthlyBonus();
    showTab('profile');
  } else {
    document.getElementById('password').value = '';
  }
}

function register() {
  const childName = prompt("Enter child's name (e.g. Aryan, Priya):")?.trim();
  if (!childName) return;

  const email = prompt("Enter child's email:")?.trim().toLowerCase();
  if (!email) return;
  if (users[email]) return;

  const pass = prompt("Set a password for this child:");
  if (!pass) return;

  const setAdminPass = confirm("Do you want to set/change the Admin Area password now?");
  if (setAdminPass) {
    const newAdminPass = prompt("Enter new Admin Password:", adminPassword);
    if (newAdminPass && newAdminPass.trim() !== "") {
      adminPassword = newAdminPass.trim();
      localStorage.setItem(ADMIN_PASS_KEY, adminPassword);
    }
  }

  users[email] = { name: childName, pass, points: 0 };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function logout() {
  currentUser = null;
  showTab('login-screen');
  document.getElementById('email').value = '';
  document.getElementById('password').value = '';
}

function checkMonthlyBonus() {
  const now = new Date();
  const currentYearMonth = `${now.getFullYear()}-${now.getMonth() + 1}`;

  const lastBonusRecord = JSON.parse(localStorage.getItem(LAST_BONUS_KEY) || '{}');

  if (!lastBonusRecord[currentUser] || lastBonusRecord[currentUser] !== currentYearMonth) {
    users[currentUser].points += 50;
    transactions.push({
      email: currentUser,
      amount: 50,
      reason: "Monthly Bonus 🎉",
      date: new Date()
    });

    lastBonusRecord[currentUser] = currentYearMonth;
    localStorage.setItem(LAST_BONUS_KEY, JSON.stringify(lastBonusRecord));
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(TX_KEY, JSON.stringify(transactions));

    loadUserData();
  }
}

function loadUserData() {
  const user = users[currentUser] || { name: "Child", points: 0 };
  document.getElementById('child-name').innerText = user.name;
  document.getElementById('balance').innerText = user.points;

  const table = document.getElementById('history-table');
  table.innerHTML = "<tr><th>Date</th><th>Points</th><th>Reason</th></tr>";
  transactions
    .filter(t => t.email === currentUser)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 20)
    .forEach(t => {
      const sign = t.amount > 0 ? '+' : '';
      table.innerHTML += `<tr><td>${new Date(t.date).toLocaleDateString()}</td><td>${sign}${t.amount}</td><td>${t.reason}</td></tr>`;
    });

  loadRewards();
}

function loadRewards() {
  const list = document.getElementById('rewards-list');
  list.innerHTML = rewards.length === 0 
    ? '<div class="empty">No rewards yet!<br>Admin will add them soon ✨</div>'
    : '';
  
  const userPoints = users[currentUser]?.points || 0;
  rewards.forEach(r => {
    const canRedeem = userPoints >= r.cost;
    list.innerHTML += `
      <div class="reward">
        <h3>${r.name}</h3>
        <p>Cost: ${r.cost} ⭐</p>
        <button ${!canRedeem ? 'disabled style="background:gray; cursor:not-allowed;"' : ''} 
          onclick="redeemReward(${r.cost})">
          ${canRedeem ? 'Redeem' : 'Not Enough Points'}
        </button>
      </div>`;
  });
}

function redeemReward(cost) {
  if ((users[currentUser]?.points || 0) < cost) return;

  users[currentUser].points -= cost;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  loadUserData();
}

function enterAdmin() {
  const pass = document.getElementById('admin-pass').value;
  if (pass === adminPassword) {
    document.getElementById('admin-panel').classList.remove('hidden');
    document.getElementById('admin-pass').value = '';
  }
}

function addReward() {
  const name = document.getElementById('r-name').value.trim();
  const cost = parseInt(document.getElementById('r-cost').value);
  if (name && cost > 0) {
    rewards.push({ name, cost });
    localStorage.setItem(REWARDS_KEY, JSON.stringify(rewards));
    document.getElementById('r-name').value = '';
    document.getElementById('r-cost').value = '';
    // Auto-refresh if Rewards tab is open
    if (!document.getElementById('rewards').classList.contains('hidden')) {
      loadRewards();
    }
  }
}

function givePoints() {
  const email = document.getElementById('user-email').value.trim().toLowerCase();
  const amount = parseInt(document.getElementById('points-amount').value);
  const reason = document.getElementById('reason').value.trim() || "Admin update";

  if (users[email] && !isNaN(amount)) {
    users[email].points += amount;
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    transactions.push({ email, amount, reason, date: new Date() });
    localStorage.setItem(TX_KEY, JSON.stringify(transactions));
    document.getElementById('user-email').value = '';
    document.getElementById('points-amount').value = '';
    document.getElementById('reason').value = '';
  }
}

showTab('login-screen');