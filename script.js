$(document).ready(function() {
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    
    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }
    
    function renderTasks() {
        const taskList = $('#taskList');
        taskList.empty();
        
        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'active') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
            return true;
        });
        
        if (filteredTasks.length === 0) {
            const emptyState = $('<div class="empty-state">')
                .html('<i>✓</i><p>No tasks found</p>');
            taskList.append(emptyState);
            return;
        }
        
        filteredTasks.forEach((task, index) => {
            const taskItem = $('<li class="list-group-item d-flex align-items-center">')
                .addClass(task.completed ? 'task-completed' : '');
            
            const checkbox = $('<input type="checkbox" class="task-checkbox me-3">')
                .prop('checked', task.completed)
                .on('change', function() {
                    toggleTaskCompletion(task.id);
                });
            
            const taskContent = $('<span class="task-content">').text(task.text);
            
            const taskActions = $('<div class="task-actions">');
            
            const editBtn = $('<button class="btn btn-sm btn-outline-dark me-1">')
                .html('✏️')
                .on('click', function() {
                    enableEditMode(taskItem, task.id);
                });
            
            const deleteBtn = $('<button class="btn btn-sm btn-outline-dark">')
                .html('🗑️')
                .on('click', function() {
                    deleteTask(task.id);
                });
            
            taskActions.append(editBtn, deleteBtn);
            taskItem.append(checkbox, taskContent, taskActions);
            taskList.append(taskItem);
        });
        
        updateTaskCount();
    }
    
    function addTask(text) {
        if (text.trim() === '') return;
        
        const newTask = {
            id: Date.now(),
            text: text.trim(),
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        tasks.push(newTask);
        saveTasks();
        renderTasks();
        $('#taskInput').val('');
    }
    
    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    }
    
    function toggleTaskCompletion(id) {
        tasks = tasks.map(task => {
            if (task.id === id) {
                return { ...task, completed: !task.completed };
            }
            return task;
        });
        
        saveTasks();
        renderTasks();
    }
    
    function enableEditMode(taskItem, id) {
        const taskContent = taskItem.find('.task-content');
        const currentText = taskContent.text();
        
        const editInput = $('<input type="text" class="edit-input">')
            .val(currentText);
        
        taskContent.replaceWith(editInput);
        editInput.focus();
        
        const saveEdit = function() {
            const newText = editInput.val().trim();
            if (newText !== '') {
                tasks = tasks.map(task => {
                    if (task.id === id) {
                        return { ...task, text: newText };
                    }
                    return task;
                });
                
                saveTasks();
                renderTasks();
            } else {
                deleteTask(id);
            }
        };
        
        editInput.on('blur', saveEdit);
        editInput.on('keypress', function(e) {
            if (e.which === 13) {
                saveEdit();
            }
        });
    }
    
    function updateTaskCount() {
        const activeTasks = tasks.filter(task => !task.completed).length;
        const taskCountText = `${activeTasks} ${activeTasks === 1 ? 'task' : 'tasks'} remaining`;
        $('#taskCount').text(taskCountText);
    }
    
    function setFilter(filter) {
        currentFilter = filter;
        $('.filter-btn').removeClass('active');
        $(`.filter-btn[data-filter="${filter}"]`).addClass('active');
        renderTasks();
    }
    
    function clearCompletedTasks() {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }
    
    $('#addTaskBtn').on('click', function() {
        addTask($('#taskInput').val());
    });
    
    $('#taskInput').on('keypress', function(e) {
        if (e.which === 13) {
            addTask($(this).val());
        }
    });
    
    $('.filter-btn').on('click', function() {
        const filter = $(this).data('filter');
        setFilter(filter);
    });
    
    $('#clearCompleted').on('click', clearCompletedTasks);
    
    renderTasks();
});