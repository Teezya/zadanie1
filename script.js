/**
 * ============================================
 * ПЛАНИРОВАНИЕ ЗАНЯТОСТИ СОТРУДНИКОВ
 * ============================================
 * 
 * Чистый JavaScript без фреймворков
 * Хранение данных в localStorage
 */

// ============================================
// КОНСТАНТЫ И КОНФИГУРАЦИЯ
// ============================================

const STORAGE_KEYS = {
    USERS: 'ems_users',
    ENTRIES: 'ems_entries',
    CURRENT_USER: 'ems_current_user'
};

const ENTRY_TYPES = {
    WORK: { value: 'work', label: 'Работа', color: '#dbeafe', textColor: '#1e40af' },
    VACATION: { value: 'vacation', label: 'Отпуск', color: '#d1fae5', textColor: '#065f46' },
    SICK: { value: 'sick', label: 'Больничный', color: '#fee2e2', textColor: '#991b1b' },
    BUSINESS: { value: 'business', label: 'Командировка', color: '#fef3c7', textColor: '#92400e' }
};

const ROLES = {
    ADMIN: 'admin',
    EMPLOYEE: 'employee'
};

// ============================================
// СОСТОЯНИЕ ПРИЛОЖЕНИЯ
// ============================================

let appState = {
    currentUser: null,
    users: [],
    entries: [],
    calendarView: 'week', // day, week, month
    currentDate: new Date(),
    selectedEmployee: null
};

// ============================================
// ИНИЦИАЛИЗАЦИЯ ДАННЫХ
// ============================================

/**
 * Инициализация начальных данных (демо-данные)
 */
function initializeData() {
    // Проверяем, есть ли уже данные
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        // Создаем демо-пользователей
        const defaultUsers = [
            {
                id: 'admin_1',
                login: 'admin',
                password: 'admin',
                fullName: 'Администратор Системы',
                role: ROLES.ADMIN,
                position: 'HR-менеджер'
            }
        ];

        // Добавляем 30 сотрудников
        const positions = ['Разработчик', 'Дизайнер', 'Менеджер', 'Аналитик', 'Тестировщик', 'DevOps'];
        const firstNames = ['Александр', 'Елена', 'Дмитрий', 'Анна', 'Сергей', 'Мария', 'Андрей', 'Ольга', 'Иван', 'Наталья'];
        const lastNames = ['Иванов', 'Петров', 'Сидоров', 'Смирнов', 'Кузнецов', 'Волков', 'Лебедев', 'Соколов', 'Попов', 'Новиков'];

        for (let i = 1; i <= 30; i++) {
            const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
            const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
            const position = positions[Math.floor(Math.random() * positions.length)];
            
            defaultUsers.push({
                id: `emp_${i}`,
                login: `employee${i}`,
                password: '123456',
                fullName: `${lastName} ${firstName}`,
                role: ROLES.EMPLOYEE,
                position: position
            });
        }

        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
    }

    if (!localStorage.getItem(STORAGE_KEYS.ENTRIES)) {
        localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify([]));
    }
}

/**
 * Загрузка данных из localStorage
 */
function loadData() {
    appState.users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
    appState.entries = JSON.parse(localStorage.getItem(STORAGE_KEYS.ENTRIES)) || [];
    
    const savedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (savedUser) {
        appState.currentUser = JSON.parse(savedUser);
    }
}

/**
 * Сохранение данных в localStorage
 */
function saveData() {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(appState.users));
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(appState.entries));
    if (appState.currentUser) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(appState.currentUser));
    }
}

// ============================================
// АВТОРИЗАЦИЯ
// ============================================

/**
 * Инициализация страницы авторизации
 */
function initAuthPage() {
    initializeData();
    loadData();
    
    // Если уже авторизован - редирект на дашборд
    if (appState.currentUser) {
        window.location.href = 'dashboard.html';
        return;
    }

    // Обработчик формы входа
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
}

/**
 * Обработка входа
 */
function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    
    const user = appState.users.find(u => u.login === username && u.password === password);
    
    if (user) {
        appState.currentUser = user;
        saveData();
        window.location.href = 'dashboard.html';
    } else {
        errorMessage.textContent = 'Неверный логин или пароль';
    }
}

/**
 * Выход из системы
 */
function logout() {
    appState.currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    window.location.href = 'index.html';
}

// ============================================
// ДАШБОРД
// ============================================

/**
 * Инициализация дашборда
 */
function initDashboard() {
    initializeData();
    loadData();
    
    // Проверка авторизации
    if (!appState.currentUser) {
        window.location.href = 'index.html';
        return;
    }

    // Отображение информации о пользователе
    document.getElementById('currentUser').textContent = 
        `${appState.currentUser.fullName} (${appState.currentUser.role === ROLES.ADMIN ? 'Админ' : 'Сотрудник'})`;
    
    // Настройка интерфейса в зависимости от роли
    if (appState.currentUser.role === ROLES.ADMIN) {
        document.getElementById('adminSidebar').style.display = 'block';
        renderEmployeeList();
        // Для админа показываем таблицу статусов
        const statusSection = document.querySelector('.today-tomorrow-section');
        if (statusSection) statusSection.style.display = 'block';
    } else {
        // Для сотрудника скрываем выбор сотрудника в форме
        document.getElementById('employeeSelectGroup').style.display = 'none';
        // Скрываем таблицу со статусом всех сотрудников
        const statusSection = document.querySelector('.today-tomorrow-section');
        if (statusSection) statusSection.style.display = 'none';
        // Устанавливаем фильтр на свои записи
        appState.selectedEmployee = appState.currentUser.id;
    }
    
    // Заполнение select сотрудников
    populateEmployeeSelect();
    
    // Рендер таблицы статусов (только для админа, но скрыем для сотрудников)
    if (appState.currentUser.role === ROLES.ADMIN) {
        renderStatusTable();
    }
    
    // Рендер календаря
    renderCalendar();
    
    // Обработчики форм
    setupFormHandlers();
    
    // Обработчик поиска сотрудников (для админа)
    if (appState.currentUser.role === ROLES.ADMIN) {
        const searchInput = document.getElementById('employeeSearch');
        if (searchInput) {
            searchInput.addEventListener('input', filterEmployeeList);
        }
    }
}

/**
 * Заполнение выпадающего списка сотрудников
 */
function populateEmployeeSelect() {
    const select = document.getElementById('entryEmployee');
    if (!select) return;
    
    select.innerHTML = '';
    
    // Для админа - все сотрудники, для сотрудника - только себя
    const availableUsers = appState.currentUser.role === ROLES.ADMIN 
        ? appState.users.filter(u => u.role === ROLES.EMPLOYEE)
        : [appState.currentUser];
    
    availableUsers.forEach(user => {
        const option = document.createElement('option');
        option.value = user.id;
        option.textContent = user.fullName;
        select.appendChild(option);
    });
}

// ============================================
// УПРАВЛЕНИЕ СОТРУДНИКАМИ (АДМИН)
// ============================================

/**
 * Отображение списка сотрудников
 */
function renderEmployeeList() {
    const container = document.getElementById('employeeList');
    if (!container) return;
    
    const employees = appState.users.filter(u => u.role === ROLES.EMPLOYEE);
    
    container.innerHTML = employees.map(emp => `
        <div class="employee-item ${appState.selectedEmployee === emp.id ? 'active' : ''}" 
             ondblclick="openEmployeeModal('${emp.id}')">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;">
                <div style="flex: 1; cursor: pointer; min-width: 0;" onclick="selectEmployee('${emp.id}')">
                    <div class="employee-name">${emp.fullName}</div>
                    <div class="employee-position">${emp.position || 'Сотрудник'}</div>
                </div>
                <div class="employee-actions">
                    <button onclick="event.stopPropagation(); openEmployeeModal('${emp.id}')" 
                            title="Редактировать">✎️</button>
                    <button onclick="event.stopPropagation(); deleteEmployee('${emp.id}')" 
                            title="Удалить">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
}

/**
 * Фильтрация списка сотрудников
 */
function filterEmployeeList(e) {
    const searchText = e.target.value.toLowerCase();
    const items = document.querySelectorAll('.employee-item');
    
    items.forEach(item => {
        const fullName = item.querySelector('.employee-name').textContent.toLowerCase();
        const position = item.querySelector('.employee-position').textContent.toLowerCase();
        
        const matches = fullName.includes(searchText) || position.includes(searchText);
        item.style.display = matches ? 'block' : 'none';
    });
}

/**
 * Выбор сотрудника для фильтрации
 */
function selectEmployee(empId) {
    appState.selectedEmployee = appState.selectedEmployee === empId ? null : empId;
    renderEmployeeList();
    renderCalendar();
}

/**
 * Открытие модального окна сотрудника
 */
function openEmployeeModal(employeeId = null) {
    const modal = document.getElementById('employeeModal');
    const form = document.getElementById('employeeForm');
    const title = document.getElementById('employeeModalTitle');
    const deleteBtn = document.getElementById('deleteEmployeeBtn');
    const resetPasswordBtn = document.getElementById('resetPasswordBtn');
    
    form.reset();
    document.getElementById('employeeId').value = '';
    
    if (employeeId) {
        const employee = appState.users.find(u => u.id === employeeId);
        if (employee) {
            title.textContent = 'Редактирование сотрудника';
            document.getElementById('employeeId').value = employee.id;
            document.getElementById('empFullName').value = employee.fullName;
            document.getElementById('empLogin').value = employee.login;
            document.getElementById('empPosition').value = employee.position || '';
            // Пароль не заполняем для безопасности
            document.getElementById('empPassword').required = false;
            document.getElementById('empPassword').placeholder = 'Оставьте пустым, чтобы не менять пароль';
            deleteBtn.style.display = 'inline-flex';
            resetPasswordBtn.style.display = 'inline-block';
            resetPasswordBtn.onclick = () => resetEmployeePassword(employee.id);
        }
    } else {
        title.textContent = 'Новый сотрудник';
        document.getElementById('empPassword').required = true;
        document.getElementById('empPassword').placeholder = 'Минимум 6 символов';
        deleteBtn.style.display = 'none';
        resetPasswordBtn.style.display = 'none';
    }
    
    modal.classList.add('active');
}

/**
 * Сохранение сотрудника
 */
function saveEmployee(e) {
    e.preventDefault();
    
    const id = document.getElementById('employeeId').value;
    const fullName = document.getElementById('empFullName').value.trim();
    const login = document.getElementById('empLogin').value.trim();
    const password = document.getElementById('empPassword').value;
    const position = document.getElementById('empPosition').value.trim();
    
    // Проверка уникальности логина
    const existingUser = appState.users.find(u => u.login === login && u.id !== id);
    if (existingUser) {
        alert('Пользователь с таким логином уже существует');
        return;
    }
    
    if (id) {
        // Редактирование
        const index = appState.users.findIndex(u => u.id === id);
        if (index !== -1) {
            appState.users[index] = {
                ...appState.users[index],
                fullName,
                login,
                position,
                ...(password && { password }) // Обновляем пароль только если введен новый
            };
        }
    } else {
        // Создание
        const newUser = {
            id: 'emp_' + Date.now(),
            login,
            password: password || '123456',
            fullName,
            role: ROLES.EMPLOYEE,
            position
        };
        appState.users.push(newUser);
    }
    
    saveData();
    closeModal('employeeModal');
    renderEmployeeList();
    populateEmployeeSelect();
    renderStatusTable();
    renderCalendar();
}

/**
 * Удаление сотрудника
 */
function deleteCurrentEmployee() {
    const id = document.getElementById('employeeId').value;
    if (!id) return;
    
    if (!confirm('Удалить сотрудника? Все его записи также будут удалены.')) return;
    
    // Удаляем сотрудника
    appState.users = appState.users.filter(u => u.id !== id);
    
    // Удаляем все записи сотрудника
    appState.entries = appState.entries.filter(e => e.employeeId !== id);
    
    saveData();
    closeModal('employeeModal');
    renderEmployeeList();
    populateEmployeeSelect();
    renderStatusTable();
    renderCalendar();
}

/**
 * Удаление сотрудника (из списка)
 */
function deleteEmployee(employeeId) {
    const employee = appState.users.find(u => u.id === employeeId);
    if (!employee) return;
    
    if (!confirm(`Удалить сотрудника ${employee.fullName}? Все его записи также будут удалены.`)) return;
    
    // Удаляем сотрудника
    appState.users = appState.users.filter(u => u.id !== employeeId);
    
    // Удаляем все записи сотрудника
    appState.entries = appState.entries.filter(e => e.employeeId !== employeeId);
    
    saveData();
    renderEmployeeList();
    populateEmployeeSelect();
    renderStatusTable();
    renderCalendar();
}

/**
 * Сброс пароля сотрудника
 */
function resetEmployeePassword(employeeId) {
    const employee = appState.users.find(u => u.id === employeeId);
    if (!employee) return;
    
    if (!confirm(`Сбросить пароль для ${employee.fullName} на 123456?`)) return;
    
    employee.password = '123456';
    saveData();
    
    alert(`Пароль для ${employee.fullName} успешно сброшен на 123456`);
    document.getElementById('empPassword').value = '';
}

// ============================================
// ТАБЛИЦА СТАТУСОВ (СЕГОДНЯ/ЗАВТРА)
// ============================================

/**
 * Получение записи на конкретную дату
 */
function getEntryForDate(employeeId, date) {
    const dateStr = formatDateISO(date);
    return appState.entries.find(e => 
        e.employeeId === employeeId && e.date === dateStr
    );
}

/**
 * Форматирование даты в ISO (YYYY-MM-DD)
 */
function formatDateISO(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * Получение названия типа записи
 */
function getEntryTypeLabel(type) {
    return ENTRY_TYPES[type.toUpperCase()]?.label || type;
}

/**
 * Получение класса статуса
 */
function getStatusClass(type) {
    return `status-${type}`;
}

/**
 * Рендер таблицы статусов
 */
function renderStatusTable() {
    const tbody = document.getElementById('statusTableBody');
    if (!tbody) return;
    
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const employees = appState.users.filter(u => u.role === ROLES.EMPLOYEE);
    
    tbody.innerHTML = employees.map(emp => {
        const todayEntry = getEntryForDate(emp.id, today);
        const tomorrowEntry = getEntryForDate(emp.id, tomorrow);
        
        const todayText = todayEntry 
            ? `${getEntryTypeLabel(todayEntry.type)}${todayEntry.time ? ' (' + todayEntry.time + ')' : ''}`
            : '—';
        const tomorrowText = tomorrowEntry
            ? `${getEntryTypeLabel(tomorrowEntry.type)}${tomorrowEntry.time ? ' (' + tomorrowEntry.time + ')' : ''}`
            : '—';
        
        const statusType = todayEntry?.type || 'none';
        
        return `
            <tr>
                <td>
                    <div style="font-weight: 600;">${emp.fullName}</div>
                    <div style="font-size: 0.85rem; color: var(--text-secondary);">${emp.position || ''}</div>
                </td>
                <td>${todayText}</td>
                <td>${tomorrowText}</td>
                <td>
                    <span class="status-badge ${getStatusClass(statusType)}">
                        ${todayEntry ? getEntryTypeLabel(todayEntry.type) : 'Нет данных'}
                    </span>
                </td>
            </tr>
        `;
    }).join('');
}

// ============================================
// КАЛЕНДАРЬ
// ============================================

/**
 * Переключение вида календаря
 */
function setCalendarView(view) {
    appState.calendarView = view;
    
    // Обновляем активную кнопку
    document.querySelectorAll('.btn-view').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`btn${view.charAt(0).toUpperCase() + view.slice(1)}`).classList.add('active');
    
    renderCalendar();
}

/**
 * Навигация по датам
 */
function navigateDate(direction) {
    const current = appState.currentDate;
    
    switch (appState.calendarView) {
        case 'day':
            current.setDate(current.getDate() + direction);
            break;
        case 'week':
            current.setDate(current.getDate() + (direction * 7));
            break;
        case 'month':
            current.setMonth(current.getMonth() + direction);
            break;
    }
    
    renderCalendar();
}

/**
 * Перейти на сегодня
 */
function goToToday() {
    appState.currentDate = new Date();
    renderCalendar();
}

/**
 * Форматирование даты для отображения
 */
function formatDateDisplay(date, options = {}) {
    const d = new Date(date);
    const defaultOptions = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return d.toLocaleDateString('ru-RU', { ...defaultOptions, ...options });
}

/**
 * Получение массива дней недели
 */
function getWeekDays(startDate) {
    const days = [];
    const start = new Date(startDate);
    const dayOfWeek = start.getDay();
    const diff = start.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Начинаем с понедельника
    start.setDate(diff);
    
    for (let i = 0; i < 7; i++) {
        const day = new Date(start);
        day.setDate(start.getDate() + i);
        days.push(day);
    }
    return days;
}

/**
 * Рендер календаря
 */
function renderCalendar() {
    const container = document.getElementById('calendarContainer');
    const dateLabel = document.getElementById('currentDateLabel');
    if (!container || !dateLabel) return;
    
    const current = new Date(appState.currentDate);
    
    switch (appState.calendarView) {
        case 'month':
            renderMonthView(container, current);
            dateLabel.textContent = current.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
            break;
        case 'week':
            renderWeekView(container, current);
            const weekDays = getWeekDays(current);
            dateLabel.textContent = `${formatDateDisplay(weekDays[0], { day: 'numeric', month: 'short' })} — ${formatDateDisplay(weekDays[6], { day: 'numeric', month: 'short', year: 'numeric' })}`;
            break;
        case 'day':
            renderDayView(container, current);
            dateLabel.textContent = formatDateDisplay(current, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            break;
    }
}

/**
 * Рендер месячного вида
 */
function renderMonthView(container, date) {
    const year = date.getFullYear();
    const month = date.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - ((firstDay.getDay() + 6) % 7)); // Понедельник
    
    let html = '<div class="calendar-month">';
    
    // Заголовки дней недели
    const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    weekDays.forEach(day => {
        html += `<div class="calendar-month-header">${day}</div>`;
    });
    
    // Дни
    const today = new Date();
    const currentDateStr = formatDateISO(today);
    
    for (let i = 0; i < 42; i++) { // 6 недель
        const cellDate = new Date(startDate);
        cellDate.setDate(startDate.getDate() + i);
        
        const isCurrentMonth = cellDate.getMonth() === month;
        const isToday = formatDateISO(cellDate) === currentDateStr;
        const dateStr = formatDateISO(cellDate);
        
        // Фильтрация записей
        let dayEntries = appState.entries.filter(e => e.date === dateStr);
        if (appState.selectedEmployee) {
            dayEntries = dayEntries.filter(e => e.employeeId === appState.selectedEmployee);
        }
        
        const entriesHtml = dayEntries.map(entry => {
            const emp = appState.users.find(u => u.id === entry.employeeId);
            const type = ENTRY_TYPES[entry.type.toUpperCase()];
            return `
                <div class="day-entry type-${entry.type}" 
                     style="background: ${type?.color || '#eee'}; color: ${type?.textColor || '#333'};"
                     onclick="event.stopPropagation(); openEntryModal('${entry.id}')">
                    ${appState.currentUser.role === ROLES.ADMIN ? (emp?.fullName.split(' ')[0] + ': ') : ''}
                    ${type?.label || entry.type}
                </div>
            `;
        }).join('');
        
        html += `
            <div class="calendar-day ${!isCurrentMonth ? 'other-month' : ''} ${isToday ? 'today' : ''}" 
                 onclick="openEntryModal(null, '${dateStr}')">
                <div class="day-number">${cellDate.getDate()}</div>
                <div class="day-entries">${entriesHtml}</div>
            </div>
        `;
    }
    
    html += '</div>';
    container.innerHTML = html;
}

/**
 * Рендер недельного вида
 */
function renderWeekView(container, date) {
    const weekDays = getWeekDays(date);
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const today = new Date();
    
    let html = '<div class="calendar-week">';
    
    // Заголовки
    html += '<div class="calendar-week-header" style="grid-column: 1;"></div>';
    weekDays.forEach((day, index) => {
        const isToday = formatDateISO(day) === formatDateISO(today);
        const dayName = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'][index];
        html += `
            <div class="calendar-week-header ${isToday ? 'today-header' : ''}">
                ${dayName}, ${day.getDate()}
            </div>
        `;
    });
    
    // Ячейки
    hours.forEach(hour => {
        html += `<div class="calendar-week-time">${String(hour).padStart(2, '0')}:00</div>`;
        
        weekDays.forEach(day => {
            const dateStr = formatDateISO(day);
            const isToday = dateStr === formatDateISO(today);
            
            // Записи на этот день/время
            let entries = appState.entries.filter(e => {
                if (e.date !== dateStr) return false;
                if (!e.time) return false;
                const entryHour = parseInt(e.time.split(':')[0]);
                return entryHour === hour;
            });
            
            if (appState.selectedEmployee) {
                entries = entries.filter(e => e.employeeId === appState.selectedEmployee);
            }
            
            const entriesHtml = entries.map(entry => {
                const emp = appState.users.find(u => u.id === entry.employeeId);
                const type = ENTRY_TYPES[entry.type.toUpperCase()];
                return `
                    <div class="day-entry type-${entry.type}" 
                         style="background: ${type?.color || '#eee'}; color: ${type?.textColor || '#333'}; margin: 2px 0;"
                         onclick="event.stopPropagation(); openEntryModal('${entry.id}')">
                        ${emp?.fullName.split(' ')[0]}: ${type?.label}
                    </div>
                `;
            }).join('');
            
            html += `
                <div class="calendar-week-cell ${isToday ? 'today' : ''}" 
                     onclick="openEntryModal(null, '${dateStr}', '${String(hour).padStart(2, '0')}:00')">
                    ${entriesHtml}
                </div>
            `;
        });
    });
    
    html += '</div>';
    container.innerHTML = html;
}

/**
 * Рендер недельного вида (по дням, не по часам)
 */
function renderWeekView(container, date) {
    const weekDays = getWeekDays(date);
    const today = new Date();
    
    let html = '<div class="calendar-week">';
    
    weekDays.forEach((day, index) => {
        const dateStr = formatDateISO(day);
        const isToday = dateStr === formatDateISO(today);
        const dayNames = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
        
        // Фильтрация записей на этот день
        let dayEntries = appState.entries.filter(e => e.date === dateStr);
        if (appState.selectedEmployee) {
            dayEntries = dayEntries.filter(e => e.employeeId === appState.selectedEmployee);
        }
        
        // Сортировка по времени (если есть) или по типу
        dayEntries.sort((a, b) => {
            if (a.time && b.time) return a.time.localeCompare(b.time);
            if (a.time) return -1;
            if (b.time) return 1;
            return 0;
        });
        
        const entriesHtml = dayEntries.length > 0 
            ? dayEntries.map(entry => {
                const emp = appState.users.find(u => u.id === entry.employeeId);
                const type = ENTRY_TYPES[entry.type.toUpperCase()];
                return `
                    <div class="week-entry type-${entry.type}" 
                         style="background: ${type?.color || '#eee'}; color: ${type?.textColor || '#333'}; border-left-color: ${type?.textColor || '#333'};"
                         onclick="event.stopPropagation(); openEntryModal('${entry.id}')">
                        <div class="week-entry-header">
                            <span>${type?.label || entry.type}</span>
                            ${entry.time ? `<span class="week-entry-time">🕐 ${entry.time}</span>` : ''}
                        </div>
                        ${entry.description ? `<div class="week-entry-desc">${entry.description}</div>` : ''}
                        ${appState.currentUser.role === ROLES.ADMIN ? 
                            `<div class="week-entry-employee">👤 ${emp?.fullName || 'Неизвестно'}</div>` : ''}
                    </div>
                `;
            }).join('')
            : `<div class="add-entry-hint" onclick="openEntryModal(null, '${dateStr}')">
                 + Добавить запись
               </div>`;
        
        html += `
            <div class="calendar-week-day">
                <div class="calendar-week-header-day ${isToday ? 'today' : ''}">
                    <div class="day-name">${dayNames[index]}</div>
                    <div class="day-number">${day.getDate()} ${day.toLocaleDateString('ru-RU', { month: 'short' })}</div>
                </div>
                <div class="calendar-week-content" onclick="openEntryModal(null, '${dateStr}')">
                    ${entriesHtml}
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

/**
 * Рендер дневного вида (улучшенный)
 */
function renderDayView(container, date) {
    const dateStr = formatDateISO(date);
    const today = new Date();
    const isToday = dateStr === formatDateISO(today);
    
    // Фильтрация записей
    let dayEntries = appState.entries.filter(e => e.date === dateStr);
    if (appState.selectedEmployee) {
        dayEntries = dayEntries.filter(e => e.employeeId === appState.selectedEmployee);
    }
    
    // Сортировка по времени
    dayEntries.sort((a, b) => {
        if (a.time && b.time) return a.time.localeCompare(b.time);
        if (a.time) return -1;
        if (b.time) return 1;
        return 0;
    });
    
    const entriesHtml = dayEntries.length > 0 
        ? dayEntries.map(entry => {
            const emp = appState.users.find(u => u.id === entry.employeeId);
            const type = ENTRY_TYPES[entry.type.toUpperCase()];
            return `
                <div class="day-entry-card ${entry.type}" onclick="openEntryModal('${entry.id}')">
                    <div class="entry-card-header">
                        <span class="entry-card-type type-${entry.type}">
                            ${type?.label || entry.type}
                        </span>
                        ${entry.time ? `<span class="entry-card-time">🕐 ${entry.time}</span>` : ''}
                    </div>
                    <div class="entry-card-employee">👤 ${emp?.fullName || 'Неизвестно'}</div>
                    ${entry.description ? `<div class="entry-card-description">${entry.description}</div>` : ''}
                </div>
            `;
        }).join('')
        : `
            <div class="empty-state" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">📭</div>
                <p>Нет записей на этот день</p>
                <button onclick="openEntryModal(null, '${dateStr}')" class="btn btn-primary mt-4">
                    Добавить первую запись
                </button>
            </div>
        `;
    
    // Добавляем кнопку "Добавить" если есть записи
    const addButton = dayEntries.length > 0 
        ? `<div style="grid-column: 1 / -1; text-align: center; margin-top: 20px;">
             <button onclick="openEntryModal(null, '${dateStr}')" class="btn btn-primary">
               + Добавить ещё запись
             </button>
           </div>`
        : '';
    
    container.innerHTML = `
        <div class="calendar-day-view">
            <div class="day-view-header">
                <div class="day-view-date">${formatDateDisplay(date, { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                <div class="day-view-weekday">${isToday ? 'Сегодня' : date.toLocaleDateString('ru-RU', { weekday: 'long' })}</div>
            </div>
            <div class="day-view-entries">
                ${entriesHtml}
                ${addButton}
            </div>
        </div>
    `;
}
// ============================================
// УПРАВЛЕНИЕ ЗАПИСЯМИ
// ============================================

/**
 * Открытие модального окна записи
 */
function openEntryModal(entryId = null, dateStr = null, timeStr = null) {
    const modal = document.getElementById('entryModal');
    const form = document.getElementById('entryForm');
    const title = document.getElementById('entryModalTitle');
    const deleteBtn = document.getElementById('deleteEntryBtn');
    
    form.reset();
    document.getElementById('entryId').value = '';
    
    // Установка даты по умолчанию
    if (dateStr) {
        document.getElementById('entryDate').value = dateStr;
    } else {
        document.getElementById('entryDate').value = formatDateISO(new Date());
    }
    
    // Установка времени по умолчанию
    if (timeStr) {
        document.getElementById('entryTime').value = timeStr;
    }
    
    if (entryId) {
        // Редактирование существующей записи
        const entry = appState.entries.find(e => e.id === entryId);
        if (!entry) return;
        
        // Проверка прав доступа
        const canEdit = appState.currentUser.role === ROLES.ADMIN || 
                       entry.employeeId === appState.currentUser.id;
        if (!canEdit) {
            alert('У вас нет прав для редактирования этой записи');
            return;
        }
        
        title.textContent = 'Редактирование записи';
        document.getElementById('entryId').value = entry.id;
        document.getElementById('entryEmployee').value = entry.employeeId;
        document.getElementById('entryDate').value = entry.date;
        document.getElementById('entryType').value = entry.type;
        document.getElementById('entryTime').value = entry.time || '';
        document.getElementById('entryDescription').value = entry.description || '';
        
        // Показываем кнопку удаления только если есть права
        deleteBtn.style.display = canEdit ? 'inline-flex' : 'none';
    } else {
        // Новая запись
        title.textContent = 'Новая запись';
        
        // Для сотрудника автоматически выбираем себя
        if (appState.currentUser.role === ROLES.EMPLOYEE) {
            document.getElementById('entryEmployee').value = appState.currentUser.id;
        }
        
        deleteBtn.style.display = 'none';
    }
    
    modal.classList.add('active');
}

/**
 * Сохранение записи
 */
function saveEntry(e) {
    e.preventDefault();
    
    const id = document.getElementById('entryId').value;
    const employeeId = document.getElementById('entryEmployee').value;
    const date = document.getElementById('entryDate').value;
    const type = document.getElementById('entryType').value;
    const time = document.getElementById('entryTime').value;
    const description = document.getElementById('entryDescription').value.trim();
    
    // Проверка прав для сотрудника
    if (appState.currentUser.role === ROLES.EMPLOYEE && employeeId !== appState.currentUser.id) {
        alert('Вы можете создавать записи только для себя');
        return;
    }
    
    if (id) {
        // Редактирование - проверяем права
        const existingEntry = appState.entries.find(e => e.id === id);
        if (existingEntry) {
            const canEdit = appState.currentUser.role === ROLES.ADMIN || 
                           existingEntry.employeeId === appState.currentUser.id;
            if (!canEdit) {
                alert('Нет прав для редактирования');
                return;
            }
        }
        
        // Обновление
        const index = appState.entries.findIndex(e => e.id === id);
        if (index !== -1) {
            appState.entries[index] = {
                ...appState.entries[index],
                employeeId,
                date,
                type,
                time: time || null,
                description
            };
        }
    } else {
        // Создание
        const newEntry = {
            id: 'entry_' + Date.now(),
            employeeId,
            date,
            type,
            time: time || null,
            description,
            createdAt: new Date().toISOString()
        };
        appState.entries.push(newEntry);
    }
    
    saveData();
    closeModal('entryModal');
    if (appState.currentUser.role === ROLES.ADMIN) {
        renderStatusTable();
    }
    renderCalendar();
}

/**
 * Удаление записи
 */
function deleteCurrentEntry() {
    const id = document.getElementById('entryId').value;
    if (!id) return;
    
    const entry = appState.entries.find(e => e.id === id);
    if (!entry) return;
    
    // Проверка прав
    const canDelete = appState.currentUser.role === ROLES.ADMIN || 
                     entry.employeeId === appState.currentUser.id;
    if (!canDelete) {
        alert('Нет прав для удаления');
        return;
    }
    
    if (!confirm('Удалить эту запись?')) return;
    
    appState.entries = appState.entries.filter(e => e.id !== id);
    saveData();
    closeModal('entryModal');
    if (appState.currentUser.role === ROLES.ADMIN) {
        renderStatusTable();
    }
    renderCalendar();
}

// ============================================
// УТИЛИТЫ
// ============================================

/**
 * Закрытие модального окна
 */
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

/**
 * Настройка обработчиков форм
 */
function setupFormHandlers() {
    // Форма записи
    const entryForm = document.getElementById('entryForm');
    if (entryForm) {
        entryForm.addEventListener('submit', saveEntry);
    }
    
    // Форма сотрудника
    const employeeForm = document.getElementById('employeeForm');
    if (employeeForm) {
        employeeForm.addEventListener('submit', saveEmployee);
    }
    
    // Закрытие модалок по клику вне контента
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });
    
    // Закрытие по Escape
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                modal.classList.remove('active');
            });
        }
    });
}

/**
 * Экспорт таблицы статусов в CSV (открывается в Excel)
 */
function exportToExcel() {
    if (!appState.currentUser || appState.currentUser.role !== ROLES.ADMIN) {
        alert('Доступно только для администратора');
        return;
    }

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Собираем строки для экспорта
    const rows = [];
    rows.push(['ID', 'Сотрудник', 'Должность', 'Сегодня (тип)', 'Сегодня (время)', 'Завтра (тип)', 'Завтра (время)', 'Статус']);

    const employees = appState.users.filter(u => u.role === ROLES.EMPLOYEE);
    employees.forEach(emp => {
        const todayEntry = getEntryForDate(emp.id, today);
        const tomorrowEntry = getEntryForDate(emp.id, tomorrow);

        const todayType = todayEntry ? getEntryTypeLabel(todayEntry.type) : '';
        const todayTime = todayEntry && todayEntry.time ? todayEntry.time : '';
        const tomorrowType = tomorrowEntry ? getEntryTypeLabel(tomorrowEntry.type) : '';
        const tomorrowTime = tomorrowEntry && tomorrowEntry.time ? tomorrowEntry.time : '';
        const status = todayEntry ? getEntryTypeLabel(todayEntry.type) : '';

        rows.push([emp.id, emp.fullName, emp.position || '', todayType, todayTime, tomorrowType, tomorrowTime, status]);
    });

    const filename = `status_export_${formatDateISO(today)}.xlsx`;

    // Если доступна библиотека XLSX (SheetJS) — создаём реальный .xlsx
    if (typeof XLSX !== 'undefined') {
        try {
            const ws = XLSX.utils.aoa_to_sheet(rows);
            // Подсказка ширин колонок
            ws['!cols'] = [{ wch: 12 }, { wch: 28 }, { wch: 18 }, { wch: 20 }, { wch: 12 }, { wch: 20 }, { wch: 12 }, { wch: 14 }];
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Статус');
            XLSX.writeFile(wb, filename);
            return;
        } catch (err) {
            console.error('XLSX export error:', err);
            // fallthrough to CSV fallback
        }
    }

    // Fallback: CSV с BOM (для Excel)
    const csv = rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\r\n');
    const blob = new Blob(["\uFEFF", csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.replace('.xlsx', '.csv');
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}


// ============================================
// ГЛОБАЛЬНЫЕ ФУНКЦИИ (для onclick в HTML)
// ============================================

// Делаем функции доступными глобально
window.logout = logout;
window.setCalendarView = setCalendarView;
window.navigateDate = navigateDate;
window.goToToday = goToToday;
window.openEntryModal = openEntryModal;
window.openEmployeeModal = openEmployeeModal;
window.closeModal = closeModal;
window.deleteCurrentEntry = deleteCurrentEntry;
window.deleteCurrentEmployee = deleteCurrentEmployee;
window.deleteEmployee = deleteEmployee;
window.resetEmployeePassword = resetEmployeePassword;
window.selectEmployee = selectEmployee;
window.exportToExcel = exportToExcel;
/**
 * Экспорт отчета за месяц: матрица по сотрудникам + лист с записями
 * Формат ввода: YYYY-MM (по умолчанию месяц в appState.currentDate)
 */
function exportMonthReport() {
    if (!appState.currentUser || appState.currentUser.role !== ROLES.ADMIN) {
        alert('Доступно только для администратора');
        return;
    }

    const defaultMonth = `${appState.currentDate.getFullYear()}-${String(appState.currentDate.getMonth() + 1).padStart(2, '0')}`;
    const input = prompt('Введите месяц для отчета в формате YYYY-MM (например 2026-02):', defaultMonth);
    if (!input) return;

    const parts = input.split('-');
    if (parts.length !== 2) { alert('Неверный формат. Используйте YYYY-MM'); return; }
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10); // 1-12
    if (isNaN(year) || isNaN(month) || month < 1 || month > 12) { alert('Неверный год или месяц'); return; }

    const daysInMonth = new Date(year, month, 0).getDate();

    const header = ['ID', 'Сотрудник', 'Должность'];
    for (let d = 1; d <= daysInMonth; d++) header.push(String(d));
    header.push('Работа', 'Отпуск', 'Больничный', 'Командировка');

    const employees = appState.users.filter(u => u.role === ROLES.EMPLOYEE);
    const rows = [];

    // Собираем лист записей за месяц
    const entriesList = [];

    employees.forEach(emp => {
        const row = [emp.id, emp.fullName, emp.position || ''];
        let counts = { work: 0, vacation: 0, sick: 0, business: 0 };

        for (let d = 1; d <= daysInMonth; d++) {
            const dayStr = String(d).padStart(2, '0');
            const dateStr = `${year}-${String(month).padStart(2,'0')}-${dayStr}`;
            const entry = appState.entries.find(e => e.employeeId === emp.id && e.date === dateStr);
            if (entry) {
                const label = ENTRY_TYPES[entry.type.toUpperCase()]?.label || entry.type;
                row.push(label);
                if (counts.hasOwnProperty(entry.type)) counts[entry.type]++;

                // Добавляем в подробный лист
                entriesList.push({
                    Date: dateStr,
                    EmployeeID: emp.id,
                    Employee: emp.fullName,
                    Type: label,
                    Time: entry.time || '',
                    Description: entry.description || ''
                });
            } else {
                row.push('');
            }
        }

        row.push(counts.work, counts.vacation, counts.sick, counts.business);
        rows.push(row);
    });

    const filename = `monthly_report_${year}-${String(month).padStart(2,'0')}.xlsx`;

    if (typeof XLSX !== 'undefined') {
        try {
            const wb = XLSX.utils.book_new();
            const ws1 = XLSX.utils.aoa_to_sheet([header, ...rows]);
            // Установим ширины
            ws1['!cols'] = [{ wch: 12 }, { wch: 28 }, { wch: 18 }];
            for (let i = 0; i < daysInMonth; i++) ws1['!cols'].push({ wch: 6 });
            ws1['!cols'].push({ wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 12 });

            XLSX.utils.book_append_sheet(wb, ws1, 'Матрица');

            // Подробный лист записей
            const ws2 = XLSX.utils.json_to_sheet(entriesList);
            ws2['!cols'] = [{ wch: 12 }, { wch: 12 }, { wch: 28 }, { wch: 12 }, { wch: 8 }, { wch: 40 }];
            XLSX.utils.book_append_sheet(wb, ws2, 'Записи');

            XLSX.writeFile(wb, filename);
            alert('Отчет сформирован: ' + filename);
            return;
        } catch (err) {
            console.error('Error creating XLSX:', err);
            alert('Ошибка при создании XLSX, будет выполнен экспорт в CSV');
        }
    }

    // fallback: экспортировать лист записей в CSV
    if (entriesList.length === 0) {
        alert('Нет записей за выбранный месяц');
        return;
    }

    const csvRows = [[ 'Date', 'EmployeeID', 'Employee', 'Type', 'Time', 'Description' ]];
    entriesList.forEach(e => csvRows.push([e.Date, e.EmployeeID, e.Employee, e.Type, e.Time, e.Description]));

    const csv = csvRows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\r\n');
    const blob = new Blob(["\uFEFF", csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.replace('.xlsx', '.csv');
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

window.exportMonthReport = exportMonthReport;