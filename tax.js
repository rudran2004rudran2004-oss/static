// ==================== EMPLOYEE DATA ====================
const employees = [
    { id: 'EMP001', name: 'Aarav Sharma', dept: 'Engineering', regime: 'New', gross: '₹12,00,000', tax: '₹93,600', pf: '₹21,600', status: 'Computed' },
    { id: 'EMP002', name: 'Priya Patel', dept: 'Finance', regime: 'Old', gross: '₹8,50,000', tax: '₹52,500', pf: '₹21,600', status: 'Computed' },
    { id: 'EMP003', name: 'Rahul Verma', dept: 'HR', regime: 'New', gross: '₹15,20,000', tax: '₹1,87,200', pf: '₹21,600', status: 'Pending' },
    { id: 'EMP004', name: 'Sneha Gupta', dept: 'Marketing', regime: 'Old', gross: '₹9,80,000', tax: '₹78,000', pf: '₹21,600', status: 'Computed' },
    { id: 'EMP005', name: 'Vikram Singh', dept: 'Engineering', regime: 'New', gross: '₹22,00,000', tax: '₹3,43,200', pf: '₹21,600', status: 'Flagged' },
    { id: 'EMP006', name: 'Ananya Reddy', dept: 'Finance', regime: 'New', gross: '₹7,20,000', tax: '₹31,200', pf: '₹21,600', status: 'Computed' },
    { id: 'EMP007', name: 'Karthik Nair', dept: 'Engineering', regime: 'Old', gross: '₹18,50,000', tax: '₹2,80,800', pf: '₹21,600', status: 'Computed' },
    { id: 'EMP008', name: 'Divya Iyer', dept: 'HR', regime: 'New', gross: '₹6,50,000', tax: '₹15,600', pf: '₹21,600', status: 'Pending' },
    { id: 'EMP009', name: 'Arjun Menon', dept: 'Marketing', regime: 'Old', gross: '₹11,00,000', tax: '₹1,17,000', pf: '₹21,600', status: 'Flagged' },
    { id: 'EMP010', name: 'Meera Joshi', dept: 'Finance', regime: 'New', gross: '₹14,00,000', tax: '₹1,56,000', pf: '₹21,600', status: 'Computed' },
];

// ==================== DOM READY ====================
document.addEventListener('DOMContentLoaded', function () {
    initNavigation();
    initScrollAnimations();
    renderTable(employees);
    initFilters();
    initDataFlowAnimation();
    initStatCounters();
});

// ==================== NAVIGATION ====================
function initNavigation() {
    const toggle = document.getElementById('navToggle');
    const menu = document.getElementById('navMenu');

    if (toggle && menu) {
        toggle.addEventListener('click', function () {
            menu.classList.toggle('active');
        });

        // Close menu on link click
        document.querySelectorAll('.nav-link').forEach(function (link) {
            link.addEventListener('click', function () {
                menu.classList.remove('active');
            });
        });
    }
}

// ==================== SCROLL ANIMATIONS ====================
function initScrollAnimations() {
    var elements = document.querySelectorAll('.scroll-animate');
    
    // Add hidden class first, then observe
    elements.forEach(function (el) {
        el.classList.add('animate-hidden');
    });

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.remove('animate-hidden');
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.05, rootMargin: '0px 0px 50px 0px' });

    elements.forEach(function (el) {
        observer.observe(el);
    });
    
    // Fallback: make everything visible after 2 seconds
    setTimeout(function() {
        elements.forEach(function(el) {
            el.classList.remove('animate-hidden');
            el.classList.add('visible');
        });
    }, 2000);
}

// ==================== TABLE RENDERING ====================
function renderTable(data) {
    const tbody = document.getElementById('tableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    data.forEach(function (emp) {
        const statusClass =
            emp.status === 'Computed' ? 'status-active' :
            emp.status === 'Pending' ? 'status-pending' :
            'status-leave';

        const row = document.createElement('tr');
        row.innerHTML =
            '<td>' + emp.id + '</td>' +
            '<td>' + emp.name + '</td>' +
            '<td>' + emp.dept + '</td>' +
            '<td>' + emp.regime + '</td>' +
            '<td>' + emp.gross + '</td>' +
            '<td>' + emp.tax + '</td>' +
            '<td>' + emp.pf + '</td>' +
            '<td><span class="status-badge ' + statusClass + '">' + emp.status + '</span></td>';
        tbody.appendChild(row);
    });
}

// ==================== FILTERS ====================
function initFilters() {
    const searchInput = document.getElementById('searchInput');
    const filterStatus = document.getElementById('filterStatus');
    const filterRegime = document.getElementById('filterRegime');

    function applyFilters() {
        const search = (searchInput ? searchInput.value : '').toLowerCase();
        const status = filterStatus ? filterStatus.value : 'all';
        const regime = filterRegime ? filterRegime.value : 'all';

        const filtered = employees.filter(function (emp) {
            const matchSearch =
                emp.name.toLowerCase().includes(search) ||
                emp.id.toLowerCase().includes(search) ||
                emp.dept.toLowerCase().includes(search);
            const matchStatus = status === 'all' || emp.status === status;
            const matchRegime = regime === 'all' || emp.regime === regime;
            return matchSearch && matchStatus && matchRegime;
        });

        renderTable(filtered);
    }

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (filterStatus) filterStatus.addEventListener('change', applyFilters);
    if (filterRegime) filterRegime.addEventListener('change', applyFilters);
}

// ==================== DATA FLOW ANIMATION ====================
function initDataFlowAnimation() {
    const nodes = ['flowInput', 'flowAPI', 'flowProcess', 'flowAI', 'flowStore'];
    const connections = ['conn1', 'conn2', 'conn3', 'conn4'];
    let currentStep = 0;

    function animateStep() {
        // Reset all
        nodes.forEach(function (id) {
            const el = document.getElementById(id);
            if (el) el.classList.remove('active');
        });
        connections.forEach(function (id) {
            const el = document.getElementById(id);
            if (el) el.classList.remove('active');
        });

        // Activate current node
        const nodeEl = document.getElementById(nodes[currentStep]);
        if (nodeEl) nodeEl.classList.add('active');

        // Activate connections up to current
        for (let i = 0; i < currentStep; i++) {
            const connEl = document.getElementById(connections[i]);
            if (connEl) connEl.classList.add('active');
        }

        currentStep = (currentStep + 1) % nodes.length;
    }

    animateStep();
    setInterval(animateStep, 1500);
}

// ==================== STAT COUNTERS ====================
function initStatCounters() {
    const counters = [
        { id: 'empCount', target: 1247, prefix: '', suffix: '', decimals: 0 },
        { id: 'complianceRate', target: 98.2, prefix: '', suffix: '%', decimals: 1 },
        { id: 'taxProcessed', target: 4.2, prefix: '₹', suffix: 'Cr', decimals: 1 },
        { id: 'flaggedCount', target: 23, prefix: '', suffix: '', decimals: 0 },
    ];

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                const config = counters.find(function (c) {
                    return c.id === entry.target.id;
                });
                if (config) {
                    animateCounter(config);
                    observer.unobserve(entry.target);
                }
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(function (c) {
        const el = document.getElementById(c.id);
        if (el) observer.observe(el);
    });
}

function animateCounter(config) {
    const el = document.getElementById(config.id);
    if (!el) return;

    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = eased * config.target;

        let display = '';
        if (config.decimals === 0) {
            display = config.prefix + Math.floor(current).toLocaleString() + config.suffix;
        } else {
            display = config.prefix + current.toFixed(config.decimals) + config.suffix;
        }
        el.textContent = display;

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

// ==================== ENCRYPTION DEMO ====================
function simulateEncrypt() {
    const input = document.getElementById('encryptInput');
    const encOutput = document.getElementById('encryptedOutput');
    const decOutput = document.getElementById('decryptedOutput');

    if (!input || !encOutput || !decOutput) return;

    const value = input.value.trim();
    if (!value) {
        encOutput.textContent = 'Please enter data to encrypt';
        decOutput.textContent = '—';
        return;
    }

    encOutput.textContent = 'Encrypting...';
    encOutput.style.color = '#ff006e';

    setTimeout(function () {
        // Generate fake encrypted string
        const chars = 'abcdef0123456789';
        let encrypted = '';
        for (let i = 0; i < 64; i++) {
            encrypted += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        const formatted = encrypted.match(/.{1,8}/g).join('-');

        encOutput.textContent = formatted;
        encOutput.style.color = '#06ffa5';

        setTimeout(function () {
            decOutput.textContent = value;
            decOutput.style.color = '#00d4ff';
        }, 800);
    }, 1200);
}

// ==================== CONTACT FORM ====================
function submitContact() {
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = 'Sending...';
    btn.style.opacity = '0.7';

    setTimeout(function () {
        btn.textContent = '✅ Message Sent!';
        btn.style.opacity = '1';
        btn.style.background = 'linear-gradient(135deg, #06ffa5, #00d4ff)';

        setTimeout(function () {
            btn.textContent = originalText;
            btn.style.background = '';
        }, 3000);
    }, 1500);
}

// ==================== PIPELINE NODE CLICK (scroll to layer) ====================
document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.pipeline-node').forEach(function (node) {
        node.addEventListener('click', function () {
            const layerNum = this.getAttribute('data-layer');
            const target = document.getElementById('layer' + layerNum);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                target.style.borderColor = 'var(--accent-cyan)';
                target.style.boxShadow = '0 0 40px rgba(0, 212, 255, 0.3)';
                setTimeout(function () {
                    target.style.borderColor = '';
                    target.style.boxShadow = '';
                }, 2000);
            }
        });
    });
});