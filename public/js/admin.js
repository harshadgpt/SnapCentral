document.addEventListener('DOMContentLoaded', async () => {
    // Check Auth
    const res = await fetch('/api/admin/check-auth');
    if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
    }

    // Navigation
    document.querySelectorAll('#adminTabs .nav-link').forEach(link => {
        if (link.id === 'logout-btn') return;
        link.addEventListener('click', (e) => {
            document.querySelectorAll('#adminTabs .nav-link').forEach(l => l.classList.remove('active'));
            e.currentTarget.classList.add('active');

            const target = e.currentTarget.getAttribute('data-target');
            document.querySelectorAll('.content-section').forEach(sec => sec.classList.remove('active'));
            document.getElementById(`section-${target}`).classList.add('active');

            // Reload specific data
            if (target === 'dashboard') loadAnalytics();
            if (target === 'bookings') loadBookings();
            if (target === 'services') loadServices();
            if (target === 'pricing') loadPricing();
            if (target === 'portfolio') loadPortfolio();
            if (target === 'content') { loadContent(); loadSocialLinks(); }
            if (target === 'messages') loadMessages();
            if (target === 'settings') loadSettings();
        });
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', async () => {
        await fetch('/api/admin/logout', { method: 'POST' });
        window.location.href = '/admin/login';
    });

    // Initial Load
    loadAnalytics();
});

async function apiFetch(endpoint, method = 'GET', body = null, isFormData = false) {
    const options = { method };
    if (body) {
        if (isFormData) {
            options.body = body;
        } else {
            options.headers = { 'Content-Type': 'application/json' };
            options.body = JSON.stringify(body);
        }
    }
    const res = await fetch(`/api/admin${endpoint}`, options);
    if (res.status === 401) window.location.href = '/admin/login';
    return await res.json();
}

// Analytics
async function loadAnalytics() {
    const data = await apiFetch('/analytics');
    if (!data.success) return;

    document.getElementById('stats-container').innerHTML = `
        <div class="col-md-3"><div class="card p-4 text-center border-primary bg-dark"><h2 class="text-primary">${data.data.total}</h2><p class="mb-0 text-muted">Total Bookings</p></div></div>
        <div class="col-md-3"><div class="card p-4 text-center border-warning bg-dark"><h2 class="text-warning">${data.data.pending}</h2><p class="mb-0 text-muted">Pending</p></div></div>
        <div class="col-md-3"><div class="card p-4 text-center border-success bg-dark"><h2 class="text-success">${data.data.approved}</h2><p class="mb-0 text-muted">Approved</p></div></div>
        <div class="col-md-3"><div class="card p-4 text-center border-danger bg-dark"><h2 class="text-danger">${data.data.rejected}</h2><p class="mb-0 text-muted">Rejected</p></div></div>
    `;

    document.getElementById('recent-activity-body').innerHTML = data.data.recentActivity.map(b => `
        <tr><td>${b.id}</td><td>${b.name}</td><td><span class="badge ${getBadgeClass(b.status)}">${b.status}</span></td><td>${new Date(b.created_at).toLocaleDateString()}</td></tr>
    `).join('');
}

function getBadgeClass(status) {
    if (status === 'Approved') return 'bg-success';
    if (status === 'Pending') return 'bg-warning text-dark';
    if (status === 'Rejected') return 'bg-danger';
    return 'bg-secondary';
}

// Bookings
async function loadBookings() {
    const data = await apiFetch('/bookings');
    if (!data.success) return;
    document.getElementById('bookings-tbody').innerHTML = data.data.map(b => `
        <tr>
            <td>${b.id}</td><td>${b.service_title || 'N/A'}</td><td>${b.name}<br><small class="text-muted">${b.email} | ${b.phone}</small></td>
            <td>${new Date(b.start_date).toLocaleDateString()} - ${new Date(b.end_date).toLocaleDateString()}<br><small class="text-muted">${b.duration}</small></td>
            <td><span class="badge ${getBadgeClass(b.status)}">${b.status}</span></td>
            <td>
                ${b.status === 'Pending' ? `
                    <button class="btn btn-sm btn-success me-1" onclick="updateBooking('${b.id}', 'Approved')">Approve</button>
                    <button class="btn btn-sm btn-danger" onclick="updateBooking('${b.id}', 'Rejected')">Reject</button>
                ` : `<span class="text-muted fst-italic" style="font-size: 0.85rem;"><i class="bi bi-check-all"></i> Processed</span>`}
            </td>
        </tr>
    `).join('');
}
async function updateBooking(id, status) {
    let reason = null;
    if (status === 'Rejected') {
        reason = prompt("Enter reason for rejection:");
        if (reason === null) return;
    }
    if (!confirm(`Are you sure you want to mark this booking as ${status}? This will send an email to the customer.`)) return;
    const res = await apiFetch(`/bookings/${id}/status`, 'PUT', { status, rejection_reason: reason });
    if (res.success) { alert(res.message); loadBookings(); loadAnalytics(); }
}

// Services
let srvModal;
async function loadServices() {
    if (!srvModal) srvModal = new bootstrap.Modal(document.getElementById('serviceModal'));
    const data = await apiFetch('/services');
    if (!data.success) return;
    document.getElementById('services-tbody').innerHTML = data.data.map(s => `
        <tr>
            <td>${s.title}</td><td><i class="${s.icon}"></i> ${s.icon}</td><td>${s.is_active ? 'Yes' : 'No'}</td>
            <td>
                <button class="btn btn-sm btn-warning me-1" onclick='editService(${JSON.stringify(s).replace(/'/g, "&#39;")})'>Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deleteService(${s.id})">Del</button>
            </td>
        </tr>
    `).join('');
}
function resetForm(formId) {
    document.getElementById(formId).reset(); document.getElementById(formId.replace('Form', '_id') || '').value = '';
    if (formId === 'portfolioForm') document.getElementById('pf_file_group').style.display = 'block';
}
function editService(s) {
    document.getElementById('srv_id').value = s.id;
    document.getElementById('srv_title').value = s.title;
    document.getElementById('srv_desc').value = s.description;
    document.getElementById('srv_icon').value = s.icon;
    document.getElementById('srv_active').checked = s.is_active;
    if (!srvModal) srvModal = new bootstrap.Modal(document.getElementById('serviceModal'));
    srvModal.show();
}
document.getElementById('serviceForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('srv_id').value;
    const body = {
        title: document.getElementById('srv_title').value,
        description: document.getElementById('srv_desc').value,
        icon: document.getElementById('srv_icon').value,
        is_active: document.getElementById('srv_active').checked ? 1 : 0
    };
    const res = await apiFetch(id ? `/services/${id}` : '/services', id ? 'PUT' : 'POST', body);
    if (res.success) { srvModal.hide(); loadServices(); }
});
async function deleteService(id) {
    if (!confirm("Are you sure?")) return;
    await apiFetch(`/services/${id}`, 'DELETE');
    loadServices();
}

// Pricing
let prcModal;
async function loadPricing() {
    if (!prcModal) prcModal = new bootstrap.Modal(document.getElementById('pricingModal'));
    const data = await apiFetch('/pricing');
    if (!data.success) return;
    document.getElementById('pricing-tbody').innerHTML = data.data.map(p => `
        <tr>
            <td>${p.plan_name}</td><td>₹${p.price}</td><td>${p.is_active ? 'Yes' : 'No'}</td>
            <td>
                <button class="btn btn-sm btn-warning me-1" onclick='editPricing(${JSON.stringify(p).replace(/'/g, "&#39;")})'>Edit</button>
                <button class="btn btn-sm btn-danger" onclick="deletePricing(${p.id})">Del</button>
            </td>
        </tr>
    `).join('');
}
function editPricing(p) {
    document.getElementById('prc_id').value = p.id;
    document.getElementById('prc_name').value = p.plan_name;
    document.getElementById('prc_price').value = p.price;
    document.getElementById('prc_features').value = p.features;
    document.getElementById('prc_active').checked = p.is_active;
    if (!prcModal) prcModal = new bootstrap.Modal(document.getElementById('pricingModal'));
    prcModal.show();
}
document.getElementById('pricingForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('prc_id').value;
    const body = {
        plan_name: document.getElementById('prc_name').value,
        price: document.getElementById('prc_price').value,
        features: document.getElementById('prc_features').value,
        is_active: document.getElementById('prc_active').checked ? 1 : 0
    };
    const res = await apiFetch(id ? `/pricing/${id}` : '/pricing', id ? 'PUT' : 'POST', body);
    if (res.success) { prcModal.hide(); loadPricing(); }
});
async function deletePricing(id) {
    if (!confirm("Are you sure?")) return;
    await apiFetch(`/pricing/${id}`, 'DELETE');
    loadPricing();
}

// Portfolio
let pfModal;
async function loadPortfolio() {
    if (!pfModal) pfModal = new bootstrap.Modal(document.getElementById('portfolioModal'));
    const data = await apiFetch('/portfolio');
    if (!data.success) return;
    document.getElementById('admin-portfolio-grid').innerHTML = data.data.map(p => `
        <div class="col-md-4 mb-4">
            <div class="card bg-dark">
                <img src="${p.file_path}" class="card-img-top portfolio-img" style="height:200px; object-fit:cover;">
                <div class="card-body">
                    <h5 class="card-title">${p.title || 'Untitled'}</h5>
                    <p class="mb-1 text-muted">Type: ${p.media_type} | Category: ${p.category || 'None'}</p>
                    <p class="mb-2">Active: ${p.is_active ? 'Yes' : 'No'}</p>
                    <button class="btn btn-sm btn-warning" onclick='editPortfolio(${JSON.stringify(p).replace(/'/g, "&#39;")})'>Edit Info</button>
                    <button class="btn btn-sm btn-danger" onclick="deletePortfolio(${p.id})">Delete</button>
                </div>
            </div>
        </div>
    `).join('');
}
function editPortfolio(p) {
    document.getElementById('pf_id').value = p.id;
    document.getElementById('pf_title').value = p.title;
    document.getElementById('pf_cat').value = p.category;
    document.getElementById('pf_type').value = p.media_type;
    document.getElementById('pf_active').checked = p.is_active;
    document.getElementById('pf_file_group').style.display = 'none'; // File replacement not supported in basic edit
    if (!pfModal) pfModal = new bootstrap.Modal(document.getElementById('portfolioModal'));
    pfModal.show();
}
document.getElementById('portfolioForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('pf_id').value;

    if (id) { // Edit
        const body = {
            title: document.getElementById('pf_title').value,
            category: document.getElementById('pf_cat').value,
            is_active: document.getElementById('pf_active').checked ? 1 : 0
        };
        const res = await apiFetch(`/portfolio/${id}`, 'PUT', body);
        if (res.success) { pfModal.hide(); loadPortfolio(); }
    } else { // Create
        const formData = new FormData();
        formData.append('title', document.getElementById('pf_title').value);
        formData.append('media_type', document.getElementById('pf_type').value);
        formData.append('category', document.getElementById('pf_cat').value);
        formData.append('is_active', document.getElementById('pf_active').checked ? 1 : 0);
        formData.append('media', document.getElementById('pf_file').files[0]);

        const res = await apiFetch('/portfolio', 'POST', formData, true);
        if (res.success) { pfModal.hide(); loadPortfolio(); } else { alert(res.message); }
    }
});
async function deletePortfolio(id) {
    if (!confirm("Are you sure?")) return;
    await apiFetch(`/portfolio/${id}`, 'DELETE');
    loadPortfolio();
}

async function handleCMSUpload(input, targetInputId) {
    alert("Upload started for: " + targetInputId);
    const file = input.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    const btn = input.nextElementSibling;
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Uploading...';
    btn.disabled = true;

    try {
        const res = await apiFetch('/upload-cms-asset', 'POST', formData, true);
        console.log('Upload response:', res);
        if (res.success) {
            document.getElementById(targetInputId).value = res.filePath;
            btn.innerHTML = '✅ Done';
            alert("Upload Success! Path: " + res.filePath);
            // Preview it on the spot
            if (targetInputId === 'hero_bg_input') {
                const hero = document.getElementById('hero-section');
                if (hero) hero.style.backgroundImage = `url('${res.filePath}')`;
            }
        } else {
            alert("Upload failed: " + res.message);
            btn.innerHTML = originalText;
        }
    } catch (err) {
        console.error(err);
        alert("Fetch Error: " + err.message);
        btn.innerHTML = originalText;
    } finally {
        btn.disabled = false;
        setTimeout(() => { btn.innerHTML = originalText; }, 2000);
    }
}

// Content Manager
async function loadContent() {
    const data = await apiFetch('/site-content');
    if (!data.success) return;
    const cMap = {}; data.data.forEach(c => cMap[c.content_key] = c.content_value);

    document.querySelectorAll('#cmsForm [name]').forEach(el => {
        if (cMap[el.name]) el.value = cMap[el.name];
    });
}
document.getElementById('cmsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const arr = [];
    document.querySelectorAll('#cmsForm [name]').forEach(el => {
        arr.push({ content_key: el.name, content_value: el.value });
    });
    const res = await apiFetch('/site-content', 'PUT', arr);
    if (res.success) alert("Content updated successfully");
});

// Messages
async function loadMessages() {
    const data = await apiFetch('/messages');
    if (!data.success) return;
    document.getElementById('messages-tbody').innerHTML = data.data.map(m => `
        <tr class="${m.status === 'Unread' ? 'fw-bold' : ''}">
            <td>${new Date(m.created_at).toLocaleDateString()}</td>
            <td>${m.name}</td><td>${m.email}</td><td>${m.message}</td>
            <td><span class="badge ${m.status === 'Unread' ? 'bg-danger' : 'bg-success'}">${m.status}</span></td>
            <td>${m.status === 'Unread' ? `<button class="btn btn-sm btn-outline-light" onclick="markMessageResolved(${m.id})">Mark Resolved</button>` : ''}</td>
        </tr>
    `).join('');
}
async function markMessageResolved(id) {
    const res = await apiFetch(`/messages/${id}`, 'PUT', { status: 'Resolved' });
    if (res.success) loadMessages();
}

// Settings
async function loadSettings() {
    const data = await apiFetch('/settings');
    if (!data.success) return;
    const sMap = {}; data.data.forEach(s => sMap[s.setting_key] = s.setting_value);

    document.querySelectorAll('#settingsForm [name]').forEach(el => {
        if (sMap[el.name]) el.value = sMap[el.name];
    });
    document.querySelector('#settingsForm [name="admin_password"]').value = ''; // Don't show password hash
}
document.getElementById('settingsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const arr = [];
    document.querySelectorAll('#settingsForm [name]').forEach(el => {
        if (el.name === 'admin_password' && !el.value) return; // Ignore empty password edit
        arr.push({ setting_key: el.name, setting_value: el.value });
    });
    const res = await apiFetch('/settings', 'PUT', arr);
    if (res.success) alert("Settings updated successfully");
});

// --- ADDITIONAL SOCIALS ---
let socialModal;
async function loadSocialLinks() {
    try {
        if (!socialModal) socialModal = new bootstrap.Modal(document.getElementById('socialModal'));
        const data = await apiFetch('/social-links');
        console.log('Social Links Data:', data);
        if (!data.success) {
            console.error('Failed to load socials:', data.message);
            return;
        }
        const tbody = document.getElementById('social-links-tbody');
        if (!data.data || data.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted p-3">No additional social links found. Click + Social to add more.</td></tr>';
            return;
        }
        tbody.innerHTML = data.data.map(sl => `
            <tr>
                <td>${sl.platform}</td>
                <td><i class="bi ${sl.icon_class}"></i></td>
                <td><small class="text-muted text-truncate d-inline-block" style="max-width: 150px;">${sl.url}</small></td>
                <td class="text-end">
                    <button type="button" class="btn btn-sm btn-link text-warning p-0 me-2" onclick='editSocial(${JSON.stringify(sl).replace(/'/g,"&quot;")})'><i class="bi bi-pencil"></i></button>
                    <button type="button" class="btn btn-sm btn-link text-danger p-0" onclick="deleteSocial(${sl.id})"><i class="bi bi-trash"></i></button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('loadSocialLinks error:', err);
    }
}
function resetSocialForm() {
    document.getElementById('socialForm').reset();
    document.getElementById('social_id').value = '';
}
function editSocial(sl) {
    document.getElementById('social_id').value = sl.id;
    document.getElementById('social_platform').value = sl.platform;
    document.getElementById('social_icon').value = sl.icon_class;
    document.getElementById('social_url').value = sl.url;
    document.getElementById('social_active').checked = sl.is_active;
    if (!socialModal) socialModal = new bootstrap.Modal(document.getElementById('socialModal'));
    socialModal.show();
}
document.getElementById('socialForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('social_id').value;
    const body = {
        platform: document.getElementById('social_platform').value,
        icon_class: document.getElementById('social_icon').value,
        url: document.getElementById('social_url').value,
        is_active: document.getElementById('social_active').checked ? 1 : 0
    };
    try {
        const res = await apiFetch(id ? `/social-links/${id}` : '/social-links', id ? 'PUT' : 'POST', body);
        if (res.success) {
            socialModal.hide();
            await loadSocialLinks();
        } else {
            alert("Error saving social link: " + res.message);
        }
    } catch (err) {
        alert("An error occurred. Check browser console.");
        console.error('socialForm submit error:', err);
    }
});
async function deleteSocial(id) {
    if (!confirm("Remove this social link?")) return;
    try {
        const res = await apiFetch(`/social-links/${id}`, 'DELETE');
        if (res.success) loadSocialLinks();
        else alert("Error deleting social: " + res.message);
    } catch (err) {
        console.error('deleteSocial error:', err);
    }
}
