document.addEventListener('DOMContentLoaded', () => {
    loadSiteContent();
    if (document.getElementById('services-container')) loadServices();
    if (document.getElementById('portfolio-container')) loadPortfolio();
    if (document.getElementById('pricing-container')) loadPricing();
    if (document.getElementById('service-select')) loadServicesDropdown();

    // Status Page logic
    const statusForm = document.getElementById('status-form');
    if (statusForm) {
        statusForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('booking_id').value;
            window.location.href = `/status?id=${id}`;
        });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const bId = urlParams.get('id');
    if (bId && document.getElementById('status-result')) {
        checkBookingStatus(bId);
    }
});

async function apiFetch(endpoint) {
    const res = await fetch(endpoint);
    const json = await res.json();
    return json.success ? json.data : null;
}

async function loadSiteContent() {
    const data = await apiFetch('/api/site-content');
    if (!data) return;

    document.querySelectorAll('[data-cms]').forEach(el => {
        const key = el.getAttribute('data-cms');
        if (data[key]) {
            if (el.tagName === 'IMG') el.src = data[key];
            else el.innerHTML = data[key].replace(/\n/g, '<br>');
        }
    });

    document.querySelectorAll('[data-cms-href]').forEach(el => {
        const key = el.getAttribute('data-cms-href');
        if (data[key]) el.href = data[key];
    });

    const heroSec = document.getElementById('hero-section');
    if (heroSec && data.hero_bg) {
        heroSec.style.backgroundImage = `url('${data.hero_bg}')`;
    }
    loadSocialLinks();
}

async function loadSocialLinks() {
    const container = document.getElementById('social-links-footer');
    if (!container) return;
    const res = await apiFetch('/api/social-links');
    if (!res) return;
    container.innerHTML = res.map(sl => `
        <a href="${sl.url}" class="social-circle" title="${sl.platform}" target="_blank">
            <i class="bi ${sl.icon_class} fs-5"></i>
        </a>
    `).join('');
}

async function loadServices() {
    const container = document.getElementById('services-container');
    const services = await apiFetch('/api/services');
    if (!services || services.length === 0) {
        container.innerHTML = '<p class="text-center text-muted fs-4">No services available.</p>';
        return;
    }
    container.innerHTML = services.map((s, i) => `
        <div class="col-lg-4 col-md-6" data-aos="fade-up" data-aos-delay="${i * 100}">
            <div class="card h-100 p-5 text-start position-relative overflow-hidden border-0 shadow-sm rounded-4" 
                 style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05) !important; transition: all 0.5s ease; cursor: pointer;"
                 onmouseover="this.style.transform='translateY(-15px)'; this.style.background='rgba(255,255,255,0.05)'; this.style.borderColor='rgba(212, 175, 55, 0.3) !important'; this.style.boxShadow='0 20px 40px rgba(0,0,0,0.5)'; this.querySelector('.s-border').style.transform='scaleX(1)'; this.querySelector('.s-glow').style.opacity='1'; this.querySelector('.s-arrow').style.opacity='1'; this.querySelector('.s-arrow').style.transform='translateX(0)';"
                 onmouseout="this.style.transform='translateY(0)'; this.style.background='rgba(255,255,255,0.02)'; this.style.borderColor='rgba(255,255,255,0.05) !important'; this.style.boxShadow='none'; this.querySelector('.s-border').style.transform='scaleX(0)'; this.querySelector('.s-glow').style.opacity='0'; this.querySelector('.s-arrow').style.opacity='0'; this.querySelector('.s-arrow').style.transform='translateX(-15px)';">
                
                <!-- Animated Top Border -->
                <div class="position-absolute top-0 start-0 w-100 s-border" style="height: 4px; background: var(--accent); transform: scaleX(0); transform-origin: left; transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);"></div>
                
                <!-- Glowing Orb in corner -->
                <div class="position-absolute top-0 end-0 rounded-circle opacity-0 s-glow" style="width: 150px; height: 150px; background: radial-gradient(circle, rgba(212, 175, 55, 0.15) 0%, transparent 70%); transform: translate(30%, -30%); transition: opacity 0.5s;"></div>

                <!-- Ghost Background Number -->
                <h1 class="position-absolute fw-bolder" style="font-size: 8rem; right: -15px; bottom: -30px; opacity: 0.02; line-height: 1; z-index: 0; pointer-events: none;">0${i + 1}</h1>
                
                <div class="position-relative z-1 d-flex flex-column h-100">
                    <!-- Icon Hexagon / Square -->
                    <div class="mb-4">
                        <div class="d-inline-flex align-items-center justify-content-center rounded-3 bg-dark border border-secondary" style="width: 70px; height: 70px; box-shadow: 0 10px 20px rgba(0,0,0,0.5);">
                            <i class="${s.icon} fs-2 text-accent"></i>
                        </div>
                    </div>
                    
                    <h3 class="fw-bold mb-3 text-white" style="letter-spacing: 1px;">${s.title}</h3>
                    <p class="text-muted lh-lg flex-grow-1" style="font-size: 1.05rem;">${s.description}</p>
                    
                    <!-- Animated Explore Arrow -->
                    <div class="mt-4 s-arrow d-flex align-items-center text-accent" style="opacity: 0; transform: translateX(-15px); transition: all 0.4s ease;">
                        <span class="text-uppercase fw-bold me-2" style="font-size: 0.8rem; letter-spacing: 2px;">Learn More</span>
                        <i class="bi bi-arrow-right fs-5"></i>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
    if (window.AOS) AOS.refresh();
}

async function loadPricing() {
    const container = document.getElementById('pricing-container');
    const pricing = await apiFetch('/api/pricing');
    if (!pricing || pricing.length === 0) {
        container.innerHTML = '<p class="text-center text-muted fs-4">No pricing plans available.</p>';
        return;
    }
    container.innerHTML = pricing.map((p, i) => `
        <div class="col-lg-4 col-md-6 mb-4" data-aos="fade-up" data-aos-delay="${i * 100}">
            <div class="pricing-card rounded-5 p-5 text-center h-100 position-relative overflow-hidden flex-column d-flex shadow-lg" 
                 style="background: rgba(15, 15, 18, 0.85); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.05);">
                
                <!-- Abstract Glow -->
                <div class="position-absolute w-100 h-50 top-0 start-0 opacity-25" style="background: radial-gradient(circle at top center, rgba(212, 175, 55, 0.15) 0%, transparent 70%); pointer-events: none;"></div>
                
                <h6 class="text-uppercase fw-bold text-muted mb-2 tracking-wider" style="letter-spacing: 3px; font-size: 0.85rem;">PLAN</h6>
                <h3 class="fw-bold mb-4 position-relative z-1 text-white">${p.plan_name}</h3>
                
                <div class="position-relative z-1 mb-5 pb-4 border-bottom border-light border-opacity-10">
                    <h2 class="display-3 fw-bold m-0" style="color: var(--accent); text-shadow: 0 0 20px rgba(212, 175, 55, 0.1);">
                        <span class="fs-4 text-muted align-top me-1">₹</span>${p.price}
                    </h2>
                </div>
                
                <ul class="list-unstyled text-start mb-5 flex-grow-1 position-relative z-1 lh-lg">
                    ${p.features.split(',').map(f => `
                        <li class="mb-3 d-flex align-items-start">
                            <div class="rounded-circle d-flex align-items-center justify-content-center me-3 mt-1" style="width: 20px; height: 20px; background: rgba(212, 175, 55, 0.05); border: 1px solid rgba(212, 175, 55, 0.2);">
                                <i class="bi bi-check text-accent" style="font-size: 1.1rem;"></i>
                            </div>
                            <span class="text-white-50 fs-6">${f.trim()}</span>
                        </li>
                    `).join('')}
                </ul>
                
                <a href="/booking?service_id=${p.id}" class="btn outline-glow-btn mt-auto w-100 position-relative z-1 py-3 rounded-pill fw-bold text-uppercase" style="letter-spacing: 2px;">
                    Select Plan <i class="bi bi-arrow-right ms-2 transition-transform"></i>
                </a>
            </div>
        </div>
    `).join('');

    if (!document.getElementById('pricing-glass-style')) {
        const style = document.createElement('style');
        style.id = 'pricing-glass-style';
        style.textContent = `
            .pricing-card {
                transition: all 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
            }
            .pricing-card:hover {
                transform: translateY(-15px);
                background: rgba(255,255,255,0.03) !important;
                border: 1px solid rgba(212, 175, 55, 0.4) !important;
                box-shadow: 0 20px 40px rgba(0,0,0,0.6) !important;
            }
            .outline-glow-btn {
                border: 1px solid rgba(255,255,255,0.2);
                color: white;
                transition: all 0.4s ease;
            }
            .pricing-card:hover .outline-glow-btn {
                background: var(--accent);
                color: #000;
                border-color: var(--accent);
                box-shadow: 0 0 20px rgba(212, 175, 55, 0.3);
            }
        `;
        document.head.appendChild(style);
    }

    if (window.AOS) AOS.refresh();
}

async function loadPortfolio(filterCategory = 'All') {
    const container = document.getElementById('portfolio-container');
    const portfolio = await apiFetch('/api/portfolio');
    if (!portfolio || portfolio.length === 0) {
        container.innerHTML = '<p class="text-center text-muted fs-4">Portfolio is empty.</p>';
        return;
    }

    const isGallery = window.location.pathname.toLowerCase().includes('gallery');

    // Filter the list if a category is specified
    let displayList = isGallery ? portfolio : portfolio.slice(0, 6);
    if (filterCategory !== 'All') {
        displayList = portfolio.filter(p => p.category === filterCategory);
    }

    // SPECIAL: For the Home Page Marquee, we duplicate the list to make it infinite
    if (!isGallery) {
        displayList = [...displayList, ...displayList];
    }

    // SPECIAL: For the Home Page Marquee, we duplicate the list to make it infinite
    if (!isGallery) {
        displayList = [...displayList, ...displayList];
    }

    // Animation for filtering: fade out first
    container.style.opacity = '0.5';
    container.style.transform = 'translateY(10px)';

    setTimeout(() => {
        container.innerHTML = displayList.map((p, i) => {
            // Home page uses a horizontal marquee, so cards need specific horizontal spacing and fixed width
            const wrapperClass = isGallery ? 'col-lg-4 col-md-6 mb-5' : 'mx-4 flex-shrink-0';
            const cardWidth = isGallery ? 'auto' : '450px';

            return `
            <div class="${wrapperClass}" data-aos="fade-up" data-aos-delay="${i * 50}" style="width: ${cardWidth};">
                <div class="portfolio-art-card position-relative shadow-lg border-0" 
                     style="cursor: pointer; border-radius: 1.5rem; overflow: hidden; transition: all 0.7s cubic-bezier(0.19, 1, 0.22, 1); height: 500px;"
                     onclick="openPortfolioModal('${p.file_path}', '${(p.title || 'Untitled').replace(/'/g, "\\'")}', '${(p.category || 'Featured').replace(/'/g, "\\'")}')"
                     onmouseover="this.querySelector('.art-overlay').style.opacity='1'; this.querySelector('.art-img').style.transform='scale(1.08) rotate(-1deg)'; this.querySelector('.light-leak').style.opacity='0.5';"
                     onmouseout="this.querySelector('.art-overlay').style.opacity='0'; this.querySelector('.art-img').style.transform='scale(1) rotate(0)'; this.querySelector('.light-leak').style.opacity='0';">
                     
                    <!-- Project Image -->
                    <img src="${p.file_path}" alt="${p.title}" class="art-img position-absolute top-0 start-0 w-100 h-100" style="object-fit: cover; transition: transform 2.5s cubic-bezier(0.19, 1, 0.22, 1); filter: brightness(0.9);">
                    
                    <!-- Cinematic Light Leak -->
                    <div class="light-leak position-absolute top-0 start-0 w-100 h-100" style="background: radial-gradient(circle at top left, var(--accent) -50%, transparent 60%); opacity: 0; transition: opacity 1.5s ease; mix-blend-mode: screen; pointer-events: none;"></div>

                    <!-- Vignette Overlay -->
                    <div class="art-overlay position-absolute top-0 start-0 w-100 h-100" style="background: linear-gradient(to top, rgba(9, 9, 11, 0.95), transparent 50%); opacity: 0; transition: opacity 0.8s ease; pointer-events: none;"></div>
                    
                    <!-- Top Ribbon Metadata -->
                    <div class="position-absolute top-0 start-0 w-100 p-4 d-flex justify-content-between align-items-center z-2">
                        <div class="px-2 py-1 rounded-1" style="background: rgba(0,0,0,0.6); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.1);">
                            <span class="text-white font-monospace fw-bold" style="font-size: 0.65rem; letter-spacing: 2px;">SH-${p.id || 'XX'}</span>
                        </div>
                        <div class="font-monospace text-white-50" style="font-size: 0.65rem; letter-spacing: 2px;">©2026-SC</div>
                    </div>

                    <!-- Bottom Content Reveal -->
                    <div class="position-absolute bottom-0 start-0 w-100 p-5 z-2">
                        <span class="text-accent text-uppercase fw-bold mb-2 d-block" style="font-size: 0.75rem; letter-spacing: 6px; text-shadow: 0 0 10px rgba(212, 175, 55, 0.3);">${p.category || 'WORK'}</span>
                        <h3 class="text-white fw-bold mb-0" style="font-family: 'Playfair Display', serif; font-size: 1.8rem; letter-spacing: -0.5px;">${p.title || 'Untitled'}</h3>
                    </div>
                </div>
            </div>
            `;
        }).join('');

        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';

        if (window.AOS) AOS.refresh();
        if (isGallery && filterCategory === 'All') loadCategoryFilters(portfolio);
    }, 300);
}

async function loadCategoryFilters(portfolio) {
    const filterContainer = document.getElementById('category-filters');
    if (!filterContainer) return;

    const categories = ['All', ...new Set(portfolio.map(p => p.category).filter(c => c))];

    // Only rebuild if there's more than just 'All'
    if (categories.length <= 1) return;

    filterContainer.innerHTML = categories.map(cat => `
        <button class="filter-btn ${cat === 'All' ? 'active' : ''}" 
                onclick="filterGallery('${cat}')">${cat === 'All' ? 'All Works' : cat}</button>
    `).join('');
}

// Ensure the modal can be triggered globally
window.openPortfolioModal = function (src, title, category) {
    document.getElementById('modalImage').src = src;
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalCategory').textContent = category;

    if (window.bootstrap) {
        const modal = new bootstrap.Modal(document.getElementById('portfolioModal'));
        modal.show();
    }
};

async function loadServicesDropdown() {
    const select = document.getElementById('service-select');
    const services = await apiFetch('/api/services');
    if (!services) return;
    services.forEach(s => {
        const opt = document.createElement('option');
        opt.value = s.id;
        opt.textContent = s.title;
        select.appendChild(opt);
    });

    const urlParams = new URLSearchParams(window.location.search);
    const sId = urlParams.get('service_id');
    if (sId) select.value = sId;
}

const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value,
            message: document.getElementById('message').value
        };
        const res = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const json = await res.json();
        alert(json.message);
        if (json.success) contactForm.reset();
    });
}

const bookingForm = document.getElementById('booking-form');
if (bookingForm) {
    const startInput = document.getElementById('start_date');
    const endInput = document.getElementById('end_date');
    const daysInput = document.getElementById('b_days');

    // Disable past dates
    const todayStr = new Date().toISOString().split('T')[0];
    startInput.min = todayStr;

    // Auto compute end date
    const computeEndDate = () => {
        if (startInput.value && daysInput.value) {
            const date = new Date(startInput.value);
            const days = parseInt(daysInput.value) || 1;
            date.setDate(date.getDate() + (days - 1));
            endInput.value = date.toISOString().split('T')[0];
        }
    };
    startInput.addEventListener('change', computeEndDate);
    daysInput.addEventListener('input', computeEndDate);

    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const startDate = new Date(startInput.value);
        const endDate = new Date(endInput.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (startDate < today) return alert("Start date cannot be in the past.");
        if (endDate < startDate) return alert("End date must be after start date.");

        const btn = bookingForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Submitting...';

        const data = {
            service_id: document.getElementById('service-select').value,
            name: document.getElementById('b_name').value,
            email: document.getElementById('b_email').value,
            phone: document.getElementById('b_phone').value,
            start_date: document.getElementById('start_date').value,
            end_date: document.getElementById('end_date').value,
            duration: document.getElementById('b_duration').value,
            details: document.getElementById('b_details').value
        };

        try {
            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const json = await res.json();
            if (json.success) {
                alert('Booking submitted successfully! Your booking ID is: ' + json.booking_id);
                window.location.href = `/status?id=${json.booking_id}`;
            } else {
                alert('Error: ' + json.message);
            }
        } finally {
            btn.disabled = false;
            btn.textContent = 'Submit Booking';
        }
    });
}

async function checkBookingStatus(id) {
    const resultDiv = document.getElementById('status-result');
    resultDiv.innerHTML = '<div class="spinner-border text-accent mt-4" role="status"></div>';

    const res = await fetch(`/api/bookings/${id}`);
    const json = await res.json();

    if (!json.success) {
        resultDiv.innerHTML = `<div class="card p-4 mt-5 bg-danger bg-opacity-10 border border-danger text-danger rounded-4"><i class="bi bi-exclamation-triangle-fill fs-3 mb-2"></i><br>${json.message}</div>`;
        return;
    }

    const b = json.data;
    let badgeClass = 'bg-secondary';
    let iconClass = 'bi-clock-history';

    if (b.status === 'Approved') { badgeClass = 'bg-success'; iconClass = 'bi-check-circle-fill'; }
    if (b.status === 'Rejected') { badgeClass = 'bg-danger'; iconClass = 'bi-x-circle-fill'; }
    if (b.status === 'Pending') { badgeClass = 'bg-warning text-dark'; }

    resultDiv.innerHTML = `
        <div class="result-glass mt-5 p-5 text-start position-relative overflow-hidden" data-aos="fade-up" 
             style="background: rgba(255,255,255,0.02); backdrop-filter: blur(40px); border: 1px solid rgba(255,255,255,0.08); border-radius: 24px; box-shadow: 0 40px 100px rgba(0,0,0,0.6);">
            
            <div class="d-flex justify-content-between align-items-start mb-5">
                <div>
                    <h6 class="text-accent text-uppercase fw-bold mb-2" style="letter-spacing: 3px; font-size: 0.75rem;">Verified Booking</h6>
                    <h3 class="text-white fw-bold m-0" style="font-family: 'Playfair Display', serif; font-size: 2rem;">Order Reference <span class="text-accent">#${b.id}</span></h3>
                </div>
                <div class="status-indicator d-flex align-items-center justify-content-center" style="width: 80px; height: 80px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 50%;">
                    <i class="bi bi-check2-circle text-white fs-1 shadow-glow" style="filter: drop-shadow(0 0 10px rgba(255,255,255,0.2));"></i>
                </div>
            </div>

            <div class="row g-5 mb-5 pb-4 border-bottom border-white border-opacity-10">
                <div class="col-md-6">
                    <label class="text-accent text-uppercase fw-bold mb-2 d-block" style="letter-spacing: 2px; font-size: 0.7rem; opacity: 0.7;">Service Tier</label>
                    <p class="text-white fs-4 fw-light m-0">${b.service_title || 'N/A'}</p>
                </div>
                <div class="col-md-6">
                    <label class="text-accent text-uppercase fw-bold mb-2 d-block" style="letter-spacing: 2px; font-size: 0.7rem; opacity: 0.7;">Client Assignment</label>
                    <p class="text-white fs-4 fw-light m-0">${b.name}</p>
                </div>
                <div class="col-md-6">
                    <label class="text-accent text-uppercase fw-bold mb-2 d-block" style="letter-spacing: 2px; font-size: 0.7rem; opacity: 0.7;">Production Window</label>
                    <p class="text-white fs-5 fw-light m-0 font-monospace">${new Date(b.start_date).toLocaleDateString()} &mdash; ${new Date(b.end_date).toLocaleDateString()}</p>
                </div>
                <div class="col-md-6">
                    <label class="text-accent text-uppercase fw-bold mb-2 d-block" style="letter-spacing: 2px; font-size: 0.7rem; opacity: 0.7;">Current Status</label>
                    <div class="d-inline-flex align-items-center px-4 py-2 rounded-pill" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1);">
                        <div class="rounded-circle me-3 ${badgeClass}" style="width: 8px; height: 8px; box-shadow: 0 0 8px currentColor;"></div>
                        <span class="text-white text-uppercase fw-bold" style="font-size: 0.8rem; letter-spacing: 2px;">${b.status}</span>
                    </div>
                </div>
            </div>

            ${b.status === 'Rejected' ? `
            <div class="mt-4 p-4 rounded-4" style="background: rgba(220, 53, 69, 0.05); border: 1px solid rgba(220, 53, 69, 0.2);">
                <p class="text-danger fw-bold mb-2 text-uppercase fs-7" style="letter-spacing: 2px;">Update Notice:</p>
                <p class="text-white-50 m-0 fw-light">${b.rejection_reason || 'Please contact studio support for further clarification.'}</p>
            </div>` : ''}

            <div class="d-flex justify-content-between align-items-center mt-4 opacity-40">
                <span class="font-monospace text-uppercase small" style="letter-spacing: 2px;">SnapCentral Digital Record</span>
                <i class="bi bi-shield-lock"></i>
            </div>
        </div>
    `;
}
