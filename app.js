const STORAGE_KEY = 'todoTasks_v1';

    const input = document.getElementById('taskInput');
    const addButton = document.getElementById('addButton');
    const taskList = document.getElementById('taskList');
    
    function generateId() {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }
    
    function loadTasks() {
      const rawNew = localStorage.getItem(STORAGE_KEY);
      if (rawNew) {
        try {
          const parsed = JSON.parse(rawNew);
          if (Array.isArray(parsed)) return parsed;
        } catch (e) { console.warn('Could not parse new tasks key', e); }
      }
    
      const fallbacks = ['tasks', 'todoTasks', 'todoList'];
      for (let key of fallbacks) {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        try {
          const parsed = JSON.parse(raw);
    
          if (Array.isArray(parsed)) {
            return parsed.map(item => {
              if (typeof item === 'string') return { id: generateId(), text: item };
              if (item && typeof item === 'object') {
                if (item.id && item.text) return item;
                if (item.text) return { id: generateId(), text: item.text };
              }
              return { id: generateId(), text: String(item) };
            });
          }
    
          if (parsed && typeof parsed === 'object' && (Array.isArray(parsed.todo) || Array.isArray(parsed.completed))) {
            const combined = [];
            if (Array.isArray(parsed.todo)) combined.push(...parsed.todo);
            if (Array.isArray(parsed.completed)) combined.push(...parsed.completed);
            return combined.map(t => (typeof t === 'string') ? { id: generateId(), text: t } : (t.id && t.text ? t : { id: generateId(), text: (t.text || String(t)) }));
          }
        } catch (e) {
          console.warn('Could not parse fallback key', key, e);
        }
      }
    
      return [];
    }
    
    function saveTasks(tasks) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }
   
    let tasks = loadTasks();
   
    function clearDOMList() {
      taskList.innerHTML = '';
    }
    
    function createTaskElement(task) {
      const li = document.createElement('li');
      li.className = 'task-item';
      li.dataset.id = task.id;
    
      const span = document.createElement('span');
      span.textContent = task.text;
      span.style.flex = '1';
    
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'delete-btn'; 
      deleteBtn.textContent = 'Delete';
    
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation(); 
        removeTask(task.id);
      });
    
      li.appendChild(span);
      li.appendChild(deleteBtn);
    
      taskList.insertBefore(li, taskList.firstChild);
    }
    
    function renderTasks() {
      clearDOMList();
      for (const t of tasks) createTaskElement(t);
    }
    
    function addTask(text) {
      const task = { id: generateId(), text: text };
      tasks.unshift(task);           
      saveTasks(tasks);             
      createTaskElement(task);       
    }
    
    function removeTask(id) {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks(tasks);
      const el = taskList.querySelector(`[data-id="${id}"]`);
      if (el) el.remove();
    }
  
    addButton.addEventListener('click', () => {
      const text = input.value.trim();
      if (!text) return;
      addTask(text);
      input.value = '';
      input.focus();
    });
    
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const text = input.value.trim();
        if (!text) return;
        addTask(text);
        input.value = '';
      }
    });
    
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', renderTasks);
    } else {
      renderTasks();
    }
    