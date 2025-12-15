class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentEditingId = null;
        this.isRandomMode = false;
        
        
        this.colorPalette = [
         
            '#FFB6C1', '#FFD700', '#98FB98', '#87CEEB', '#DDA0DD', '#F0E68C', '#E6E6FA', '#FFDEAD',
            '#B0E0E6', '#FFA07A', '#20B2AA', '#DEB887', '#5F9EA0', '#FFDAB9', '#DA70D6', '#CD5C5C',
            
          
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEFF', '#FFCE96', '#FF9A76', '#FF7EB3', '#D8BFD8',
            '#6A0572', '#AB83A1', '#3D5A80', '#98C1D9', '#EE6C4D', '#293241', '#F4A261', '#2A9D8F',
            
           
            '#9B5DE5', '#F15BB5', '#00BBF9', '#00F5D4', '#FB5607', '#FF006E', '#8338EC', '#3A86FF',
            '#FFBE0B', '#38B000', '#7209B7', '#3A0CA3', '#4361EE', '#4CC9F0', '#F72585', '#480CA8',
            
           
            '#264653', '#2A9D8F', '#E9C46A', '#F4A261', '#E76F51', '#606C38', '#283618', '#FEFAE0'
        ];
        
        this.initializeElements();
        this.bindEvents();
        this.renderTasks();
        this.generateTableColorOptions();
    }

    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.tasksList = document.getElementById('tasksList');
        this.changeBgColorBtn = document.getElementById('changeBgColor');
        this.changeTableColorBtn = document.getElementById('changeTableColor');
        
        
        this.bgColorPicker = document.getElementById('bgColorPicker');
        this.tableColorPicker = document.getElementById('tableColorPicker');
        
      
        this.closeBgColorPickerBtn = document.getElementById('closeBgColorPicker');
        this.closeTableColorPickerBtn = document.getElementById('closeTableColorPicker');
        
        
        this.randomColorsBtn = document.getElementById('randomColorsBtn');
        
       
        this.tableColorOptions = document.getElementById('tableColorOptions');
    }

    bindEvents() {
        this.addTaskBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        
       
        this.changeBgColorBtn.addEventListener('click', () => this.openBgColorPicker());
        this.changeTableColorBtn.addEventListener('click', () => this.openTableColorPicker());
        
        this.closeBgColorPickerBtn.addEventListener('click', () => this.closeBgColorPicker());
        this.closeTableColorPickerBtn.addEventListener('click', () => this.closeTableColorPicker());
        
        this.randomColorsBtn.addEventListener('click', () => this.applyRandomColors());
        
      
        document.querySelectorAll('.simple-colors .color-option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.applyBgColor(e.target.dataset.color);
            });
        });
    }

    generateTableColorOptions() {
        this.tableColorOptions.innerHTML = this.colorPalette.map(color => `
            <div class="color-option" data-color="${color}" style="background-color: ${color}" title="${color}"></div>
        `).join('');

        
        document.querySelectorAll('.extended-colors .color-option').forEach(option => {
            option.addEventListener('click', (e) => {
                this.isRandomMode = false;
                document.querySelectorAll('.color-option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                e.target.classList.add('selected');
                this.applyTableColor(e.target.dataset.color);
            });
        });
    }

    addTask() {
        const taskText = this.taskInput.value.trim();
        
        if (taskText === '') {
            alert('Por favor, ingresa una tarea');
            return;
        }

        if (this.currentEditingId !== null) {
            this.updateTask(this.currentEditingId, taskText);
        } else {
            const task = {
                id: Date.now(),
                text: taskText,
                completed: false,
                createdAt: new Date().toLocaleString()
            };
            
            this.tasks.push(task);
            this.saveTasks();
            this.renderTasks();
        }
        
        this.taskInput.value = '';
        this.currentEditingId = null;
        this.addTaskBtn.textContent = 'Agregar Tarea';
        this.removeEditingStyles();
    }

    removeEditingStyles() {
        document.querySelectorAll('.task-editing').forEach(element => {
            element.classList.remove('task-editing');
        });
    }

    deleteTask(id) {
        if (confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveTasks();
            this.renderTasks();
        }
    }

    editTask(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            this.taskInput.value = task.text;
            this.taskInput.focus();
            this.currentEditingId = id;
            this.addTaskBtn.textContent = 'Actualizar Tarea';
            
            this.removeEditingStyles();
            const taskElement = document.querySelector(`[data-id="${id}"]`);
            taskElement.classList.add('task-editing');
        }
    }

    updateTask(id, newText) {
        this.tasks = this.tasks.map(task => 
            task.id === id ? { ...task, text: newText } : task
        );
        this.saveTasks();
        this.renderTasks();
    }

    renderTasks() {
        if (this.tasks.length === 0) {
            this.tasksList.innerHTML = '<p class="no-tasks">No hay tareas pendientes. ¡Agrega una nueva!</p>';
            return;
        }

        this.tasksList.innerHTML = this.tasks.map(task => `
            <div class="task-item ${this.isRandomMode ? 'random-color' : ''}" data-id="${task.id}">
                <div class="task-content">
                    <div class="task-text">${task.text}</div>
                    <small>Creada: ${task.createdAt}</small>
                </div>
                <div class="task-actions">
                    <button class="edit-btn" onclick="taskManager.editTask(${task.id})">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="delete-btn" onclick="taskManager.deleteTask(${task.id})">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </div>
            </div>
        `).join('');

        
        if (this.isRandomMode) {
            this.applyRandomColorsToTasks();
        }
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

  
    openBgColorPicker() {
        this.bgColorPicker.style.display = 'block';
    }

    openTableColorPicker() {
        this.tableColorPicker.style.display = 'block';
    }

    closeBgColorPicker() {
        this.bgColorPicker.style.display = 'none';
    }

    closeTableColorPicker() {
        this.tableColorPicker.style.display = 'none';
    }

    applyBgColor(color) {
        document.body.style.backgroundColor = color;
        localStorage.setItem('backgroundColor', color);
        this.closeBgColorPicker();
    }

    applyTableColor(color) {
        this.isRandomMode = false;
        const taskLists = document.querySelectorAll('.tasks-list');
        taskLists.forEach(list => {
            list.style.backgroundColor = color;
            list.style.backgroundImage = 'none';
        });
        localStorage.setItem('tableColor', color);
        localStorage.removeItem('randomMode');
        this.closeTableColorPicker();
        this.renderTasks();
    }

    applyRandomColors() {
        this.isRandomMode = true;
        localStorage.setItem('randomMode', 'true');
        this.applyRandomColorsToTasks();
        this.closeTableColorPicker();
    }

    applyRandomColorsToTasks() {
        const taskItems = document.querySelectorAll('.task-item');
        
        taskItems.forEach((item, index) => {
            
            const color1 = this.getRandomColor();
            const color2 = this.getComplementaryColor(color1);
            
        
            item.style.setProperty('--color1', color1);
            item.style.setProperty('--color2', color2);
            item.style.background = `linear-gradient(135deg, ${color1}, ${color2})`;
            item.classList.add('random-color');
        });

        const taskLists = document.querySelectorAll('.tasks-list');
        taskLists.forEach(list => {
            list.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        });
    }

    getRandomColor() {
        const letters = '0123456789ABCDEF';
        let color = '#';
        for (let i = 0; i < 6; i++) {
            color += letters[Math.floor(Math.random() * 16)];
        }
        return color;
    }

    getComplementaryColor(hex) {
      
        let r = parseInt(hex.slice(1, 3), 16);
        let g = parseInt(hex.slice(3, 5), 16);
        let b = parseInt(hex.slice(5, 7), 16);

        r = (255 - r).toString(16).padStart(2, '0');
        g = (255 - g).toString(16).padStart(2, '0');
        b = (255 - b).toString(16).padStart(2, '0');

        return `#${r}${g}${b}`;
    }

    loadSavedColors() {
        const savedBgColor = localStorage.getItem('backgroundColor');
        const savedTableColor = localStorage.getItem('tableColor');
        const savedRandomMode = localStorage.getItem('randomMode');
        
        if (savedBgColor) {
            document.body.style.backgroundColor = savedBgColor;
        }
        
        if (savedRandomMode === 'true') {
            this.isRandomMode = true;
            setTimeout(() => {
                this.applyRandomColorsToTasks();
            }, 100);
        } else if (savedTableColor) {
            const taskLists = document.querySelectorAll('.tasks-list');
            taskLists.forEach(list => {
                list.style.backgroundColor = savedTableColor;
            });
        }
    }
}

const taskManager = new TaskManager();

window.addEventListener('load', () => {
    taskManager.loadSavedColors();
});

document.addEventListener('click', (e) => {
    const bgPicker = document.getElementById('bgColorPicker');
    const tablePicker = document.getElementById('tableColorPicker');
    
    if (bgPicker.style.display === 'block' && 
        !bgPicker.contains(e.target) &&
        !e.target.closest('#changeBgColor')) {
        bgPicker.style.display = 'none';
    }
    
    if (tablePicker.style.display === 'block' && 
        !tablePicker.contains(e.target) &&
        !e.target.closest('#changeTableColor')) {
        tablePicker.style.display = 'none';
    }
});