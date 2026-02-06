// ==============================================
// SMART FARMER BURUNDI - COMPLETE APPLICATION
// ==============================================

// ===== GLOBAL STATE =====
const AppState = {
    user: null,
    isLoggedIn: false,
    currentSection: 'home',
    cropPredictions: [],
    marketplaceItems: [],
    conversations: [],
    notifications: [],
    adminMode: false,
    currentConversationId: null
};

// ===== LOCAL STORAGE KEYS =====
const STORAGE_KEYS = {
    USER: 'smartFarmer_user',
    PREDICTIONS: 'smartFarmer_predictions',
    MARKETPLACE: 'smartFarmer_marketplace',
    CONVERSATIONS: 'smartFarmer_conversations'
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initializing Smart Farmer Burundi...');
    
    // Hide loading screen after 1.5 seconds
    setTimeout(() => {
        const loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.classList.add('fade-out');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
    }, 1500);
    
    // Load saved state
    loadSavedState();
    
    // Initialize all components
    initializeNavigation();
    initializeEventListeners();
    initializeCropDetection();
    initializeMarketplace();
    initializeChat();
    initializeModals();
    
    // Check URL parameters for demo/admin mode
    checkUrlParameters();
    
    // Start counter animations
    startCounters();
    
    console.log('✅ Application initialized successfully');
});

// ===== STATE MANAGEMENT =====
function loadSavedState() {
    // Load user
    const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
    if (savedUser) {
        try {
            AppState.user = JSON.parse(savedUser);
            AppState.isLoggedIn = true;
        } catch (e) {
            console.error('Error parsing user data:', e);
        }
    }
    
    // Load predictions
    const savedPredictions = localStorage.getItem(STORAGE_KEYS.PREDICTIONS);
    if (savedPredictions) {
        try {
            AppState.cropPredictions = JSON.parse(savedPredictions);
        } catch (e) {
            console.error('Error parsing predictions:', e);
        }
    }
    
    // Load marketplace items
    const savedMarketplace = localStorage.getItem(STORAGE_KEYS.MARKETPLACE);
    if (savedMarketplace) {
        try {
            AppState.marketplaceItems = JSON.parse(savedMarketplace);
        } catch (e) {
            console.error('Error parsing marketplace:', e);
        }
    }
    
    // Load conversations
    const savedConversations = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
    if (savedConversations) {
        try {
            AppState.conversations = JSON.parse(savedConversations);
        } catch (e) {
            console.error('Error parsing conversations:', e);
        }
    }
    
    // Initialize with sample data if empty
    if (AppState.marketplaceItems.length === 0) {
        initializeSampleMarketplace();
    }
    
    if (AppState.conversations.length === 0) {
        initializeSampleConversations();
    }
}

function saveState() {
    if (AppState.user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(AppState.user));
    }
    
    localStorage.setItem(STORAGE_KEYS.PREDICTIONS, JSON.stringify(AppState.cropPredictions));
    localStorage.setItem(STORAGE_KEYS.MARKETPLACE, JSON.stringify(AppState.marketplaceItems));
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(AppState.conversations));
}

// ===== NAVIGATION =====
function initializeNavigation() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }
    
    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                // Close mobile menu if open
                if (navLinks) {
                    navLinks.classList.remove('active');
                }
                
                // Scroll to target
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetElement.offsetTop - navHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Update active nav link
                updateActiveNavLink(targetId);
            }
        });
    });
    
    // Update active nav link on scroll
    window.addEventListener('scroll', debounce(updateActiveNavLinkOnScroll, 100));
}

function updateActiveNavLink(targetId) {
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === targetId) {
            link.classList.add('active');
        }
    });
}

function updateActiveNavLinkOnScroll() {
    const sections = document.querySelectorAll('section[id]');
    const navHeight = document.querySelector('.navbar').offsetHeight;
    let currentSectionId = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - navHeight - 100;
        const sectionHeight = section.clientHeight;
        
        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            currentSectionId = '#' + section.id;
        }
    });
    
    if (currentSectionId) {
        updateActiveNavLink(currentSectionId);
    }
}

// ===== EVENT LISTENERS =====
function initializeEventListeners() {
    // Hero buttons
    const getStartedBtn = document.getElementById('getStartedBtn');
    const watchDemoBtn = document.getElementById('watchDemoBtn');
    
    if (getStartedBtn) {
        getStartedBtn.addEventListener('click', () => {
            if (AppState.isLoggedIn) {
                scrollToSection('detection');
            } else {
                showModal('register');
            }
        });
    }
    
    if (watchDemoBtn) {
        watchDemoBtn.addEventListener('click', showDemo);
    }
    
    // Auth buttons
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    
    if (loginBtn) {
        loginBtn.addEventListener('click', () => showModal('login'));
    }
    
    if (registerBtn) {
        registerBtn.addEventListener('click', () => showModal('register'));
    }
}

// ===== MODALS =====
function initializeModals() {
    const modals = document.querySelectorAll('.modal');
    const closeButtons = document.querySelectorAll('.close');
    
    // Close modal when clicking X
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            modals.forEach(modal => {
                modal.style.display = 'none';
            });
            document.body.style.overflow = 'auto';
        });
    });
    
    // Close modal when clicking outside
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        });
    });
    
    // Switch between login and register modals
    const switchToRegister = document.getElementById('switchToRegister');
    const switchToLogin = document.getElementById('switchToLogin');
    
    if (switchToRegister) {
        switchToRegister.addEventListener('click', (e) => {
            e.preventDefault();
            closeAllModals();
            showModal('register');
        });
    }
    
    if (switchToLogin) {
        switchToLogin.addEventListener('click', (e) => {
            e.preventDefault();
            closeAllModals();
            showModal('login');
        });
    }
    
    // Form submissions
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const sellForm = document.getElementById('sellForm');
    const contactForm = document.getElementById('contactForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    if (sellForm) {
        sellForm.addEventListener('submit', handleSellForm);
    }
    
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }
}

function showModal(modalId) {
    const modal = document.getElementById(modalId + 'Modal');
    if (modal) {
        closeAllModals();
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
    document.body.style.overflow = 'auto';
}

// ===== AUTHENTICATION =====
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<div class="loading-spinner" style="width: 20px; height: 20px;"></div> Logging in...';
    submitBtn.disabled = true;
    
    try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Mock user data
        let user;
        if (email === 'admin@smartfarmer.bi' && password === 'admin123') {
            user = {
                id: 1000,
                name: 'Admin User',
                email: 'admin@smartfarmer.bi',
                phone: '+257123456789',
                role: 'admin',
                location: 'Bujumbura',
                joinDate: new Date().toISOString()
            };
        } else if (email === 'demo@smartfarmer.bi' && password === 'demo123') {
            user = {
                id: 999,
                name: 'Demo Farmer',
                email: 'demo@smartfarmer.bi',
                phone: '+257987654321',
                role: 'farmer',
                location: 'Gitega',
                farmSize: 2.5,
                primaryCrops: ['maize', 'beans'],
                joinDate: new Date().toISOString()
            };
        } else {
            // Create mock user based on input
            user = {
                id: Date.now(),
                name: email.split('@')[0],
                email: email,
                phone: '+257' + Math.floor(Math.random() * 1000000000),
                role: 'farmer',
                location: 'Burundi',
                farmSize: Math.random() * 5 + 1,
                primaryCrops: ['maize', 'beans', 'rice'],
                joinDate: new Date().toISOString()
            };
        }
        
        // Update app state
        AppState.user = user;
        AppState.isLoggedIn = true;
        
        // Save to localStorage
        saveState();
        
        // Update UI
        updateAuthUI();
        
        // Close modal
        closeAllModals();
        
        // Show welcome message
        showNotification(`Welcome back, ${user.name}!`, 'success');
        
        // If admin, show admin features
        if (user.role === 'admin') {
            showAdminFeatures();
        }
        
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Login failed. Please try again.', 'error');
    } finally {
        // Restore button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const phone = document.getElementById('registerPhone').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const userType = document.querySelector('input[name="userType"]:checked')?.value || 'farmer';
    const termsAccepted = document.getElementById('registerTerms').checked;
    
    // Validation
    if (!name || !email || !phone || !password || !confirmPassword) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters', 'error');
        return;
    }
    
    if (!termsAccepted) {
        showNotification('Please accept the terms and conditions', 'error');
        return;
    }
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<div class="loading-spinner" style="width: 20px; height: 20px;"></div> Creating account...';
    submitBtn.disabled = true;
    
    try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Create new user
        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            phone: phone,
            role: userType,
            location: 'Burundi',
            joinDate: new Date().toISOString()
        };
        
        // Add farmer-specific data
        if (userType === 'farmer') {
            newUser.farmSize = Math.random() * 5 + 1;
            newUser.primaryCrops = ['maize', 'beans'];
            newUser.experienceYears = Math.floor(Math.random() * 20) + 1;
        }
        
        // Update app state
        AppState.user = newUser;
        AppState.isLoggedIn = true;
        
        // Save to localStorage
        saveState();
        
        // Update UI
        updateAuthUI();
        
        // Close modal
        closeAllModals();
        
        // Show success message
        showNotification(`Welcome to Smart Farmer Burundi, ${name}!`, 'success');
        
        // Show tutorial for new farmers
        if (userType === 'farmer') {
            setTimeout(() => {
                showNotification('Check out our crop detection feature to get started!', 'info');
            }, 1000);
        }
        
    } catch (error) {
        console.error('Registration error:', error);
        showNotification('Registration failed. Please try again.', 'error');
    } finally {
        // Restore button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function handleLogout() {
    // Clear app state
    AppState.user = null;
    AppState.isLoggedIn = false;
    AppState.adminMode = false;
    
    // Clear localStorage
    localStorage.removeItem(STORAGE_KEYS.USER);
    
    // Update UI
    updateAuthUI();
    
    // Show logout message
    showNotification('Logged out successfully', 'success');
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateAuthUI() {
    const authButtons = document.querySelector('.auth-buttons');
    if (!authButtons) return;
    
    if (AppState.isLoggedIn && AppState.user) {
        // Create user menu
        authButtons.innerHTML = `
            <div class="user-menu">
                <button class="btn btn-outline" id="userMenuBtn">
                    <i class="fas fa-user"></i> ${AppState.user.name}
                </button>
                <div class="user-dropdown hidden" id="userDropdown">
                    <a href="#" class="dropdown-item"><i class="fas fa-user-circle"></i> Profile</a>
                    <a href="#" class="dropdown-item"><i class="fas fa-history"></i> History</a>
                    <a href="#" class="dropdown-item"><i class="fas fa-cog"></i> Settings</a>
                    ${AppState.user.role === 'admin' ? '<a href="#" class="dropdown-item" id="adminDashboardBtn"><i class="fas fa-tachometer-alt"></i> Admin Dashboard</a>' : ''}
                    <div class="dropdown-divider"></div>
                    <a href="#" class="dropdown-item" id="logoutBtn"><i class="fas fa-sign-out-alt"></i> Logout</a>
                </div>
            </div>
        `;
        
        // Add event listeners
        const userMenuBtn = document.getElementById('userMenuBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        const adminDashboardBtn = document.getElementById('adminDashboardBtn');
        
        if (userMenuBtn) {
            userMenuBtn.addEventListener('click', toggleUserDropdown);
        }
        
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                handleLogout();
            });
        }
        
        if (adminDashboardBtn) {
            adminDashboardBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showAdminDashboard();
            });
        }
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.user-menu')) {
                const dropdown = document.getElementById('userDropdown');
                if (dropdown) {
                    dropdown.classList.add('hidden');
                }
            }
        });
        
    } else {
        // Show default auth buttons
        authButtons.innerHTML = `
            <button id="loginBtn" class="btn btn-outline">Login</button>
            <button id="registerBtn" class="btn btn-primary">Sign Up</button>
        `;
        
        // Re-attach event listeners
        document.getElementById('loginBtn')?.addEventListener('click', () => showModal('login'));
        document.getElementById('registerBtn')?.addEventListener('click', () => showModal('register'));
    }
}

function toggleUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.classList.toggle('hidden');
    }
}

// ===== CROP DETECTION =====
function initializeCropDetection() {
    const uploadArea = document.getElementById('uploadArea');
    const selectImageBtn = document.getElementById('selectImageBtn');
    const cropImageInput = document.getElementById('cropImage');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const newAnalysisBtn = document.getElementById('newAnalysisBtn');
    const saveResultBtn = document.getElementById('saveResultBtn');
    
    if (!uploadArea || !selectImageBtn || !cropImageInput) return;
    
    // Click to select image
    selectImageBtn.addEventListener('click', () => {
        cropImageInput.click();
    });
    
    // File input change
    cropImageInput.addEventListener('change', handleImageSelect);
    
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('drag-over');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('drag-over');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleImageFile(files[0]);
        }
    });
    
    // Click to upload
    uploadArea.addEventListener('click', (e) => {
        if (e.target === uploadArea || e.target.classList.contains('upload-area')) {
            cropImageInput.click();
        }
    });
    
    // Analyze button
    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', analyzeCropHealth);
    }
    
    // New analysis button
    if (newAnalysisBtn) {
        newAnalysisBtn.addEventListener('click', resetCropDetection);
    }
    
    // Save result button
    if (saveResultBtn) {
        saveResultBtn.addEventListener('click', savePredictionResult);
    }
}

function handleImageSelect(e) {
    const file = e.target.files[0];
    if (file) {
        handleImageFile(file);
    }
}

function handleImageFile(file) {
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        showNotification('Image size should be less than 10MB', 'error');
        return;
    }
    
    // Check file type
    if (!file.type.startsWith('image/')) {
        showNotification('Please select an image file', 'error');
        return;
    }
    
    // Display preview
    const reader = new FileReader();
    reader.onload = function(e) {
        const imagePreview = document.getElementById('imagePreview');
        if (imagePreview) {
            imagePreview.innerHTML = `
                <img src="${e.target.result}" alt="Selected crop image">
                <div class="image-info">
                    <span>${file.name}</span>
                    <span>${(file.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
            `;
            imagePreview.style.display = 'block';
        }
        
        // Enable analyze button
        const analyzeBtn = document.getElementById('analyzeBtn');
        if (analyzeBtn) {
            analyzeBtn.disabled = false;
        }
        
        // Store image data for analysis
        window.currentImageData = {
            url: e.target.result,
            name: file.name,
            size: file.size
        };
    };
    reader.readAsDataURL(file);
}

async function analyzeCropHealth() {
    // Check login
    if (!AppState.isLoggedIn) {
        showNotification('Please login to use crop detection', 'warning');
        showModal('login');
        return;
    }
    
    // Check image
    if (!window.currentImageData) {
        showNotification('Please select an image first', 'error');
        return;
    }
    
    // Check crop type
    const cropTypeSelect = document.getElementById('cropType');
    if (!cropTypeSelect || !cropTypeSelect.value) {
        showNotification('Please select crop type', 'error');
        return;
    }
    
    const cropType = cropTypeSelect.value;
    
    // Show loading
    const analyzeBtn = document.getElementById('analyzeBtn');
    const originalText = analyzeBtn.innerHTML;
    analyzeBtn.innerHTML = '<div class="loading-spinner" style="width: 20px; height: 20px; margin-right: 8px;"></div> Analyzing...';
    analyzeBtn.disabled = true;
    
    try {
        // Simulate AI analysis (2 seconds delay)
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Generate prediction
        const prediction = generateCropPrediction(cropType);
        
        // Display results
        displayPredictionResults(prediction);
        
        // Store for saving
        window.currentPrediction = prediction;
        
        // Enable save button
        const saveResultBtn = document.getElementById('saveResultBtn');
        if (saveResultBtn) {
            saveResultBtn.disabled = false;
        }
        
    } catch (error) {
        console.error('Analysis error:', error);
        showNotification('Analysis failed. Please try again.', 'error');
    } finally {
        // Restore button
        analyzeBtn.innerHTML = originalText;
        analyzeBtn.disabled = false;
    }
}

function generateCropPrediction(cropType) {
    // Mock AI prediction data
    const cropNames = {
        maize: 'Maize (Ibigori)',
        rice: 'Rice (Umuceri)',
        beans: 'Beans (Ibishyimbo)',
        potato: 'Potato (Ibirayi)',
        banana: 'Banana (Ibitoke)',
        cassava: 'Cassava (Imyumbati)'
    };
    
    const diseases = {
        maize: ['Northern Leaf Blight', 'Common Rust', 'Gray Leaf Spot'],
        rice: ['Blast', 'Brown Spot', 'Bacterial Blight'],
        beans: ['Angular Leaf Spot', 'Rust', 'Anthracnose'],
        potato: ['Late Blight', 'Early Blight', 'Blackleg'],
        banana: ['Black Sigatoka', 'Panama Disease', 'Bunchy Top'],
        cassava: ['Cassava Mosaic', 'Brown Streak', 'Bacterial Blight']
    };
    
    const soilRecommendations = {
        maize: {
            kirundi: "Ikirere: pH 5.8-7.0, Ifumbire: NPK 17-17-17, Amazi: 500-800mm",
            english: "Soil: pH 5.8-7.0, Fertilizer: NPK 17-17-17, Water: 500-800mm"
        },
        rice: {
            kirundi: "Ikirere: pH 5.5-6.5, Ifumbire: Urea neza, Amazi: Gutunganya amazi menshi",
            english: "Soil: pH 5.5-6.5, Fertilizer: Proper urea, Water: Good water management"
        },
        beans: {
            kirundi: "Ikirere: pH 6.0-7.0, Ifumbire: Phosphorus y'ingirakamaro, Amazi: Gukingira amazi",
            english: "Soil: pH 6.0-7.0, Fertilizer: Important phosphorus, Water: Water conservation"
        },
        potato: {
            kirundi: "Ikirere: pH 5.0-6.5, Ifumbire: NPK neza, Amazi: Kuboneza neza",
            english: "Soil: pH 5.0-6.5, Fertilizer: Proper NPK, Water: Proper maintenance"
        },
        banana: {
            kirundi: "Ikirere: pH 5.5-7.0, Ifumbire: Ifumbire y'imbaho, Amazi: Gutanga amazi menshi",
            english: "Soil: pH 5.5-7.0, Fertilizer: Compost manure, Water: Provide plenty of water"
        },
        cassava: {
            kirundi: "Ikirere: pH 5.5-6.5, Ifumbire: Ifumbire nkeya, Amazi: Amazi ahagije",
            english: "Soil: pH 5.5-6.5, Fertilizer: Light fertilizer, Water: Adequate water"
        }
    };
    
    // Generate random confidence (5-100%)
    const confidence = Math.floor(Math.random() * 96) + 5;
    
    // Determine if healthy or diseased (70% chance healthy for demo)
    const isHealthy = Math.random() > 0.3;
    
    // Get disease if not healthy
    const disease = isHealthy ? null : diseases[cropType]?.[Math.floor(Math.random() * 3)] || 'Unknown Disease';
    
    // Generate advice based on confidence
    let adviceKirundi = '';
    let adviceEnglish = '';
    
    if (isHealthy) {
        if (confidence >= 80) {
            adviceKirundi = "Iki gihingwa kirakira neza! Komeza kuboneza neza, tanga amazi ahagije kuri buri gihe, rinda ibimera bibi mu mirima.";
            adviceEnglish = "This crop is very healthy! Continue good maintenance, provide adequate water regularly, remove weeds from the field.";
        } else if (confidence >= 50) {
            adviceKirundi = "Iki gihingwa gishobora kuba kirakira. Raba niba hari ibimenyetso bibi, shika ifoto nshya mu gihe gito, komeza kuboneza neza.";
            adviceEnglish = "This crop appears to be healthy. Check for any signs of disease, take another photo soon, continue proper maintenance.";
        } else {
            adviceKirundi = "Itunga risezerewe. Shika ifoto nshya y'igihingwa, raba neza ibimenyetso by'uburwayi, kwirinda, shaka inama ku bucuruzi.";
            adviceEnglish = "Unable to determine clearly. Take a clearer photo of the crop, look carefully for disease symptoms, be cautious, consult an agriculture expert.";
        }
    } else {
        const treatments = {
            maize: "Koresha fungicide ya Mancozeb, sukura ibimera bibi, gukoresha ubwatsi bwiza, hindura ibihingwa mu mwaka ukurikira.",
            rice: "Koresha fungicide ya Tricyclazole, kurinda amazi menshi, gukoresha NPK neza, gukura ibimera birwaye.",
            beans: "Kumesura imbuto mbere yo kubiba, guhindura ibihingwa, gukoresha Copper oxychloride, gukura ibibabi birwaye.",
            potato: "Gukoresha fungicide ya Metalaxyl, kurinda ubwuzu, gukoresha ifumbire nkeya, guhindura ubwoko bw'ibirayi.",
            banana: "Gukura ibibabi birwaye, gukoresha umuti wa sigatoka, kuvoma neza, guhindura imbuto.",
            cassava: "Gukoresha imiti y'uburwayi, gukura ibimera birwaye, guhindura imbuto, kurinda ubwatsi."
        };
        
        if (confidence >= 80) {
            adviceKirundi = `Iki gihingwa kirwaye ${disease}. ${treatments[cropType] || "Shaka inama ku bucuruzi bw'ubuhinzi."}`;
            adviceEnglish = `This crop has ${disease}. ${treatments[cropType] || "Consult an agriculture expert for proper treatment."}`;
        } else if (confidence >= 50) {
            adviceKirundi = `Iki gihingwa gishobora kurwara ${disease}. Komeza kubona ibimenyetso, shika ifoto nshya, tangira gukoresha ${disease === 'Unknown Disease' ? 'umuti' : 'treatment'}.`;
            adviceEnglish = `This crop might have ${disease}. Monitor for symptoms, take another photo, begin applying ${disease === 'Unknown Disease' ? 'treatment' : 'appropriate fungicide'}.`;
        } else {
            adviceKirundi = "Iki gihingwa gishobora kurwara. Shika ifoto nshya ya neza, witondere ku gihingwa, shaka inama ku bucuruzi bw'ubuhinzi.";
            adviceEnglish = "This crop might be diseased. Take a better quality photo, monitor the crop carefully, consult an agriculture expert.";
        }
    }
    
    return {
        id: Date.now(),
        userId: AppState.user?.id || null,
        cropType: cropNames[cropType] || cropType,
        cropTypeCode: cropType,
        isHealthy: isHealthy,
        disease: disease,
        confidence: confidence / 100,
        confidencePercent: confidence,
        adviceKirundi: adviceKirundi,
        adviceEnglish: adviceEnglish,
        soilRecommendation: soilRecommendations[cropType] || {
            kirundi: "Gerageza gupima pH y'ubutaka, Kongera ifumbire, Kurinda amazi",
            english: "Test soil pH, Add fertilizer, Conserve water"
        },
        treatmentAdvice: !isHealthy ? treatments[cropType] || "Consult agriculture expert" : null,
        imageUrl: window.currentImageData?.url || '',
        timestamp: new Date().toISOString()
    };
}

function displayPredictionResults(prediction) {
    const resultsArea = document.getElementById('resultsArea');
    const resultCard = document.getElementById('resultCard');
    const confidenceBadge = document.getElementById('confidenceBadge');
    const confidenceScore = confidenceBadge?.querySelector('.confidence-score');
    const resultTitle = document.getElementById('resultTitle');
    const resultAdvice = document.getElementById('resultAdvice');
    const soilAdvice = document.getElementById('soilAdvice');
    const treatmentPlan = document.getElementById('treatmentPlan');
    const treatmentList = document.getElementById('treatmentList');
    
    if (!resultsArea || !resultCard) return;
    
    // Show results area
    resultsArea.style.display = 'flex';
    
    // Update confidence badge
    if (confidenceScore) {
        confidenceScore.textContent = `${prediction.confidencePercent}%`;
        
        // Set color based on confidence
        if (prediction.confidencePercent >= 80) {
            confidenceScore.style.color = 'var(--success-color)';
        } else if (prediction.confidencePercent >= 50) {
            confidenceScore.style.color = 'var(--warning-color)';
        } else {
            confidenceScore.style.color = 'var(--danger-color)';
        }
    }
    
    // Update result card
    resultCard.className = 'result-card';
    if (prediction.isHealthy) {
        resultCard.classList.add('healthy');
        resultCard.querySelector('.result-icon').innerHTML = '<i class="fas fa-check-circle"></i>';
    } else {
        resultCard.classList.add('diseased');
        resultCard.querySelector('.result-icon').innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
    }
    
    // Update content
    if (resultTitle) {
        if (prediction.isHealthy) {
            resultTitle.textContent = 'Healthy Crop! 🎉';
        } else {
            resultTitle.textContent = `Disease Detected: ${prediction.disease} ⚠️`;
        }
    }
    
    if (resultAdvice) {
        resultAdvice.textContent = prediction.adviceKirundi;
    }
    
    if (soilAdvice) {
        soilAdvice.textContent = prediction.soilRecommendation.kirundi;
    }
    
    // Update treatment plan
    if (treatmentPlan && treatmentList) {
        if (prediction.isHealthy) {
            treatmentPlan.style.display = 'none';
        } else {
            treatmentPlan.style.display = 'block';
            
            // Split treatment advice into list items
            const treatments = prediction.treatmentAdvice?.split(', ') || [
                "Remove affected leaves",
                "Apply recommended fungicide",
                "Improve air circulation",
                "Consult agriculture expert"
            ];
            
            treatmentList.innerHTML = '';
            treatments.forEach(treatment => {
                const li = document.createElement('li');
                li.textContent = treatment;
                treatmentList.appendChild(li);
            });
        }
    }
    
    // Scroll to results
    resultsArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    
    // Show notification
    const status = prediction.isHealthy ? 'healthy' : 'diseased';
    showNotification(`Analysis complete: ${status} crop (${prediction.confidencePercent}% confidence)`, 'success');
}

function resetCropDetection() {
    // Reset image preview
    const imagePreview = document.getElementById('imagePreview');
    if (imagePreview) {
        imagePreview.innerHTML = '';
        imagePreview.style.display = 'none';
    }
    
    // Reset form
    const cropImageInput = document.getElementById('cropImage');
    if (cropImageInput) {
        cropImageInput.value = '';
    }
    
    const cropTypeSelect = document.getElementById('cropType');
    if (cropTypeSelect) {
        cropTypeSelect.value = '';
    }
    
    // Hide results
    const resultsArea = document.getElementById('resultsArea');
    if (resultsArea) {
        resultsArea.style.display = 'none';
    }
    
    // Reset buttons
    const analyzeBtn = document.getElementById('analyzeBtn');
    if (analyzeBtn) {
        analyzeBtn.disabled = true;
    }
    
    const saveResultBtn = document.getElementById('saveResultBtn');
    if (saveResultBtn) {
        saveResultBtn.disabled = true;
    }
    
    // Clear stored data
    window.currentImageData = null;
    window.currentPrediction = null;
    
    // Scroll to upload area
    const uploadArea = document.getElementById('uploadArea');
    if (uploadArea) {
        uploadArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function savePredictionResult() {
    if (!window.currentPrediction) {
        showNotification('No prediction to save', 'error');
        return;
    }
    
    if (!AppState.isLoggedIn) {
        showNotification('Please login to save predictions', 'warning');
        showModal('login');
        return;
    }
    
    // Add to predictions history
    AppState.cropPredictions.unshift(window.currentPrediction);
    
    // Save to localStorage
    saveState();
    
    // Show success message
    showNotification('Prediction saved to your history', 'success');
    
    // Disable save button
    const saveResultBtn = document.getElementById('saveResultBtn');
    if (saveResultBtn) {
        saveResultBtn.disabled = true;
    }
}

// ===== MARKETPLACE =====
function initializeMarketplace() {
    // Tab switching
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.getAttribute('data-tab');
            switchMarketplaceTab(tabId);
        });
    });
    
    // Marketplace filters
    const searchInput = document.getElementById('searchInput');
    const cropFilter = document.getElementById('cropFilter');
    const locationFilter = document.getElementById('locationFilter');
    
    if (searchInput) {
        searchInput.addEventListener('input', updateMarketplaceDisplay);
    }
    
    if (cropFilter) {
        cropFilter.addEventListener('change', updateMarketplaceDisplay);
    }
    
    if (locationFilter) {
        locationFilter.addEventListener('change', updateMarketplaceDisplay);
    }
    
    // Initialize marketplace display
    updateMarketplaceDisplay();
}

function switchMarketplaceTab(tabId) {
    // Update active tab button
    document.querySelectorAll('.tab-btn').forEach(button => {
        button.classList.toggle('active', button.getAttribute('data-tab') === tabId);
    });
    
    // Show active tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabId}Tab`);
    });
    
    // Load tab-specific data
    if (tabId === 'chat') {
        loadChatData();
    }
}

function initializeSampleMarketplace() {
    AppState.marketplaceItems = [
        {
            id: 1,
            sellerId: 100,
            sellerName: 'Jean N.',
            cropName: 'Fresh Maize',
            cropType: 'maize',
            quantity: 500,
            unit: 'kg',
            price: 1200,
            currency: 'BIF',
            location: 'Bujumbura',
            description: 'Freshly harvested maize, Grade A quality. Harvested last week.',
            isAvailable: true,
            createdAt: '2024-01-15T10:30:00',
            rating: 4.5,
            views: 124,
            contactCount: 8
        },
        {
            id: 2,
            sellerId: 101,
            sellerName: 'Marie K.',
            cropName: 'Organic Beans',
            cropType: 'beans',
            quantity: 300,
            unit: 'kg',
            price: 2500,
            currency: 'BIF',
            location: 'Gitega',
            description: 'Organic beans, pesticide-free. Perfect for export quality.',
            isAvailable: true,
            createdAt: '2024-01-14T14:20:00',
            rating: 4.8,
            views: 89,
            contactCount: 12
        },
        {
            id: 3,
            sellerId: 102,
            sellerName: 'Pierre M.',
            cropName: 'Rice Paddy',
            cropType: 'rice',
            quantity: 1000,
            unit: 'kg',
            price: 1800,
            currency: 'BIF',
            location: 'Ngozi',
            description: 'High-quality rice, ready for market. Clean and well-packaged.',
            isAvailable: true,
            createdAt: '2024-01-13T09:15:00',
            rating: 4.2,
            views: 156,
            contactCount: 5
        },
        {
            id: 4,
            sellerId: 103,
            sellerName: 'Ange D.',
            cropName: 'Sweet Potatoes',
            cropType: 'potato',
            quantity: 200,
            unit: 'kg',
            price: 800,
            currency: 'BIF',
            location: 'Bururi',
            description: 'Sweet potatoes, freshly dug. Very sweet and nutritious.',
            isAvailable: true,
            createdAt: '2024-01-12T16:45:00',
            rating: 4.7,
            views: 67,
            contactCount: 9
        },
        {
            id: 5,
            sellerId: 104,
            sellerName: 'Chantal U.',
            cropName: 'Bananas',
            cropType: 'banana',
            quantity: 150,
            unit: 'kg',
            price: 1500,
            currency: 'BIF',
            location: 'Muyinga',
            description: 'Fresh bananas from our plantation. Perfect for juice or eating.',
            isAvailable: true,
            createdAt: '2024-01-11T11:20:00',
            rating: 4.9,
            views: 92,
            contactCount: 15
        },
        {
            id: 6,
            sellerId: 105,
            sellerName: 'David R.',
            cropName: 'Cassava',
            cropType: 'cassava',
            quantity: 400,
            unit: 'kg',
            price: 700,
            currency: 'BIF',
            location: 'Rutana',
            description: 'Fresh cassava roots. Good for flour or cooking.',
            isAvailable: true,
            createdAt: '2024-01-10T13:10:00',
            rating: 4.3,
            views: 78,
            contactCount: 6
        }
    ];
    
    saveState();
}

function updateMarketplaceDisplay() {
    const productsGrid = document.getElementById('productsGrid');
    if (!productsGrid) return;
    
    // Get filter values
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const cropFilter = document.getElementById('cropFilter')?.value || '';
    const locationFilter = document.getElementById('locationFilter')?.value || '';
    
    // Filter items
    let filteredItems = AppState.marketplaceItems.filter(item => item.isAvailable);
    
    if (searchTerm) {
        filteredItems = filteredItems.filter(item => 
            item.cropName.toLowerCase().includes(searchTerm) ||
            item.description.toLowerCase().includes(searchTerm) ||
            item.sellerName.toLowerCase().includes(searchTerm)
        );
    }
    
    if (cropFilter) {
        filteredItems = filteredItems.filter(item => item.cropType === cropFilter);
    }
    
    if (locationFilter) {
        filteredItems = filteredItems.filter(item => 
            item.location.toLowerCase().includes(locationFilter.toLowerCase())
        );
    }
    
    // Clear grid
    productsGrid.innerHTML = '';
    
    // Add items
    if (filteredItems.length === 0) {
        productsGrid.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h3>No crops found</h3>
                <p>Try changing your search filters</p>
            </div>
        `;
        return;
    }
    
    filteredItems.forEach(item => {
        const productCard = createProductCard(item);
        productsGrid.appendChild(productCard);
    });
}

function createProductCard(item) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.dataset.id = item.id;
    
    // Generate star rating
    const fullStars = Math.floor(item.rating);
    const hasHalfStar = item.rating % 1 >= 0.5;
    let stars = '';
    
    for (let i = 0; i < 5; i++) {
        if (i < fullStars) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i === fullStars && hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    
    card.innerHTML = `
        <div class="product-image">
            <i class="fas fa-seedling"></i>
        </div>
        <div class="product-content">
            <div class="product-header">
                <h4>${item.cropName}</h4>
                <div class="product-price">${formatPrice(item.price)} ${item.currency}/kg</div>
            </div>
            <p class="product-description">${item.description}</p>
            <div class="product-meta">
                <span><i class="fas fa-weight-hanging"></i> ${item.quantity} ${item.unit}</span>
                <span><i class="fas fa-map-marker-alt"></i> ${item.location}</span>
                <span><i class="fas fa-star"></i> ${item.rating.toFixed(1)}</span>
            </div>
            <div class="product-seller">
                <i class="fas fa-user"></i> Sold by ${item.sellerName}
            </div>
            <div class="product-actions">
                <button class="btn btn-outline view-product-btn">
                    <i class="fas fa-eye"></i> View
                </button>
                <button class="btn btn-primary contact-seller-btn">
                    <i class="fas fa-comment"></i> Contact
                </button>
            </div>
        </div>
    `;
    
    // Add event listeners
    const viewBtn = card.querySelector('.view-product-btn');
    const contactBtn = card.querySelector('.contact-seller-btn');
    
    if (viewBtn) {
        viewBtn.addEventListener('click', () => showProductDetails(item.id));
    }
    
    if (contactBtn) {
        contactBtn.addEventListener('click', () => contactSeller(item.id));
    }
    
    return card;
}

function showProductDetails(productId) {
    const product = AppState.marketplaceItems.find(p => p.id === productId);
    if (!product) return;
    
    const modalContent = `
        <div class="product-details-modal">
            <h3><i class="fas fa-info-circle"></i> Product Details</h3>
            <div class="product-details-grid">
                <div class="detail-item">
                    <strong>Crop Name:</strong>
                    <span>${product.cropName}</span>
                </div>
                <div class="detail-item">
                    <strong>Seller:</strong>
                    <span>${product.sellerName}</span>
                </div>
                <div class="detail-item">
                    <strong>Quantity:</strong>
                    <span>${product.quantity} ${product.unit}</span>
                </div>
                <div class="detail-item">
                    <strong>Price:</strong>
                    <span>${formatPrice(product.price)} ${product.currency}/kg</span>
                </div>
                <div class="detail-item">
                    <strong>Total Value:</strong>
                    <span>${formatPrice(product.price * product.quantity)} ${product.currency}</span>
                </div>
                <div class="detail-item">
                    <strong>Location:</strong>
                    <span>${product.location}</span>
                </div>
                <div class="detail-item">
                    <strong>Rating:</strong>
                    <span>${product.rating.toFixed(1)}/5.0</span>
                </div>
                <div class="detail-item">
                    <strong>Listed:</strong>
                    <span>${formatDate(product.createdAt)}</span>
                </div>
            </div>
            <div class="product-description-full">
                <h4>Description</h4>
                <p>${product.description}</p>
            </div>
            <div class="modal-actions">
                <button class="btn btn-outline close-modal-btn">Close</button>
                <button class="btn btn-primary contact-modal-btn">Contact Seller</button>
            </div>
        </div>
    `;
    
    showCustomModal(modalContent);
    
    // Add event listeners
    document.querySelector('.close-modal-btn')?.addEventListener('click', closeCustomModal);
    document.querySelector('.contact-modal-btn')?.addEventListener('click', () => {
        closeCustomModal();
        contactSeller(productId);
    });
}

function contactSeller(productId) {
    if (!AppState.isLoggedIn) {
        showNotification('Please login to contact sellers', 'warning');
        showModal('login');
        return;
    }
    
    const product = AppState.marketplaceItems.find(p => p.id === productId);
    if (!product) return;
    
    // Switch to chat tab
    switchMarketplaceTab('chat');
    
    // Create or find conversation
    let conversation = AppState.conversations.find(c => 
        c.productId === productId && 
        c.sellerId === product.sellerId
    );
    
    if (!conversation) {
        conversation = {
            id: Date.now(),
            productId: product.id,
            productName: product.cropName,
            sellerId: product.sellerId,
            sellerName: product.sellerName,
            buyerId: AppState.user.id,
            buyerName: AppState.user.name,
            messages: [
                {
                    id: 1,
                    senderId: 'system',
                    senderName: 'System',
                    text: `You started a conversation about ${product.cropName}`,
                    timestamp: new Date().toISOString(),
                    isRead: true
                }
            ],
            lastMessage: `You started a conversation about ${product.cropName}`,
            lastMessageTime: new Date().toISOString(),
            unread: 0,
            createdAt: new Date().toISOString()
        };
        
        AppState.conversations.push(conversation);
        saveState();
    }
    
    // Open conversation
    openConversation(conversation.id);
    
    showNotification(`Chat started with ${product.sellerName}`, 'success');
}

function handleSellForm(e) {
    e.preventDefault();
    
    if (!AppState.isLoggedIn) {
        showNotification('Please login to sell crops', 'warning');
        showModal('login');
        return;
    }
    
    if (AppState.user.role !== 'farmer') {
        showNotification('Only farmers can sell crops', 'error');
        return;
    }
    
    const cropName = document.getElementById('sellCropName').value;
    const quantity = parseFloat(document.getElementById('sellQuantity').value);
    const price = parseFloat(document.getElementById('sellPrice').value);
    const location = document.getElementById('sellLocation').value;
    const description = document.getElementById('sellDescription').value;
    
    // Validation
    if (!cropName || !quantity || !price || !location) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    if (quantity <= 0 || price <= 0) {
        showNotification('Quantity and price must be positive numbers', 'error');
        return;
    }
    
    // Create new product
    const newProduct = {
        id: Date.now(),
        sellerId: AppState.user.id,
        sellerName: AppState.user.name,
        cropName: cropName,
        cropType: cropName.toLowerCase().includes('maize') ? 'maize' :
                 cropName.toLowerCase().includes('rice') ? 'rice' :
                 cropName.toLowerCase().includes('bean') ? 'beans' :
                 cropName.toLowerCase().includes('potato') ? 'potato' :
                 cropName.toLowerCase().includes('banana') ? 'banana' :
                 cropName.toLowerCase().includes('cassava') ? 'cassava' : 'other',
        quantity: quantity,
        unit: 'kg',
        price: price,
        currency: 'BIF',
        location: location,
        description: description || 'No description provided',
        isAvailable: true,
        createdAt: new Date().toISOString(),
        rating: 5.0,
        views: 0,
        contactCount: 0
    };
    
    // Add to marketplace
    AppState.marketplaceItems.unshift(newProduct);
    saveState();
    
    // Reset form
    e.target.reset();
    
    // Switch to buy tab
    switchMarketplaceTab('buy');
    
    // Update display
    updateMarketplaceDisplay();
    
    // Show success
    showNotification(`${cropName} listed for sale successfully!`, 'success');
}

// ===== CHAT =====
function initializeChat() {
    const sendMessageBtn = document.getElementById('sendMessageBtn');
    const chatInput = document.getElementById('chatInput');
    
    if (sendMessageBtn) {
        sendMessageBtn.addEventListener('click', sendChatMessage);
    }
    
    if (chatInput) {
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendChatMessage();
            }
        });
    }
}

function initializeSampleConversations() {
    AppState.conversations = [
        {
            id: 1,
            productId: 1,
            productName: 'Fresh Maize',
            sellerId: 100,
            sellerName: 'Jean N.',
            buyerId: 999,
            buyerName: 'Demo Farmer',
            messages: [
                {
                    id: 1,
                    senderId: 999,
                    senderName: 'Demo Farmer',
                    text: 'Hello, is the maize still available?',
                    timestamp: '2024-01-15T10:30:00',
                    isRead: true
                },
                {
                    id: 2,
                    senderId: 100,
                    senderName: 'Jean N.',
                    text: 'Yes, we have 500kg available.',
                    timestamp: '2024-01-15T10:35:00',
                    isRead: true
                },
                {
                    id: 3,
                    senderId: 999,
                    senderName: 'Demo Farmer',
                    text: 'What is your best price for bulk purchase?',
                    timestamp: '2024-01-15T10:40:00',
                    isRead: true
                },
                {
                    id: 4,
                    senderId: 100,
                    senderName: 'Jean N.',
                    text: 'For 500kg, I can offer 1100 BIF per kg.',
                    timestamp: '2024-01-15T10:45:00',
                    isRead: false
                }
            ],
            lastMessage: 'For 500kg, I can offer 1100 BIF per kg.',
            lastMessageTime: '2024-01-15T10:45:00',
            unread: 1,
            createdAt: '2024-01-15T10:30:00'
        },
        {
            id: 2,
            productId: 2,
            productName: 'Organic Beans',
            sellerId: 101,
            sellerName: 'Marie K.',
            buyerId: 999,
            buyerName: 'Demo Farmer',
            messages: [
                {
                    id: 1,
                    senderId: 999,
                    senderName: 'Demo Farmer',
                    text: 'Can you deliver to Bujumbura?',
                    timestamp: '2024-01-14T14:20:00',
                    isRead: true
                },
                {
                    id: 2,
                    senderId: 101,
                    senderName: 'Marie K.',
                    text: 'Yes, delivery is available for orders above 200kg.',
                    timestamp: '2024-01-14T14:25:00',
                    isRead: true
                }
            ],
            lastMessage: 'Yes, delivery is available for orders above 200kg.',
            lastMessageTime: '2024-01-14T14:25:00',
            unread: 0,
            createdAt: '2024-01-14T14:20:00'
        }
    ];
    
    saveState();
}

function loadChatData() {
    if (!AppState.isLoggedIn) {
        showNotification('Please login to use chat', 'warning');
        switchMarketplaceTab('buy');
        return;
    }
    
    updateConversationList();
}

function updateConversationList() {
    const conversationList = document.getElementById('conversationList');
    if (!conversationList) return;
    
    // Get user's conversations
    const userConversations = AppState.conversations.filter(conv => 
        conv.buyerId === AppState.user.id || conv.sellerId === AppState.user.id
    );
    
    conversationList.innerHTML = '';
    
    if (userConversations.length === 0) {
        conversationList.innerHTML = `
            <div class="no-conversations">
                <i class="fas fa-comments"></i>
                <p>No conversations yet</p>
                <small>Start by contacting a seller</small>
            </div>
        `;
        return;
    }
    
    // Sort by last message time
    userConversations.sort((a, b) => 
        new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
    );
    
    userConversations.forEach(conversation => {
        const item = document.createElement('div');
        item.className = `conversation-item ${conversation.unread > 0 ? 'unread' : ''}`;
        if (conversation.id === AppState.currentConversationId) {
            item.classList.add('active');
        }
        item.dataset.conversationId = conversation.id;
        
        const otherUserName = conversation.buyerId === AppState.user.id ? 
            conversation.sellerName : conversation.buyerName;
        
        const time = formatTime(conversation.lastMessageTime);
        
        item.innerHTML = `
            <div class="conversation-header">
                <strong>${otherUserName}</strong>
                <span class="conversation-time">${time}</span>
            </div>
            <div class="conversation-preview">
                ${conversation.productName}
            </div>
            <div class="conversation-message">
                ${conversation.lastMessage}
            </div>
            ${conversation.unread > 0 ? `<span class="unread-badge">${conversation.unread}</span>` : ''}
        `;
        
        item.addEventListener('click', () => openConversation(conversation.id));
        conversationList.appendChild(item);
    });
}

function openConversation(conversationId) {
    const conversation = AppState.conversations.find(c => c.id === conversationId);
    if (!conversation) return;
    
    // Mark as read
    conversation.unread = 0;
    AppState.currentConversationId = conversationId;
    
    // Update UI
    updateConversationList();
    
    // Update chat header
    const chatHeader = document.getElementById('chatHeader');
    const otherUserName = conversation.buyerId === AppState.user.id ? 
        conversation.sellerName : conversation.buyerName;
    
    if (chatHeader) {
        chatHeader.innerHTML = `
            <h4>${otherUserName}</h4>
            <small>${conversation.productName}</small>
        `;
    }
    
    // Display messages
    displayMessages(conversation.messages);
    
    // Enable chat input
    const chatInput = document.getElementById('chatInput');
    const sendMessageBtn = document.getElementById('sendMessageBtn');
    
    if (chatInput && sendMessageBtn) {
        chatInput.disabled = false;
        sendMessageBtn.disabled = false;
        chatInput.placeholder = `Message ${otherUserName}...`;
        chatInput.focus();
    }
}

function displayMessages(messages) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    chatMessages.innerHTML = '';
    
    // Sort messages by time
    messages.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    messages.forEach(message => {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.senderId === AppState.user.id ? 'sent' : 'received'}`;
        
        const time = formatTime(message.timestamp);
        
        messageDiv.innerHTML = `
            <div class="message-text">${message.text}</div>
            <div class="message-time">${time}</div>
        `;
        
        chatMessages.appendChild(messageDiv);
    });
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const messageText = chatInput?.value.trim();
    
    if (!messageText || !AppState.currentConversationId) return;
    
    const conversation = AppState.conversations.find(c => c.id === AppState.currentConversationId);
    if (!conversation) return;
    
    // Create message
    const newMessage = {
        id: conversation.messages.length + 1,
        senderId: AppState.user.id,
        senderName: AppState.user.name,
        text: messageText,
        timestamp: new Date().toISOString(),
        isRead: true
    };
    
    // Add to conversation
    conversation.messages.push(newMessage);
    conversation.lastMessage = messageText;
    conversation.lastMessageTime = newMessage.timestamp;
    
    // Clear input
    if (chatInput) {
        chatInput.value = '';
    }
    
    // Update display
    displayMessages(conversation.messages);
    updateConversationList();
    saveState();
    
    // Simulate reply after 1-3 seconds
    if (conversation.sellerId !== AppState.user.id) {
        setTimeout(() => {
            simulateSellerReply(conversation);
        }, Math.random() * 2000 + 1000);
    }
}

function simulateSellerReply(conversation) {
    const replies = [
        "Yes, it's still available.",
        "The price is negotiable for bulk orders.",
        "Delivery can be arranged for an additional fee.",
        "The quality is guaranteed. We have certificates.",
        "We accept mobile money payment (Lumicash, EcoCash).",
        "The harvest was last week, so it's very fresh.",
        "I can provide samples if you'd like to test quality.",
        "For wholesale, we offer 10% discount on 500kg+."
    ];
    
    const reply = replies[Math.floor(Math.random() * replies.length)];
    
    const replyMessage = {
        id: conversation.messages.length + 1,
        senderId: conversation.sellerId,
        senderName: conversation.sellerName,
        text: reply,
        timestamp: new Date().toISOString(),
        isRead: false
    };
    
    conversation.messages.push(replyMessage);
    conversation.lastMessage = reply;
    conversation.lastMessageTime = replyMessage.timestamp;
    conversation.unread = (conversation.unread || 0) + 1;
    
    // Update display if this conversation is open
    if (AppState.currentConversationId === conversation.id) {
        displayMessages(conversation.messages);
    }
    
    updateConversationList();
    saveState();
}

// ===== ADMIN FEATURES =====
function showAdminFeatures() {
    // Add admin link to navigation if not already there
    const navLinks = document.querySelector('.nav-links');
    const existingAdminLink = navLinks.querySelector('a[href="#admin"]');
    
    if (!existingAdminLink && navLinks) {
        const adminLink = document.createElement('a');
        adminLink.href = '#';
        adminLink.innerHTML = '<i class="fas fa-tachometer-alt"></i> Admin';
        adminLink.addEventListener('click', (e) => {
            e.preventDefault();
            showAdminDashboard();
        });
        
        // Insert before auth buttons
        const authButtons = navLinks.querySelector('.auth-buttons');
        if (authButtons) {
            navLinks.insertBefore(adminLink, authButtons);
        }
    }
}

function showAdminDashboard() {
    if (!AppState.isLoggedIn || AppState.user.role !== 'admin') {
        showNotification('Admin access required', 'error');
        return;
    }
    
    // Calculate stats
    const stats = {
        totalUsers: 1542,
        activeUsers: 892,
        totalPredictions: AppState.cropPredictions.length,
        healthyPredictions: AppState.cropPredictions.filter(p => p.isHealthy).length,
        diseasedPredictions: AppState.cropPredictions.filter(p => !p.isHealthy).length,
        totalListings: AppState.marketplaceItems.length,
        activeListings: AppState.marketplaceItems.filter(i => i.isAvailable).length,
        totalConversations: AppState.conversations.length,
        recentActivity: [
            { user: 'Jean N.', action: 'Uploaded crop photo', time: '10 min ago' },
            { user: 'Marie K.', action: 'Sold 200kg beans', time: '25 min ago' },
            { user: 'Pierre M.', action: 'Analyzed rice crop', time: '1 hour ago' },
            { user: 'Ange D.', action: 'Registered as buyer', time: '2 hours ago' }
        ]
    };
    
    const modalContent = `
        <div class="admin-dashboard-modal">
            <h2><i class="fas fa-tachometer-alt"></i> Admin Dashboard</h2>
            
            <div class="admin-stats-grid">
                <div class="admin-stat-card">
                    <div class="stat-icon" style="background: #4CAF50;">
                        <i class="fas fa-users"></i>
                    </div>
                    <div class="stat-content">
                        <h3>${stats.totalUsers.toLocaleString()}</h3>
                        <p>Total Users</p>
                    </div>
                </div>
                
                <div class="admin-stat-card">
                    <div class="stat-icon" style="background: #2196F3;">
                        <i class="fas fa-robot"></i>
                    </div>
                    <div class="stat-content">
                        <h3>${stats.totalPredictions.toLocaleString()}</h3>
                        <p>AI Predictions</p>
                    </div>
                </div>
                
                <div class="admin-stat-card">
                    <div class="stat-icon" style="background: #FF9800;">
                        <i class="fas fa-store"></i>
                    </div>
                    <div class="stat-content">
                        <h3>${stats.totalListings.toLocaleString()}</h3>
                        <p>Marketplace Listings</p>
                    </div>
                </div>
                
                <div class="admin-stat-card">
                    <div class="stat-icon" style="background: #9C27B0;">
                        <i class="fas fa-comments"></i>
                    </div>
                    <div class="stat-content">
                        <h3>${stats.totalConversations.toLocaleString()}</h3>
                        <p>Chat Conversations</p>
                    </div>
                </div>
            </div>
            
            <div class="admin-section">
                <h3><i class="fas fa-chart-bar"></i> AI Model Performance</h3>
                <div class="performance-metrics">
                    <div class="metric">
                        <span class="metric-label">Healthy Detections:</span>
                        <span class="metric-value">${stats.healthyPredictions}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Diseased Detections:</span>
                        <span class="metric-value">${stats.diseasedPredictions}</span>
                    </div>
                    <div class="metric">
                        <span class="metric-label">Accuracy Rate:</span>
                        <span class="metric-value">${stats.totalPredictions > 0 ? Math.round((stats.healthyPredictions / stats.totalPredictions) * 100) : 0}%</span>
                    </div>
                </div>
            </div>
            
            <div class="admin-section">
                <h3><i class="fas fa-history"></i> Recent Activity</h3>
                <div class="activity-list">
                    ${stats.recentActivity.map(activity => `
                        <div class="activity-item">
                            <div class="activity-user">${activity.user}</div>
                            <div class="activity-action">${activity.action}</div>
                            <div class="activity-time">${activity.time}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="admin-actions">
                <button class="btn btn-outline close-admin-btn">Close</button>
                <button class="btn btn-primary export-data-btn">
                    <i class="fas fa-download"></i> Export Data
                </button>
            </div>
        </div>
    `;
    
    showCustomModal(modalContent);
    
    // Add event listeners
    document.querySelector('.close-admin-btn')?.addEventListener('click', closeCustomModal);
    document.querySelector('.export-data-btn')?.addEventListener('click', exportAdminData);
}

function exportAdminData() {
    const data = {
        users: [AppState.user],
        predictions: AppState.cropPredictions,
        marketplace: AppState.marketplaceItems,
        conversations: AppState.conversations,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `smart-farmer-data-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Data exported successfully', 'success');
}

// ===== UTILITY FUNCTIONS =====
function showNotification(message, type = 'info') {
    const container = document.getElementById('notificationContainer');
    if (!container) return;
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    notification.innerHTML = `
        <i class="${icons[type] || icons.info}"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 5000);
}

function showCustomModal(content) {
    closeAllModals();
    
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'customModal';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 800px;">
            <span class="close">&times;</span>
            ${content}
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    
    // Add close functionality
    modal.querySelector('.close').addEventListener('click', closeCustomModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeCustomModal();
        }
    });
}

function closeCustomModal() {
    const modal = document.getElementById('customModal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

function showDemo() {
    const demoContent = `
        <div class="demo-modal">
            <h2><i class="fas fa-video"></i> Smart Farmer Burundi Demo</h2>
            
            <div class="demo-steps">
                <div class="demo-step">
                    <div class="step-number">1</div>
                    <div class="step-content">
                        <h4>Upload Crop Photo</h4>
                        <p>Take a clear photo of your crop leaves and upload it to our system.</p>
                    </div>
                </div>
                
                <div class="demo-step">
                    <div class="step-number">2</div>
                    <div class="step-content">
                        <h4>AI Analysis</h4>
                        <p>Our AI analyzes the photo to detect diseases and assess crop health.</p>
                    </div>
                </div>
                
                <div class="demo-step">
                    <div class="step-number">3</div>
                    <div class="step-content">
                        <h4>Get Recommendations</h4>
                        <p>Receive personalized advice in Kirundi with treatment plans.</p>
                    </div>
                </div>
                
                <div class="demo-step">
                    <div class="step-number">4</div>
                    <div class="step-content">
                        <h4>Use Marketplace</h4>
                        <p>Sell your crops or buy from other farmers directly.</p>
                    </div>
                </div>
            </div>
            
            <div class="demo-video-placeholder">
                <i class="fas fa-play-circle"></i>
                <p>Demo video would play here</p>
            </div>
            
            <div class="demo-actions">
                <button class="btn btn-primary try-now-btn">
                    <i class="fas fa-play"></i> Try Now
                </button>
                <button class="btn btn-outline close-demo-btn">Close</button>
            </div>
        </div>
    `;
    
    showCustomModal(demoContent);
    
    // Add event listeners
    document.querySelector('.try-now-btn')?.addEventListener('click', () => {
        closeCustomModal();
        scrollToSection('detection');
    });
    
    document.querySelector('.close-demo-btn')?.addEventListener('click', closeCustomModal);
}

function handleContactForm(e) {
    e.preventDefault();
    
    // In a real app, this would send data to a server
    showNotification('Thank you for your message! We will contact you soon.', 'success');
    e.target.reset();
}

function checkUrlParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Demo mode
    if (urlParams.has('demo')) {
        // Auto-login as demo user
        AppState.user = {
            id: 999,
            name: 'Demo Farmer',
            email: 'demo@smartfarmer.bi',
            phone: '+257987654321',
            role: 'farmer',
            location: 'Gitega',
            farmSize: 2.5,
            primaryCrops: ['maize', 'beans'],
            joinDate: new Date().toISOString()
        };
        AppState.isLoggedIn = true;
        saveState();
        updateAuthUI();
        
        setTimeout(() => {
            showNotification('Demo mode activated. Welcome Demo Farmer!', 'success');
        }, 1000);
    }
    
    // Admin mode
    if (urlParams.has('admin')) {
        AppState.user = {
            id: 1000,
            name: 'Admin User',
            email: 'admin@smartfarmer.bi',
            phone: '+257123456789',
            role: 'admin',
            location: 'Burundi',
            joinDate: new Date().toISOString()
        };
        AppState.isLoggedIn = true;
        saveState();
        updateAuthUI();
        
        setTimeout(() => {
            showNotification('Admin mode activated', 'success');
            showAdminFeatures();
        }, 1000);
    }
}

function startCounters() {
    const counters = document.querySelectorAll('.number[data-count]');
    
    counters.forEach(counter => {
        const target = parseInt(counter.getAttribute('data-count'));
        const increment = target / 100;
        let current = 0;
        
        const updateCounter = () => {
            if (current < target) {
                current += increment;
                counter.textContent = Math.ceil(current).toLocaleString();
                setTimeout(updateCounter, 20);
            } else {
                counter.textContent = target.toLocaleString();
            }
        };
        
        // Start counter when element is in viewport
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    updateCounter();
                    observer.unobserve(entry.target);
                }
            });
        });
        
        observer.observe(counter);
    });
}

function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        const navHeight = document.querySelector('.navbar').offsetHeight;
        const elementPosition = element.offsetTop - navHeight - 20;
        
        window.scrollTo({
            top: elementPosition,
            behavior: 'smooth'
        });
    }
}

function formatPrice(price) {
    return new Intl.NumberFormat('fr-BI').format(price);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) {
        return 'Just now';
    } else if (diffMins < 60) {
        return `${diffMins}m ago`;
    } else if (diffHours < 24) {
        return `${diffHours}h ago`;
    } else if (diffDays < 7) {
        return `${diffDays}d ago`;
    } else {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===== INITIALIZE ON LOAD =====
console.log('🌱 Smart Farmer Burundi - Ready to empower farmers!');