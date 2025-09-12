class TodoApp {
    constructor() {
        this.authManager = new AuthManager();
        this.tasks = [];
        this.currentFilter = 'all';
        this.taskToDelete = null;
        
        this.initializeApp();
    }

    async initializeApp() {
        this.bindEvents();
        
        // Vérifier si l'utilisateur est déjà connecté
        try {
            await this.authManager.getCurrentSession();
            await this.showTodoPage();
        } catch (error) {
            this.showLoginPage();
        }
    }

    bindEvents() {
        // Événements d'authentification
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signupForm').addEventListener('submit', (e) => this.handleSignup(e));
        document.getElementById('confirmForm').addEventListener('submit', (e) => this.handleConfirmation(e));
        document.getElementById('logoutBtn').addEventListener('click', () => this.handleLogout());
        
        // Basculer entre connexion et inscription
        document.getElementById('showSignup').addEventListener('click', () => this.showSignupForm());
        document.getElementById('showLogin').addEventListener('click', () => this.showLoginForm());
        
        // Événements des tâches
        document.getElementById('addTaskForm').addEventListener('submit', (e) => this.handleAddTask(e));
        
        // Filtres
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilter(e));
        });
        
        // Modal de confirmation
        document.getElementById('confirmDelete').addEventListener('click', () => this.confirmDelete());
        document.getElementById('cancelDelete').addEventListener('click', () => this.cancelDelete());
        
        // Fermer le modal en cliquant à l'extérieur
        document.getElementById('confirmModal').addEventListener('click', (e) => {
            if (e.target.id === 'confirmModal') {
                this.cancelDelete();
            }
        });
    }

    // === GESTION DE L'AUTHENTIFICATION ===
    
    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        try {
            this.showError('');
            await this.authManager.signIn(email, password);
            await this.showTodoPage();
        } catch (error) {
            this.showError('Erreur de connexion: ' + error.message);
        }
    }

    async handleSignup(e) {
        e.preventDefault();
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        if (password !== confirmPassword) {
            this.showError('Les mots de passe ne correspondent pas');
            return;
        }
        
        try {
            this.showError('');
            await this.authManager.signUp(email, password);
            this.showConfirmationForm(email);
        } catch (error) {
            this.showError('Erreur d\'inscription: ' + error.message);
        }
    }

    async handleConfirmation(e) {
        e.preventDefault();
        const code = document.getElementById('confirmationCode').value;
        const email = document.getElementById('signupEmail').value;
        
        try {
            this.showError('');
            await this.authManager.confirmSignUp(email, code);
            this.showLoginForm();
            this.showError('Compte confirmé ! Vous pouvez maintenant vous connecter.', 'success');
        } catch (error) {
            this.showError('Erreur de confirmation: ' + error.message);
        }
    }

    handleLogout() {
        this.authManager.signOut();
        this.tasks = [];
        this.showLoginPage();
    }

    // === GESTION DES PAGES ===
    
    showLoginPage() {
        document.getElementById('loginPage').classList.add('active');
        document.getElementById('todoPage').classList.remove('active');
    }

    async showTodoPage() {
        document.getElementById('loginPage').classList.remove('active');
        document.getElementById('todoPage').classList.add('active');
        
        // Afficher les informations utilisateur
        try {
            const userInfo = await this.authManager.getUserInfo();
            document.getElementById('userEmail').textContent = userInfo.email;
        } catch (error) {
            console.error('Erreur lors de la récupération des infos utilisateur:', error);
        }
        
        // Charger les tâches
        await this.loadTasks();
    }

    showLoginForm() {
        document.getElementById('signupContainer').style.display = 'none';
        document.getElementById('confirmContainer').style.display = 'none';
        document.querySelector('.form-container').style.display = 'block';
    }

    showSignupForm() {
        document.querySelector('.form-container').style.display = 'none';
        document.getElementById('confirmContainer').style.display = 'none';
        document.getElementById('signupContainer').style.display = 'block';
    }

    showConfirmationForm(email) {
        document.querySelector('.form-container').style.display = 'none';
        document.getElementById('signupContainer').style.display = 'none';
        document.getElementById('confirmContainer').style.display = 'block';
    }

    // === GESTION DES TÂCHES ===
    
    async loadTasks() {
        try {
            document.getElementById('tasksLoading').style.display = 'block';
            document.getElementById('tasksList').style.display = 'none';
            
            const response = await this.apiCall('GET', '/tasks');
            
            if (response.success) {
                this.tasks = response.data;
                this.renderTasks();
            } else {
                this.showError('Erreur lors du chargement des tâches: ' + response.error);
            }
        } catch (error) {
            this.showError('Erreur lors du chargement des tâches: ' + error.message);
        } finally {
            document.getElementById('tasksLoading').style.display = 'none';
            document.getElementById('tasksList').style.display = 'block';
        }
    }

    async handleAddTask(e) {
        e.preventDefault();
        const title = document.getElementById('taskTitle').value.trim();
        const description = document.getElementById('taskDescription').value.trim();
        
        if (!title) return;
        
        try {
            const taskData = { title, description };
            const response = await this.apiCall('POST', '/tasks', taskData);
            
            if (response.success) {
                this.tasks.unshift(response.data);
                this.renderTasks();
                
                // Réinitialiser le formulaire
                document.getElementById('addTaskForm').reset();
            } else {
                this.showError('Erreur lors de l\'ajout de la tâche: ' + response.error);
            }
        } catch (error) {
            this.showError('Erreur lors de l\'ajout de la tâche: ' + error.message);
        }
    }

    async toggleTask(taskId) {
        const task = this.tasks.find(t => t.taskId === taskId);
        if (!task) return;
        
        try {
            const updatedData = { isCompleted: !task.isCompleted };
            const response = await this.apiCall('PUT', `/tasks/${taskId}`, updatedData);
            
            if (response.success) {
                task.isCompleted = response.data.isCompleted;
                this.renderTasks();
            } else {
                this.showError('Erreur lors de la mise à jour: ' + response.error);
            }
        } catch (error) {
            this.showError('Erreur lors de la mise à jour: ' + error.message);
        }
    }

    showDeleteConfirmation(taskId) {
        this.taskToDelete = taskId;
        document.getElementById('confirmModal').style.display = 'flex';
    }

    async confirmDelete() {
        if (!this.taskToDelete) return;
        
        try {
            const response = await this.apiCall('DELETE', `/tasks/${this.taskToDelete}`);
            
            if (response.success) {
                this.tasks = this.tasks.filter(t => t.taskId !== this.taskToDelete);
                this.renderTasks();
            } else {
                this.showError('Erreur lors de la suppression: ' + response.error);
            }
        } catch (error) {
            this.showError('Erreur lors de la suppression: ' + error.message);
        } finally {
            this.cancelDelete();
        }
    }

    cancelDelete() {
        this.taskToDelete = null;
        document.getElementById('confirmModal').style.display = 'none';
    }

    // === FILTRES ===
    
    handleFilter(e) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        this.currentFilter = e.target.dataset.filter;
        this.renderTasks();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'completed':
                return this.tasks.filter(task => task.isCompleted);
            case 'pending':
                return this.tasks.filter(task => !task.isCompleted);
            default:
                return this.tasks;
        }
    }

    // === RENDU ===
    
    renderTasks() {
        const tasksList = document.getElementById('tasksList');
        const noTasks = document.getElementById('noTasks');
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            tasksList.innerHTML = '';
            noTasks.style.display = 'block';
            return;
        }
        
        noTasks.style.display = 'none';
        
        tasksList.innerHTML = filteredTasks.map(task => `
            <div class="task-item ${task.isCompleted ? 'completed' : ''}">
                <div class="task-content">
                    <div class="task-checkbox">
                        <input type="checkbox" 
                               id="task-${task.taskId}" 
                               ${task.isCompleted ? 'checked' : ''}
                               onchange="app.toggleTask('${task.taskId}')">
                        <label for="task-${task.taskId}"></label>
                    </div>
                    <div class="task-details">
                        <h3 class="task-title">${this.escapeHtml(task.title)}</h3>
                        ${task.description ? `<p class="task-description">${this.escapeHtml(task.description)}</p>` : ''}
                        <small class="task-date">
                            Créée le ${new Date(task.createdAt).toLocaleDateString('fr-FR')}
                        </small>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn-delete" onclick="app.showDeleteConfirmation('${task.taskId}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // === UTILITAIRES ===
    
    async apiCall(method, endpoint, data = null) {
        const token = this.authManager.getIdToken();
        
        const config = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        };
        
        if (data) {
            config.body = JSON.stringify(data);
        }
        
        const response = await fetch(CONFIG.API_ENDPOINT + endpoint, config);
        return await response.json();
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    showError(message, type = 'error') {
        const errorElement = document.getElementById('authError');
        errorElement.textContent = message;
        errorElement.className = type === 'success' ? 'success-message' : 'error-message';
        
        if (message) {
            setTimeout(() => {
                errorElement.textContent = '';
                errorElement.className = 'error-message';
            }, 5000);
        }
    }
}

// Initialiser l'application
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new TodoApp();
});