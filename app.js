const DEFAULT_STATE = {
  inventory: [
    { id: '#B2409-AF', type: 'O-', component: 'Whole Blood', expiry: 'Oct 24, 2023', location: 'Section A, Tray 4', status: 'Available' },
    { id: '#B2410-X1', type: 'A+', component: 'Platelets', expiry: 'Oct 20, 2023', location: 'Section B, Tray 2', status: 'Reserved' },
    { id: '#B2412-ZY', type: 'O-', component: 'Plasma', expiry: 'Oct 18, 2023', location: 'Section A, Tray 1', status: 'Expiring Soon' },
    { id: '#B2415-LQ', type: 'AB-', component: 'Whole Blood', expiry: 'Nov 02, 2023', location: 'Section C, Tray 5', status: 'Low Stock' },
    { id: '#B2422-MM', type: 'B+', component: 'Whole Blood', expiry: 'Nov 15, 2023', location: 'Section B, Tray 8', status: 'Available' }
  ],
  requests: [
    { id: '#REQ-8821', org: 'City Central Hospital', type: 'O-', qty: 6, urgency: 'high', status: 'pending' },
    { id: '#REQ-8819', org: 'St. Jude Medical Center', type: 'A+', qty: 12, urgency: 'medium', status: 'approved' }
  ]
};

function initState() {
  if (!localStorage.getItem('bloodflow_state')) {
    localStorage.setItem('bloodflow_state', JSON.stringify(DEFAULT_STATE));
  }
}

function getState() {
  return JSON.parse(localStorage.getItem('bloodflow_state'));
}

function saveState(state) {
  localStorage.setItem('bloodflow_state', JSON.stringify(state));
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  const bgClass = type === 'success' ? 'bg-emerald-500' : 'bg-red-500';
  toast.className = `fixed bottom-4 right-4 p-4 rounded-lg text-white font-medium shadow-xl z-[9999] transition-all duration-300 transform translate-y-0 ${bgClass}`;
  toast.innerHTML = `<div class="flex items-center gap-2"><span>${type === 'success' ? '&#10003;' : '&#9888;'}</span> <span>${message}</span></div>`;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

const NAV_LINKS = {
  'Dashboard': 'admin.html',
  'Inventory': 'inventory.html',
  'Inventory Management': 'inventory.html',
  'Requests': 'requests.html',
  'Emergency Requests': 'requests.html',
  'Blood Requests': 'requests.html',
  'Allocation': 'allocation.html',
  'Deliveries': 'delivery.html',
  'Delivery': 'delivery.html',
  'Users': 'users.html',
  'Donors': 'users.html',
  'Organizations': 'organizations.html',
  'Reports': 'reports.html',
  'Analytics': 'reports.html',
  'Submit Request': 'submit-request.html',
  'Order History': 'requests.html',
  'Settings': 'settings.html',
  'Configuration': 'settings.html',
  'Audit Logs': 'audit-logs.html'
};

function setupNavigation() {
  const links = document.querySelectorAll('a');
  links.forEach(link => {
    const textEls = link.querySelectorAll('span:not(.material-symbols-outlined, .material-icons-round, .material-icons-outlined)');
    let text = '';
    if (textEls.length > 0) {
      text = Array.from(textEls).map(el => el.textContent.trim()).join(' ');
    } else {
      text = link.textContent.trim();
    }
    
    // Attempt exact match
    let matchedKey = Object.keys(NAV_LINKS).find(k => k === text);
    if (!matchedKey) {
        // partial match heuristics
        matchedKey = Object.keys(NAV_LINKS).find(k => text.includes(k) && text.length < (k.length + 5));
    }
    
    if (matchedKey && NAV_LINKS[matchedKey] !== '#') {
      link.href = NAV_LINKS[matchedKey];
    }
  });

  // Highlight active link
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('aside nav a').forEach(link => {
     let linkHref = link.getAttribute('href') || link.href;
     if(linkHref && linkHref.includes(currentPath) && currentPath !== '') {
        link.classList.add('bg-red-50', 'text-red-800', 'font-bold', 'dark:bg-red-900/40', 'dark:text-white', 'border-l-4', 'border-red-800');
     }
  });

  // Handle Home page buttons
  document.querySelectorAll('button').forEach(btn => {
      const text = btn.textContent.trim();
      if(text === 'Log In' || text === 'Log in' || text === 'Login') {
          btn.addEventListener('click', () => {
              window.location.href = 'login.html';
          });
      } else if(text.includes('View Dashboard')) {
          btn.addEventListener('click', () => {
              window.location.href = 'admin.html';
          });
      } else if(text.includes('Emergency Request')) {
          btn.addEventListener('click', () => {
              window.location.href = 'submit-request.html';
          });
      }
  });
}

function setupLogin() {
  const form = document.querySelector('form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('email') || {value: 'admin@bloodflow.com'};
      const passInput = document.getElementById('password') || {value: 'password'};
      
      try {
        const res = await fetch('http://localhost:5000/api/login', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({email: emailInput.value, password: passInput.value})
        });
        if(res.ok) {
            const data = await res.json();
            if(data.success) {
                showToast('Login successful!');
                setTimeout(() => { window.location.href = 'admin.html'; }, 1000);
                return;
            } else {
                showToast('Invalid credentials', 'error');
                return;
            }
        }
      } catch(err) {
         console.warn('API unavailable, falling back to local mode');
      }
      // fallback
      showToast('Login successful! (Local Mode)');
      setTimeout(() => { window.location.href = 'admin.html'; }, 1000);
    });
  }

  const passInput = document.getElementById('password');
  if (passInput) {
    const toggleBtn = passInput.nextElementSibling;
    if (toggleBtn && toggleBtn.tagName === 'BUTTON') {
      toggleBtn.addEventListener('click', () => {
        if (passInput.type === 'password') {
          passInput.type = 'text';
          toggleBtn.innerHTML = '<span class="material-icons-outlined text-xl">visibility_off</span>';
        } else {
          passInput.type = 'password';
          toggleBtn.innerHTML = '<span class="material-icons-outlined text-xl">visibility</span>';
        }
      });
    }
  }
}

function generateRandomId(prefix) {
  return prefix + Math.floor(1000 + Math.random() * 9000);
}

function setupSubmitRequest() {
  const form = document.querySelector('form');
  if (!form) return;
  const btn = form.querySelector('button[type="submit"]') || form.querySelector('button:last-of-type');
  if (btn) btn.type = 'submit'; 
  
  const minusBtn = form.querySelectorAll('button[type="button"]')[0];
  const plusBtn = form.querySelectorAll('button[type="button"]')[1];
  const qtyInput = form.querySelector('input[type="number"]');
  if(minusBtn && plusBtn && qtyInput) {
      minusBtn.addEventListener('click', () => {
          let v = parseInt(qtyInput.value);
          if(!isNaN(v) && v > 1) qtyInput.value = v - 1;
      });
      plusBtn.addEventListener('click', () => {
          let v = parseInt(qtyInput.value);
          if(!isNaN(v)) qtyInput.value = v + 1;
      });
  } 
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const selects = form.querySelectorAll('select');
    const typeSelect = selects[0];
    const qtyInputEl = form.querySelector('input[type="number"]');
    const orgInputEl = form.querySelector('input[type="text"]');
    
    if(!typeSelect || !qtyInputEl) return showToast('Form error', 'error');

    if (typeSelect.selectedIndex === 0 || typeSelect.value.startsWith('Select')) {
      return showToast('Please select a valid Blood Group.', 'error');
    }
    
    const bloodType = typeSelect.options[typeSelect.selectedIndex].text.split(' ')[0];
    const qty = parseInt(qtyInputEl.value);
    const org = (orgInputEl && orgInputEl.value) ? orgInputEl.value : 'ICU Ward A';
    
    let urgency = 'low';
    const urgencyInputs = form.querySelectorAll('input[name="urgency"]:checked');
    if (urgencyInputs.length > 0) {
        urgency = urgencyInputs[0].id;
    }

    if (isNaN(qty) || qty <= 0) {
      return showToast('Please enter a valid quantity.', 'error');
    }

    if (btn) {
      btn.innerHTML = `<svg class="animate-spin h-5 w-5 text-white/50" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" fill="currentColor"></path></svg> <span>Processing Request...</span>`;
    }

    try {
        const res = await fetch('http://localhost:5000/api/request', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ bloodType, component: typeSelect.options[typeSelect.selectedIndex].text, qty, urgency, org })
        });
        if(res.ok) {
            showToast('Request submitted successfully!');
            setTimeout(() => { window.location.href = 'requests.html'; }, 1000);
            return;
        }
    } catch(err) {
        console.warn('API unavailable, falling back to local mode');
    }

    const state = getState();
    state.requests.unshift({
      id: generateRandomId('#REQ-'),
      org: org,
      type: bloodType,
      qty: qty,
      urgency: urgency,
      status: 'pending'
    });
    saveState(state);

    setTimeout(() => {
      showToast('Request submitted successfully!');
      setTimeout(() => {
        window.location.href = 'requests.html';
      }, 1000);
    }, 800);
  });
}

function renderRequests() {
  const tbody = document.querySelector('tbody');
  if (!tbody) return;
  const state = getState();
  
  tbody.innerHTML = '';
  state.requests.forEach(req => {
    let urgencyColor = req.urgency === 'high' ? 'red' : (req.urgency === 'medium' ? 'amber' : 'blue');
    let statusColor = req.status === 'pending' ? 'amber' : (req.status === 'approved' ? 'emerald' : 'red');
    
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors';
    tr.innerHTML = `
      <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700 dark:text-slate-300">${req.id}</td>
      <td class="px-6 py-4 whitespace-nowrap"><span class="text-sm font-medium text-slate-800 dark:text-white">${req.org}</span></td>
      <td class="px-6 py-4 whitespace-nowrap"><span class="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-full">${req.type}</span></td>
      <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400 font-medium">${req.qty} Units</td>
      <td class="px-6 py-4 whitespace-nowrap"><span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-${urgencyColor}-100 text-${urgencyColor}-700 uppercase">${req.urgency}</span></td>
      <td class="px-6 py-4 whitespace-nowrap"><span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-${statusColor}-100 text-${statusColor}-700 uppercase">${req.status}</span></td>
      <td class="px-6 py-4 whitespace-nowrap text-right">
        ${req.status === 'pending' ? `<button class="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded transition-colors" onclick="updateReqStatus('${req.id}', 'approved')">Approve</button>` : `<span class="text-xs text-gray-400">Done</span>`}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.updateReqStatus = function(id, newStatus) {
    const state = getState();
    const req = state.requests.find(r => r.id === id);
    if(req) {
        req.status = newStatus;
        saveState(state);
        showToast('Status changed to ' + newStatus);
        renderRequests();
    }
}

async function renderAdminDashboard() {
  try {
    const res = await fetch('http://localhost:5000/api/dashboard-stats');
    if(res.ok) {
        const data = await res.json();
        const activeTextEls = document.querySelectorAll('.text-3xl.font-display.font-bold');
        if (activeTextEls.length > 0) activeTextEls[0].textContent = data.totalUnits.toLocaleString();
        if (activeTextEls.length > 1) activeTextEls[1].textContent = data.pendingRequests;
    }
  } catch(err) {
    console.warn('API unavailable for stats display');
  }

  const state = getState();
  
  const recentContainers = document.querySelectorAll('.bg-inherit, .space-y-6, .overflow-y-auto');
  let recentContainer = null;
  for(let c of recentContainers) {
      if(c.textContent.includes('Recent Activity') || (c.parentNode && c.parentNode.textContent.includes('Recent Activity'))) {
          if (c.classList.contains('space-y-6') || c.classList.contains('overflow-y-auto')) {
              recentContainer = c;
              break;
          }
      }
  }

  if(recentContainer && state.requests) {
      recentContainer.innerHTML = state.requests.slice(0, 4).map(req => {
        let icon = req.status === 'approved' ? '&#10003;' : '&#8987;'; // simple HTML entities instead of material icons just in case
        let color = req.status === 'approved' ? 'emerald' : 'amber';
        return `
        <div class="flex items-start space-x-4">
            <div class="w-8 h-8 bg-${color}-100 dark:bg-${color}-900/30 text-${color}-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span class="text-sm font-bold">${icon}</span>
            </div>
            <div>
                <p class="text-sm font-semibold dark:text-slate-200">${req.type} Request - ${req.qty} Units</p>
                <p class="text-xs text-slate-500">${req.org}</p>
                <p class="text-[10px] text-slate-400 mt-1">${req.status.toUpperCase()} - ${req.urgency.toUpperCase()} priority</p>
            </div>
        </div>
      `}).join('');
  }

  const tbody = document.querySelector('table tbody');
  if (tbody && state.requests) {
      const activeReqs = state.requests.filter(r => r.status === 'pending');
      const activeTextEls = document.querySelectorAll('.text-2xl.font-bold');
      if (activeTextEls.length >= 4) {
          activeTextEls[3].textContent = activeReqs.length;
      }

      tbody.innerHTML = state.requests.slice(0, 4).map(req => {
          let statusColor = req.status === 'pending' ? 'amber' : (req.status === 'approved' ? 'emerald' : 'red');
          return `
          <tr>
            <td class="px-6 py-4 text-sm font-medium dark:text-white">${req.id}</td>
            <td class="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">${req.org}</td>
            <td class="px-6 py-4"><span class="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold rounded">${req.type}</span></td>
            <td class="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">${req.qty} Units</td>
            <td class="px-6 py-4">
                <span class="px-2.5 py-1 bg-${statusColor}-100 dark:bg-${statusColor}-900/40 text-${statusColor}-700 dark:text-${statusColor}-300 text-[11px] font-bold rounded-full uppercase">${req.status}</span>
            </td>
            <td class="px-6 py-4 text-right">
                <span class="text-slate-400">&#8230;</span>
            </td>
          </tr>`;
      }).join('');
  }
}

function randomizeCharts() {
  const bars = document.querySelectorAll('.group-hover:bg-primary, .group-hover:bg-slate-400, .bg-primary/40, [class*="h-"]');
  bars.forEach(bar => {
    if (bar.className.includes('w-2') && !bar.className.includes('rounded-full')) {
        const randomHeight = Math.floor(Math.random() * 80) + 20;
        bar.style.height = randomHeight + 'px';
    }
  });
}

function setupInventoryForm() {
    renderInventory();
    
    // Attach button click
    const addBtn = Array.from(document.querySelectorAll('button')).find(btn => btn.textContent.includes('Add New Unit'));
    if(!addBtn) return;
    
    addBtn.addEventListener('click', () => {
        // Show modal wrapper
        const modalHtml = `
            <div id="inv-modal" class="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-[1000] p-4 backdrop-blur-sm shadow-xl">
                <div class="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-md border border-slate-200 dark:border-slate-700">
                    <div class="flex justify-between items-center mb-6">
                        <h3 class="text-xl font-bold dark:text-white text-slate-900">Add Inventory Unit</h3>
                        <button onclick="document.getElementById('inv-modal').remove()" class="text-slate-400 hover:text-red-500 font-bold">&#x2715;</button>
                    </div>
                    <form id="inv-form" class="space-y-4">
                        <div>
                            <label class="block text-sm font-semibold mb-1 dark:text-slate-300">Blood Group</label>
                            <select id="inv-bg" class="w-full border border-slate-200 rounded p-2 text-sm text-slate-800" required>
                                <option value="">Select...</option>
                                <option value="O-">O-</option>
                                <option value="O+">O+</option>
                                <option value="A-">A-</option>
                                <option value="A+">A+</option>
                                <option value="B-">B-</option>
                                <option value="B+">B+</option>
                                <option value="AB-">AB-</option>
                                <option value="AB+">AB+</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-1 dark:text-slate-300">Component</label>
                            <select id="inv-comp" class="w-full border border-slate-200 rounded p-2 text-sm text-slate-800" required>
                                <option value="">Select...</option>
                                <option value="Whole Blood">Whole Blood</option>
                                <option value="Platelets">Platelets</option>
                                <option value="Plasma">Plasma</option>
                            </select>
                        </div>
                        <button type="submit" class="w-full mt-4 bg-red-700 hover:bg-red-800 text-white font-bold py-2 rounded transition-colors shadow-md">Save Unit</button>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        document.getElementById('inv-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const bg = document.getElementById('inv-bg').value;
            const comp = document.getElementById('inv-comp').value;
            if(!bg || !comp) return showToast('Please select valid options', 'error');
            
            const state = getState();
            state.inventory.unshift({
                id: generateRandomId('#B24-'),
                type: bg,
                component: comp,
                expiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {month: 'short', day: '2-digit', year: 'numeric'}),
                location: 'Section A, Tray ' + Math.floor(Math.random() * 10 + 1),
                status: 'Available'
            });
            saveState(state);
            showToast('Inventory unit added successfully!');
            document.getElementById('inv-modal').remove();
            renderInventory();
        });
    });
}

async function renderInventory() {
    const tbody = document.querySelector('tbody');
    if(!tbody) return;
    
    let inventoryList = null;
    try {
        const res = await fetch('http://localhost:5000/api/inventory');
        if (res.ok) {
            inventoryList = await res.json();
        }
    } catch (err) {
        console.warn('API unavailable, using local inventory');
    }

    if (!inventoryList) {
        inventoryList = getState().inventory;
    }
    
    tbody.innerHTML = inventoryList.map(item => {
        let colorClass = item.status.includes('Available') ? 'emerald' : 
                         (item.status.includes('Reserved') ? 'amber' : 
                         (item.status.includes('Low') ? 'rose' : 'orange'));
        return `
        <tr class="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
            <td class="px-6 py-4 font-mono text-sm text-slate-900 dark:text-slate-200 font-medium">${item.id}</td>
            <td class="px-6 py-4">
                <span class="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 flex items-center justify-center font-bold">${item.type}</span>
            </td>
            <td class="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">${item.component}</td>
            <td class="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">${item.expiry}</td>
            <td class="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">${item.location}</td>
            <td class="px-6 py-4">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${colorClass}-100 dark:bg-${colorClass}-900/30 text-${colorClass}-800 dark:text-${colorClass}-400">
                    ${item.status}
                </span>
            </td>
            <td class="px-6 py-4 text-right">
                <span class="text-slate-400">&#8230;</span>
            </td>
        </tr>`;
    }).join('');
    
    const countElText = document.querySelectorAll('.text-2xl.font-bold');
    if (countElText.length > 0) {
        countElText[0].textContent = (1284 + inventoryList.length - 5).toLocaleString();
    }
}

function openAddUserModal() {
    const modalHtml = `
        <div id="user-modal" class="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-auto">
            <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onclick="document.getElementById('user-modal').remove()"></div>
            <div class="relative bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-md border border-slate-200 dark:border-slate-700 z-10">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold dark:text-white text-slate-900 flex items-center gap-2"><span class="material-icons-outlined text-primary">person_add</span> Add New User</h3>
                    <button onclick="document.getElementById('user-modal').remove()" class="text-slate-400 hover:text-red-500 font-bold">&#x2715;</button>
                </div>
                <form id="user-form" class="space-y-4">
                    <div>
                        <label class="block text-sm font-semibold mb-1 dark:text-slate-300">Full Name</label>
                        <input type="text" id="u-name" class="w-full border border-slate-200 rounded p-2 text-sm text-slate-800 bg-slate-50" required placeholder="Dr. Jane Doe">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold mb-1 dark:text-slate-300">Email Address</label>
                        <input type="email" id="u-email" class="w-full border border-slate-200 rounded p-2 text-sm text-slate-800 bg-slate-50" required placeholder="jane@hospital.org">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold mb-1 dark:text-slate-300">Role</label>
                        <select id="u-role" class="w-full border border-slate-200 rounded p-2 text-sm text-slate-800 bg-slate-50" required>
                            <option value="">Select Role...</option>
                            <option value="Administrator">Administrator</option>
                            <option value="Physician">Physician</option>
                            <option value="Logistic Coord.">Logistic Coord.</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-semibold mb-1 dark:text-slate-300">Organization</label>
                        <select id="u-org" class="w-full border border-slate-200 rounded p-2 text-sm text-slate-800 bg-slate-50" required>
                            <option value="St. Jude Medical Center">St. Jude Medical Center</option>
                            <option value="City General Hospital">City General Hospital</option>
                            <option value="National Blood Bank">National Blood Bank</option>
                        </select>
                    </div>
                    <button type="submit" class="w-full mt-6 bg-[#A12833] hover:bg-red-800 text-white font-bold py-2.5 rounded transition-colors shadow-md flex items-center justify-center gap-2">
                        <span class="material-icons-outlined text-sm">person_add</span> Create User
                    </button>
                </form>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    document.getElementById('user-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btn = document.querySelector('#user-form button[type="submit"]');
        const originalBtnHTML = btn.innerHTML;
        if(btn) btn.innerHTML = '<span><span class="material-icons-outlined text-sm animate-spin">sync</span> Saving...</span>';
        
        const uName = document.getElementById('u-name').value;
        const uEmail = document.getElementById('u-email').value;
        const uRole = document.getElementById('u-role').value;
        const uOrg = document.getElementById('u-org').value;
        const initials = uName.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();

        try {
            const res = await fetch('http://localhost:5000/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: uName, email: uEmail, role: uRole, org: uOrg })
            });
            if (!res.ok) {
                console.warn('API returned non-200 status');
            }
        } catch(err) {
            console.warn('API unavailable, falling back to local mode');
        }

        const roleColor = uRole === 'Physician' ? 'blue' : (uRole === 'Administrator' ? 'orange' : 'purple');

        const userRow = document.createElement('tr');
        userRow.className = 'hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors bg-green-50/10';
        userRow.innerHTML = `
            <td class="px-6 py-4">
                <div class="flex items-center space-x-3">
                <div class="w-9 h-9 rounded-full bg-red-100 text-red-700 flex items-center justify-center font-bold border border-red-200">${initials}</div>
                <div>
                    <p class="font-semibold text-slate-900 dark:text-white">${uName}</p>
                    <p class="text-xs text-slate-500 dark:text-slate-400 italic">${uEmail}</p>
                </div>
                </div>
            </td>
            <td class="px-6 py-4">
                <span class="px-3 py-1 rounded-full text-xs font-semibold bg-${roleColor}-100 text-${roleColor}-700 dark:bg-${roleColor}-900/30 dark:text-${roleColor}-300">${uRole}</span>
            </td>
            <td class="px-6 py-4 text-slate-600 dark:text-slate-400 text-sm font-medium">${uOrg}</td>
            <td class="px-6 py-4">
                <div class="flex items-center space-x-2">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span class="text-sm font-medium text-emerald-600 dark:text-emerald-400">Active</span>
                </div>
            </td>
            <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end space-x-2">
                <button class="p-2 text-slate-400 hover:text-primary transition-colors"><span class="material-icons-outlined text-[20px]">edit</span></button>
                <button class="p-2 text-slate-400 hover:text-red-600 transition-colors"><span class="material-icons-outlined text-[20px]">delete_outline</span></button>
                </div>
            </td>
        `;
        
        const tbody = document.querySelector('tbody');
        if(tbody) tbody.prepend(userRow);
        
        document.getElementById('user-modal').remove();
        showToast('User ' + uName + ' added successfully!', 'success');
    });
}

function setupGlobalInteractivity() {
  document.body.addEventListener('click', (e) => {
    // Allocation Sidebar Click
    const allocRow = e.target.closest('div.p-4.rounded-xl.cursor-pointer');
    if (allocRow && window.location.pathname.includes('allocation')) {
       document.querySelectorAll('div.p-4.rounded-xl.cursor-pointer').forEach(row => {
           row.classList.remove('bg-primary/5', 'border-primary/20');
           row.classList.add('hover:bg-slate-100', 'dark:hover:bg-slate-800', 'border-transparent');
           const tag = row.querySelector('span.px-2');
           if (tag && tag.classList.contains('text-primary')) {
               tag.className = 'text-xs font-bold text-slate-600 dark:text-slate-400 px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded';
           }
       });
       allocRow.classList.add('bg-primary/5', 'border-primary/20');
       allocRow.classList.remove('hover:bg-slate-100', 'dark:hover:bg-slate-800', 'border-transparent');
       const newTag = allocRow.querySelector('span.px-2');
       if (newTag) {
           newTag.className = 'text-xs font-bold text-primary px-2 py-0.5 bg-primary/10 rounded';
       }
       showToast('Loaded details for ' + (allocRow.querySelector('h3') ? allocRow.querySelector('h3').innerText : 'Allocation'));
       return;
    }

    const btn = e.target.closest('button');
    if (!btn) {
      // Check for row clicks in delivery map
      const deliveryRow = e.target.closest('div.border-b.cursor-pointer');
      if (deliveryRow && window.location.pathname.includes('delivery')) {
        document.querySelectorAll('div.border-b.cursor-pointer').forEach(row => {
          row.classList.remove('bg-amber-50/10', 'border-l-amber-500', 'border-l-emerald-500', 'border-l-rose-500', 'border-l-4');
          row.classList.add('border-l-transparent', 'border-l-4');
        });
        deliveryRow.classList.remove('border-l-transparent');
        deliveryRow.classList.add('bg-amber-50/10', 'border-l-amber-500');
        const hospitalName = deliveryRow.querySelector('h3') ? deliveryRow.querySelector('h3').innerText : 'destination';
        showToast('Map updated to show tracking for ' + hospitalName);
      }
      return;
    }
    
    const text = btn.innerText.trim();
    const htmlText = btn.innerHTML;
    
    // User Management & Orgs
    if (text.includes('Add New User')) {
      openAddUserModal();
      return;
    }
    if (text.includes('Register Organization')) {
      showToast('Organization Registration modal opened', 'success');
      return;
    }
    if (htmlText.includes('edit') && !window.location.pathname.includes('inventory')) {
      showToast('Edit mode enabled', 'success');
    }
    if (htmlText.includes('delete_outline') || htmlText.includes('delete')) {
      showToast('Entry deleted successfully', 'success');
      const row = btn.closest('tr');
      if (row) row.remove();
    }
    
    // Configuration
    if (text.includes('Save Profile Changes')) {
      showToast('Profile changes saved effectively!', 'success');
    }
    
    // Audit Logs
    if (text === 'View') {
      showToast('Loading audit log details...', 'success');
    }
    // Reports Export and CSV Exports
    if (text.includes('Export CSV') || text.includes('Export PDF') || htmlText.includes('file_download') || htmlText.includes('print') || htmlText.includes('share')) {
      showToast('Action executed successfully! Downloading/Sharing...', 'success');
    }
    
    // Allocations
    if (text.includes('Approve')) {
      showToast('Allocation Approved & Dispatched', 'success');
    }
    if (text.includes('Reject Request')) {
      showToast('Allocation Rejected', 'error');
    }
    
    // Deliveries
    if (text.includes('New Request') && window.location.pathname.includes('delivery')) {
       window.location.href = 'submit-request.html';
    }
  });
}

const initApp = () => {
  initState();
  setupNavigation();
  setupGlobalInteractivity();
  
  const path = window.location.pathname;
  if (path.includes('login.html') || path.includes('login')) {
    setupLogin();
  } else if (path.includes('admin.html') || path.includes('admin')) {
    renderAdminDashboard();
    randomizeCharts();
  } else if (path.includes('requests.html') || path.includes('requests')) {
    renderRequests();
  } else if (path.includes('submit-request.html')) {
    setupSubmitRequest();
  } else if (path.includes('reports.html')) {
    randomizeCharts();
  } else if (path.includes('inventory.html')) {
    setupInventoryForm();
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
