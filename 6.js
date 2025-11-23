class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.editingTaskId = null;
        
        this.initializeElements();
        this.bindEvents();
        this.renderTasks();
        this.updateStats();
    }

    initializeElements() {
        // Form elements
        this.taskInput = document.getElementById('taskInput');
        this.taskDescription = document.getElementById('taskDescription');
        this.taskPriority = document.getElementById('taskPriority');
        this.taskDueDate = document.getElementById('taskDueDate');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        
        // Display elements
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        
        // Stats elements
        this.totalCount = document.getElementById('totalCount');
        this.activeCount = document.getElementById('activeCount');
        this.completedCount = document.getElementById('completedCount');
        
        // Modal elements
        this.modal = document.getElementById('editModal');
        this.editTaskInput = document.getElementById('editTaskInput');
        this.editTaskDescription = document.getElementById('editTaskDescription');
        this.editTaskPriority = document.getElementById('editTaskPriority');
        this.editTaskDueDate = document.getElementById('editTaskDueDate');
        this.saveEditBtn = document.getElementById('saveEditBtn');
        this.closeModal = document.querySelector('.close');
    }

    bindEvents() {
        // Add task
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // Filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        // Modal events
        this.saveEditBtn.addEventListener('click', () => this.saveEdit());
        this.closeModal.addEventListener('click', () => this.closeEditModal());
        window.addEventListener('click', (e) => {
            if (e.target === this.modal) this.closeEditModal();
        });
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    addTask() {
        const title = this.taskInput.value.trim();
        if (!title) {
            alert('Please enter a task title');
            return;
        }

        const task = {
            id: this.generateId(),
            title: title,
            description: this.taskDescription.value.trim(),
            priority: this.taskPriority.value,
            dueDate: this.taskDueDate.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.saveToLocalStorage();
        this.clearForm();
        this.renderTasks();
        this.updateStats();
    }

    clearForm() {
        this.taskInput.value = '';
        this.taskDescription.value = '';
        this.taskPriority.value = 'medium';
        this.taskDueDate.value = '';
        this.taskInput.focus();
    }

    editTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        this.editingTaskId = taskId;
        this.editTaskInput.value = task.title;
        this.editTaskDescription.value = task.description || '';
        this.editTaskPriority.value = task.priority;
        this.editTaskDueDate.value = task.dueDate || '';
        
        this.modal.style.display = 'block';
    }

    saveEdit() {
        const title = this.editTaskInput.value.trim();
        if (!title) {
            alert('Please enter a task title');
            return;
        }

        const taskIndex = this.tasks.findIndex(t => t.id === this.editingTaskId);
        if (taskIndex !== -1) {
            this.tasks[taskIndex] = {
                ...this.tasks[taskIndex],
                title: title,
                description: this.editTaskDescription.value.trim(),
                priority: this.editTaskPriority.value,
                dueDate: this.editTaskDueDate.value
            };

            this.saveToLocalStorage();
            this.renderTasks();
            this.closeEditModal();
        }
    }

    closeEditModal() {
        this.modal.style.display = 'none';
        this.editingTaskId = null;
    }

    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(task => task.id !== taskId);
            this.saveToLocalStorage();
            this.renderTasks();
            this.updateStats();
        }
    }

    toggleComplete(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveToLocalStorage();
            this.renderTasks();
            this.updateStats();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.renderTasks();
    }

    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'active':
                return this.tasks.filter(task => !task.completed);
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'high':
                return this.tasks.filter(task => task.priority === 'high');
            default:
                return this.tasks;
        }
    }

    renderTasks() {
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            this.taskList.style.display = 'none';
            this.emptyState.style.display = 'block';
        } else {
            this.taskList.style.display = 'block';
            this.emptyState.style.display = 'none';
            
            this.taskList.innerHTML = filteredTasks.map(task => `
                <div class="task-item ${task.completed ? 'completed' : ''}">
                    <div class="task-header">
                        <div class="task-title">${this.escapeHtml(task.title)}</div>
                        <span class="task-priority priority-${task.priority}">
                            ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                        </span>
                    </div>
                    ${task.description ? `<div class="task-description">${this.escapeHtml(task.description)}</div>` : ''}
                    <div class="task-meta">
                        <span>Created: ${this.formatDate(task.createdAt)}</span>
                        ${task.dueDate ? `<span>Due: ${this.formatDate(task.dueDate)}</span>` : ''}
                    </div>
                    <div class="task-actions">
                        <button class="complete-btn" onclick="taskManager.toggleComplete('${task.id}')">
                            ${task.completed ? 'Undo' : 'Complete'}
                        </button>
                        <button class="edit-btn" onclick="taskManager.editTask('${task.id}')">Edit</button>
                        <button class="delete-btn" onclick="taskManager.deleteTask('${task.id}')">Delete</button>
                    </div>
                </div>
            `).join('');
        }
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const active = total - completed;

        this.totalCount.textContent = total;
        this.activeCount.textContent = active;
        this.completedCount.textContent = completed;
    }

    formatDate(dateString) {
        const options = { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    saveToLocalStorage() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }
}

// Initialize the application
const taskManager = new TaskManager();