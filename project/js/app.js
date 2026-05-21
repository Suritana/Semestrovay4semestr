// ==================== DATA LAYER ====================
class DataLayer {
    constructor() {
        this.cachedData = {
            films: null,
            people: null,
            locations: null
        };
    }

    async fetchFilms() {
        if (this.cachedData.films) return this.cachedData.films;
        try {
            const response = await fetch('https://ghibliapi.vercel.app/films');
            if (!response.ok) throw new Error('Network error');
            const data = await response.json();
            this.cachedData.films = data;
            return data;
        } catch (error) {
            console.error('Error fetching films:', error);
            throw error;
        }
    }

    async fetchPeople() {
        if (this.cachedData.people) return this.cachedData.people;
        try {
            const response = await fetch('https://ghibliapi.vercel.app/people');
            if (!response.ok) throw new Error('Network error');
            const data = await response.json();
            this.cachedData.people = data;
            return data;
        } catch (error) {
            console.error('Error fetching people:', error);
            throw error;
        }
    }

    async fetchLocations() {
        if (this.cachedData.locations) return this.cachedData.locations;
        try {
            const response = await fetch('https://ghibliapi.vercel.app/locations');
            if (!response.ok) throw new Error('Network error');
            const data = await response.json();
            this.cachedData.locations = data;
            return data;
        } catch (error) {
            console.error('Error fetching locations:', error);
            throw error;
        }
    }

    clearCache() {
        this.cachedData = { films: null, people: null, locations: null };
    }
}

// ==================== UI LAYER ====================
class UILayer {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.cleanup = null;
        this.currentTab = 'films';
    }

    clear() {
        if (this.container) this.container.innerHTML = '';
    }

    renderWelcomeScreen(onNext) {
        this.clear();
        const div = document.createElement('div');
        div.className = 'welcome-container';
        div.innerHTML = `
            <h1>🏯 Ghibli World 🏯</h1>
            <p>Добро пожаловать в мир Studio Ghibli! Введите ваше имя</p>
            <input type="text" id="username" placeholder="Ваше имя" autocomplete="off">
            <button id="nextBtn">Войти в мир Ghibli →</button>
        `;
        this.container.appendChild(div);

        const input = div.querySelector('#username');
        const btn = div.querySelector('#nextBtn');

        const proceed = () => {
            const name = input.value.trim();
            if (name) {
                onNext(name);
            } else {
                alert('Пожалуйста, введите имя');
            }
        };

        btn.addEventListener('click', proceed);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') proceed();
        });
        input.focus();
    }

    renderMainPage(username, data, filters, callbacks, activeTab) {
        this.clear();
        this.currentTab = activeTab;
        
        const container = document.createElement('div');
        container.className = 'main-container';

        // Header
        const header = document.createElement('div');
        header.className = 'header';
        header.innerHTML = `
            <h2>🎬 Привет, ${this.escapeHtml(username)}!</h2>
            <button class="logout-btn" id="logoutBtn">Выйти</button>
        `;

        // Tabs
        const tabs = document.createElement('div');
        tabs.className = 'tabs';
        tabs.innerHTML = `
            <button class="tab-btn ${activeTab === 'films' ? 'active' : ''}" data-tab="films">🎞️ Фильмы (${data.films?.length || 0})</button>
            <button class="tab-btn ${activeTab === 'people' ? 'active' : ''}" data-tab="people">👥 Персонажи (${data.people?.length || 0})</button>
            <button class="tab-btn ${activeTab === 'locations' ? 'active' : ''}" data-tab="locations">🗺️ Локации (${data.locations?.length || 0})</button>
        `;

        // Controls
        const controls = document.createElement('div');
        controls.className = 'controls';
        
        let controlsHtml = '';
        if (activeTab === 'films') {
            controlsHtml = `
                <input type="text" id="filterTitle" placeholder="Фильтр по названию" value="${this.escapeHtml(filters.titleFilter || '')}">
                <input type="text" id="filterDirector" placeholder="Фильтр по режиссёру" value="${this.escapeHtml(filters.directorFilter || '')}">
                <button id="applyFilterBtn">🔍 Применить</button>
                <button id="resetFilterBtn">🔄 Сбросить</button>
                <select id="sortSelect">
                    <option value="title" ${filters.sortBy === 'title' ? 'selected' : ''}>Сортировка: Название</option>
                    <option value="release_date" ${filters.sortBy === 'release_date' ? 'selected' : ''}>Сортировка: Год выпуска</option>
                    <option value="rt_score" ${filters.sortBy === 'rt_score' ? 'selected' : ''}>Сортировка: Рейтинг Rotten Tomatoes</option>
                </select>
                <button id="refreshBtn">🔄 Обновить данные API</button>
            `;
        } else if (activeTab === 'people') {
            controlsHtml = `
                <input type="text" id="filterName" placeholder="Фильтр по имени" value="${this.escapeHtml(filters.nameFilter || '')}">
                <select id="genderFilter" value="${filters.genderFilter || ''}">
                    <option value="">Все персонажи</option>
                    <option value="Male" ${filters.genderFilter === 'Male' ? 'selected' : ''}>Мужские</option>
                    <option value="Female" ${filters.genderFilter === 'Female' ? 'selected' : ''}>Женские</option>
                </select>
                <button id="applyFilterBtn">🔍 Применить</button>
                <button id="resetFilterBtn">🔄 Сбросить</button>
                <select id="sortSelect">
                    <option value="name" ${filters.sortBy === 'name' ? 'selected' : ''}>Сортировка: Имя</option>
                    <option value="age" ${filters.sortBy === 'age' ? 'selected' : ''}>Сортировка: Возраст</option>
                </select>
                <button id="refreshBtn">🔄 Обновить данные API</button>
            `;
        } else {
            controlsHtml = `
                <input type="text" id="filterName" placeholder="Фильтр по названию" value="${this.escapeHtml(filters.nameFilter || '')}">
                <select id="climateFilter" value="${filters.climateFilter || ''}">
                    <option value="">Все климаты</option>
                    <option value="Continental" ${filters.climateFilter === 'Continental' ? 'selected' : ''}>Континентальный</option>
                    <option value="Mild" ${filters.climateFilter === 'Mild' ? 'selected' : ''}>Умеренный</option>
                    <option value="Tropical" ${filters.climateFilter === 'Tropical' ? 'selected' : ''}>Тропический</option>
                </select>
                <button id="applyFilterBtn">🔍 Применить</button>
                <button id="resetFilterBtn">🔄 Сбросить</button>
                <select id="sortSelect">
                    <option value="name" ${filters.sortBy === 'name' ? 'selected' : ''}>Сортировка: Название</option>
                </select>
                <button id="refreshBtn">🔄 Обновить данные API</button>
            `;
        }
        controls.innerHTML = controlsHtml;

        // Stats
        const stats = document.createElement('div');
        stats.className = 'stats';
        
        const tableContainer = document.createElement('div');
        tableContainer.className = 'data-table-container';
        
        const hint = document.createElement('div');
        hint.className = 'keyboard-hint';
        hint.innerHTML = '💡 Подсказка: Нажмите R для обновления, ESC для сброса фильтров | Данные из Studio Ghibli API';

        container.appendChild(header);
        container.appendChild(tabs);
        container.appendChild(controls);
        container.appendChild(stats);
        container.appendChild(tableContainer);
        container.appendChild(hint);
        
        this.container.appendChild(container);

        // Set up tab switching
        tabs.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.getAttribute('data-tab');
                callbacks.onTabChange(tab);
            });
        });

        const updateDisplay = () => {
            let currentData = [];
            if (activeTab === 'films') currentData = data.films || [];
            else if (activeTab === 'people') currentData = data.people || [];
            else currentData = data.locations || [];
            
            this.renderDataTable(activeTab, currentData, filters, tableContainer);
            this.updateStats(activeTab, currentData, filters, stats);
        };

        updateDisplay();

        // Event listeners
        document.getElementById('logoutBtn').addEventListener('click', callbacks.onLogout);
        document.getElementById('applyFilterBtn').addEventListener('click', () => {
            const newFilters = {};
            if (activeTab === 'films') {
                newFilters.titleFilter = document.getElementById('filterTitle')?.value || '';
                newFilters.directorFilter = document.getElementById('filterDirector')?.value || '';
                newFilters.sortBy = document.getElementById('sortSelect')?.value || 'title';
            } else if (activeTab === 'people') {
                newFilters.nameFilter = document.getElementById('filterName')?.value || '';
                newFilters.genderFilter = document.getElementById('genderFilter')?.value || '';
                newFilters.sortBy = document.getElementById('sortSelect')?.value || 'name';
            } else {
                newFilters.nameFilter = document.getElementById('filterName')?.value || '';
                newFilters.climateFilter = document.getElementById('climateFilter')?.value || '';
                newFilters.sortBy = document.getElementById('sortSelect')?.value || 'name';
            }
            callbacks.onFilter(newFilters);
        });
        document.getElementById('resetFilterBtn').addEventListener('click', () => {
            callbacks.onReset();
        });
        document.getElementById('refreshBtn').addEventListener('click', () => {
            callbacks.onRefresh();
        });
        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                const newFilters = { ...filters, sortBy: sortSelect.value };
                callbacks.onFilter(newFilters);
            });
        }

        // Keyboard events
        const keyHandler = (e) => {
            if (e.key === 'r' || e.key === 'R') {
                callbacks.onRefresh();
            } else if (e.key === 'Escape') {
                callbacks.onReset();
            }
        };
        document.addEventListener('keydown', keyHandler);
        
        this.cleanup = () => document.removeEventListener('keydown', keyHandler);
    }

    renderDataTable(tab, items, filters, container) {
        let filtered = [...items];
        
        if (tab === 'films') {
            if (filters.titleFilter) {
                filtered = filtered.filter(f => f.title.toLowerCase().includes(filters.titleFilter.toLowerCase()));
            }
            if (filters.directorFilter) {
                filtered = filtered.filter(f => f.director.toLowerCase().includes(filters.directorFilter.toLowerCase()));
            }
            if (filters.sortBy === 'title') {
                filtered.sort((a, b) => a.title.localeCompare(b.title));
            } else if (filters.sortBy === 'release_date') {
                filtered.sort((a, b) => parseInt(a.release_date) - parseInt(b.release_date));
            } else if (filters.sortBy === 'rt_score') {
                filtered.sort((a, b) => parseInt(b.rt_score) - parseInt(a.rt_score));
            }
            
            if (filtered.length === 0) {
                container.innerHTML = '<div style="padding:40px;text-align:center;color:#888;">🎬 Фильмы не найдены. Измените фильтры.</div>';
                return;
            }
            
            const table = document.createElement('table');
            table.innerHTML = `
                <thead>
                    <tr><th>Название</th><th>Оригинальное название</th><th>Режиссёр</th><th>Год</th><th>Рейтинг RT</th><th>Длительность</th></tr>
                </thead>
                <tbody>
                    ${filtered.map(film => `
                        <tr>
                            <td class="post-title"><strong>${this.escapeHtml(film.title)}</strong></td>
                            <td>${this.escapeHtml(film.original_title || '—')}</td>
                            <td>${this.escapeHtml(film.director)}</td>
                            <td>${film.release_date}</td>
                            <td>⭐ ${film.rt_score}%</td>
                            <td>${film.running_time} мин</td>
                        </tr>
                    `).join('')}
                </tbody>
            `;
            container.innerHTML = '';
            container.appendChild(table);
        } 
        else if (tab === 'people') {
            if (filters.nameFilter) {
                filtered = filtered.filter(p => p.name.toLowerCase().includes(filters.nameFilter.toLowerCase()));
            }
            if (filters.genderFilter) {
                filtered = filtered.filter(p => p.gender === filters.genderFilter);
            }
            if (filters.sortBy === 'name') {
                filtered.sort((a, b) => a.name.localeCompare(b.name));
            } else if (filters.sortBy === 'age') {
                filtered.sort((a, b) => {
                    const ageA = a.age === 'NA' || isNaN(parseInt(a.age)) ? 999 : parseInt(a.age);
                    const ageB = b.age === 'NA' || isNaN(parseInt(b.age)) ? 999 : parseInt(b.age);
                    return ageA - ageB;
                });
            }
            
            if (filtered.length === 0) {
                container.innerHTML = '<div style="padding:40px;text-align:center;color:#888;">👥 Персонажи не найдены. Измените фильтры.</div>';
                return;
            }
            
            const table = document.createElement('table');
            table.innerHTML = `
                <thead>
                    <tr><th>Имя</th><th>Пол</th><th>Возраст</th><th>Цвет глаз</th><th>Цвет волос</th></tr>
                </thead>
                <tbody>
                    ${filtered.map(person => `
                        <tr>
                            <td class="post-title"><strong>${this.escapeHtml(person.name)}</strong></td>
                            <td>${this.escapeHtml(person.gender) === 'NA' ? '—' : this.escapeHtml(person.gender)}</td>
                            <td>${person.age !== 'NA' && person.age ? person.age : '—'}</td>
                            <td>${this.escapeHtml(person.eye_color)}</td>
                            <td>${this.escapeHtml(person.hair_color)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            `;
            container.innerHTML = '';
            container.appendChild(table);
        }
        else if (tab === 'locations') {
            if (filters.nameFilter) {
                filtered = filtered.filter(l => l.name.toLowerCase().includes(filters.nameFilter.toLowerCase()));
            }
            if (filters.climateFilter) {
                filtered = filtered.filter(l => l.climate === filters.climateFilter);
            }
            if (filters.sortBy === 'name') {
                filtered.sort((a, b) => a.name.localeCompare(b.name));
            }
            
            if (filtered.length === 0) {
                container.innerHTML = '<div style="padding:40px;text-align:center;color:#888;">🗺️ Локации не найдены. Измените фильтры.</div>';
                return;
            }
            
            const table = document.createElement('table');
            table.innerHTML = `
                <thead>
                    <tr><th>Название локации</th><th>Климат</th><th>Территория</th><th>Поверхность воды</th></tr>
                </thead>
                <tbody>
                    ${filtered.map(loc => `
                        <tr>
                            <td class="post-title"><strong>${this.escapeHtml(loc.name)}</strong></td>
                            <td>${this.escapeHtml(loc.climate) === 'TODO' ? '—' : this.escapeHtml(loc.climate)}</td>
                            <td>${this.escapeHtml(loc.terrain) === 'TODO' ? '—' : this.escapeHtml(loc.terrain)}</td>
                            <td>${loc.surface_water !== '40' ? loc.surface_water + '%' : '—'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            `;
            container.innerHTML = '';
            container.appendChild(table);
        }
    }

    updateStats(tab, items, filters, statsContainer) {
        let filtered = [...items];
        
        if (tab === 'films') {
            if (filters.titleFilter) {
                filtered = filtered.filter(f => f.title.toLowerCase().includes(filters.titleFilter.toLowerCase()));
            }
            if (filters.directorFilter) {
                filtered = filtered.filter(f => f.director.toLowerCase().includes(filters.directorFilter.toLowerCase()));
            }
            const avgRating = filtered.reduce((sum, f) => sum + parseInt(f.rt_score), 0) / (filtered.length || 1);
            const avgRuntime = filtered.reduce((sum, f) => sum + parseInt(f.running_time), 0) / (filtered.length || 1);
            statsContainer.innerHTML = `
                <span>🎬 Фильмов: ${filtered.length}</span>
                <span>⭐ Средний рейтинг RT: ${avgRating.toFixed(1)}%</span>
                <span>⏱️ Средняя длительность: ${avgRuntime.toFixed(0)} мин</span>
                <span>🏆 Лучший рейтинг: ${Math.max(...filtered.map(f => parseInt(f.rt_score)), 0)}%</span>
            `;
        } 
        else if (tab === 'people') {
            if (filters.nameFilter) {
                filtered = filtered.filter(p => p.name.toLowerCase().includes(filters.nameFilter.toLowerCase()));
            }
            if (filters.genderFilter) {
                filtered = filtered.filter(p => p.gender === filters.genderFilter);
            }
            const maleCount = filtered.filter(p => p.gender === 'Male').length;
            const femaleCount = filtered.filter(p => p.gender === 'Female').length;
            statsContainer.innerHTML = `
                <span>👥 Персонажей: ${filtered.length}</span>
                <span>♂️ Мужских: ${maleCount}</span>
                <span>♀️ Женских: ${femaleCount}</span>
                <span>📊 Средний возраст: —</span>
            `;
        }
        else if (tab === 'locations') {
            if (filters.nameFilter) {
                filtered = filtered.filter(l => l.name.toLowerCase().includes(filters.nameFilter.toLowerCase()));
            }
            if (filters.climateFilter) {
                filtered = filtered.filter(l => l.climate === filters.climateFilter);
            }
            statsContainer.innerHTML = `
                <span>🗺️ Локаций: ${filtered.length}</span>
                <span>🌍 Всего локаций в мире Ghibli: ${items.length}</span>
            `;
        }
    }

    cleanupEvents() {
        if (this.cleanup) this.cleanup();
    }

    escapeHtml(str) {
        if (!str) return '';
        return String(str).replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }
}

// ==================== MAIN PAGE MANAGER ====================
class MainPageManager {
    constructor(username, uiLayer, dataLayer, onLogout) {
        this.username = username;
        this.ui = uiLayer;
        this.data = dataLayer;
        this.onLogout = onLogout;
        this.currentTab = 'films';
        this.filters = {
            titleFilter: '',
            directorFilter: '',
            sortBy: 'title',
            nameFilter: '',
            genderFilter: '',
            climateFilter: ''
        };
        this.allData = { films: [], people: [], locations: [] };
    }

    async init() {
        await this.loadAllData();
        this.render();
    }

    async loadAllData() {
        try {
            const [films, people, locations] = await Promise.all([
                this.data.fetchFilms(),
                this.data.fetchPeople(),
                this.data.fetchLocations()
            ]);
            this.allData = { films, people, locations };
        } catch (error) {
            console.error('Error loading data:', error);
            alert('Ошибка загрузки данных из API. Проверьте интернет.');
        }
    }

    render() {
        let activeFilters = {};
        if (this.currentTab === 'films') {
            activeFilters = {
                titleFilter: this.filters.titleFilter || '',
                directorFilter: this.filters.directorFilter || '',
                sortBy: this.filters.sortBy || 'title'
            };
        } else if (this.currentTab === 'people') {
            activeFilters = {
                nameFilter: this.filters.nameFilter || '',
                genderFilter: this.filters.genderFilter || '',
                sortBy: this.filters.sortBy || 'name'
            };
        } else {
            activeFilters = {
                nameFilter: this.filters.nameFilter || '',
                climateFilter: this.filters.climateFilter || '',
                sortBy: this.filters.sortBy || 'name'
            };
        }
        
        this.ui.renderMainPage(
            this.username,
            this.allData,
            activeFilters,
            {
                onLogout: () => this.onLogout(),
                onTabChange: (tab) => this.handleTabChange(tab),
                onFilter: (newFilters) => this.handleFilter(newFilters),
                onReset: () => this.handleReset(),
                onRefresh: () => this.handleRefresh()
            },
            this.currentTab
        );
    }

    handleTabChange(tab) {
        this.currentTab = tab;
        this.render();
    }

    handleFilter(newFilters) {
        if (this.currentTab === 'films') {
            this.filters.titleFilter = newFilters.titleFilter || '';
            this.filters.directorFilter = newFilters.directorFilter || '';
            this.filters.sortBy = newFilters.sortBy || 'title';
        } else if (this.currentTab === 'people') {
            this.filters.nameFilter = newFilters.nameFilter || '';
            this.filters.genderFilter = newFilters.genderFilter || '';
            this.filters.sortBy = newFilters.sortBy || 'name';
        } else {
            this.filters.nameFilter = newFilters.nameFilter || '';
            this.filters.climateFilter = newFilters.climateFilter || '';
            this.filters.sortBy = newFilters.sortBy || 'name';
        }
        this.render();
    }

    handleReset() {
        this.filters = {
            titleFilter: '', directorFilter: '', sortBy: 'title',
            nameFilter: '', genderFilter: '', climateFilter: ''
        };
        this.render();
    }

    async handleRefresh() {
        this.data.clearCache();
        await this.loadAllData();
        this.render();
    }

    destroy() {
        this.ui.cleanupEvents();
    }
}

// ==================== WELCOME MANAGER ====================
class WelcomeManager {
    constructor(uiLayer, onSuccess) {
        this.ui = uiLayer;
        this.onSuccess = onSuccess;
    }

    show() {
        this.ui.renderWelcomeScreen((name) => {
            localStorage.setItem('username', name);
            this.onSuccess(name);
        });
    }
}

// ==================== APP ====================
class App {
    constructor() {
        this.ui = new UILayer('app');
        this.dataLayer = new DataLayer();
        this.currentMainPage = null;
        this.init();
    }

    init() {
        const savedName = localStorage.getItem('username');
        if (savedName) {
            this.startMainPage(savedName);
        } else {
            this.showWelcome();
        }
    }

    showWelcome() {
        const welcomeManager = new WelcomeManager(this.ui, (name) => {
            this.startMainPage(name);
        });
        welcomeManager.show();
    }

    async startMainPage(username) {
        if (this.currentMainPage) {
            this.currentMainPage.destroy();
        }
        this.currentMainPage = new MainPageManager(
            username,
            this.ui,
            this.dataLayer,
            () => this.logout()
        );
        await this.currentMainPage.init();
    }

    logout() {
        localStorage.removeItem('username');
        this.dataLayer.clearCache();
        if (this.currentMainPage) {
            this.currentMainPage.destroy();
            this.currentMainPage = null;
        }
        this.showWelcome();
    }
}

// Запуск приложения
document.addEventListener('DOMContentLoaded', () => {
    new App();
});