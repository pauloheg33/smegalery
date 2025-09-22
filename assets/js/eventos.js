// Sistema de Gerenciamento de Eventos
class EventosManager {
    constructor() {
        this.currentView = 'calendar'; // calendar ou list
        this.selectedMonth = new Date().getMonth();
        this.selectedYear = new Date().getFullYear();
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Alternância de visualização
        const viewButtons = document.querySelectorAll('.view-btn');
        viewButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.switchView(view);
            });
        });
        
        // Navegação do calendário
        const prevMonthBtn = document.getElementById('prev-month');
        const nextMonthBtn = document.getElementById('next-month');
        
        if (prevMonthBtn) prevMonthBtn.addEventListener('click', () => this.prevMonth());
        if (nextMonthBtn) nextMonthBtn.addEventListener('click', () => this.nextMonth());
        
        // Criar novo evento
        const newEventBtn = document.getElementById('new-event-btn');
        if (newEventBtn) {
            newEventBtn.addEventListener('click', () => this.showNewEventModal());
        }
        
        // Filtros
        const filterForm = document.getElementById('events-filter-form');
        if (filterForm) {
            filterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.applyFilters();
            });
        }
    }
    
    async loadEventos() {
        try {
            LoadingManager.show('Carregando eventos...');
            
            const eventos = this.getStoredEvents();
            
            if (this.currentView === 'calendar') {
                this.renderCalendar(eventos);
            } else {
                this.renderEventList(eventos);
            }
            
            this.updateEventStats(eventos);
            
        } catch (error) {
            console.error('Erro ao carregar eventos:', error);
            NotificationManager.error('Erro ao carregar eventos');
        } finally {
            LoadingManager.hide();
        }
    }
    
    renderCalendar(eventos) {
        const calendarContainer = document.getElementById('calendar-container');
        if (!calendarContainer) return;
        
        // Atualizar cabeçalho do mês/ano
        this.updateCalendarHeader();
        
        // Gerar calendário
        const calendar = this.generateCalendar(eventos);
        calendarContainer.innerHTML = calendar;
        
        // Adicionar event listeners para dias
        const dayElements = calendarContainer.querySelectorAll('.calendar-day');
        dayElements.forEach(day => {
            day.addEventListener('click', (e) => {
                const date = e.currentTarget.dataset.date;
                if (date) {
                    this.showDayEvents(date, eventos);
                }
            });
        });
    }
    
    generateCalendar(eventos) {
        const firstDay = new Date(this.selectedYear, this.selectedMonth, 1);
        const lastDay = new Date(this.selectedYear, this.selectedMonth + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        let calendar = `
            <div class="calendar-grid">
                <div class="calendar-header">
                    <div class="calendar-day-header">Dom</div>
                    <div class="calendar-day-header">Seg</div>
                    <div class="calendar-day-header">Ter</div>
                    <div class="calendar-day-header">Qua</div>
                    <div class="calendar-day-header">Qui</div>
                    <div class="calendar-day-header">Sex</div>
                    <div class="calendar-day-header">Sáb</div>
                </div>
                <div class="calendar-body">
        `;
        
        const today = new Date();
        const currentDate = new Date(startDate);
        
        // Gerar 6 semanas
        for (let week = 0; week < 6; week++) {
            for (let day = 0; day < 7; day++) {
                const dayEvents = this.getEventsForDate(currentDate, eventos);
                const isCurrentMonth = currentDate.getMonth() === this.selectedMonth;
                const isToday = this.isSameDate(currentDate, today);
                const hasEvents = dayEvents.length > 0;
                
                calendar += `
                    <div class="calendar-day ${isCurrentMonth ? 'current-month' : 'other-month'} ${isToday ? 'today' : ''} ${hasEvents ? 'has-events' : ''}" 
                         data-date="${currentDate.toISOString().split('T')[0]}">
                        <div class="day-number">${currentDate.getDate()}</div>
                        ${hasEvents ? `
                            <div class="day-events">
                                ${dayEvents.slice(0, 2).map(evento => `
                                    <div class="event-indicator" title="${evento.name}">
                                        ${Utils.truncateText(evento.name, 15)}
                                    </div>
                                `).join('')}
                                ${dayEvents.length > 2 ? `
                                    <div class="more-events">+${dayEvents.length - 2} mais</div>
                                ` : ''}
                            </div>
                        ` : ''}
                    </div>
                `;
                
                currentDate.setDate(currentDate.getDate() + 1);
            }
        }
        
        calendar += `
                </div>
            </div>
        `;
        
        return calendar;
    }
    
    renderEventList(eventos) {
        const listContainer = document.getElementById('events-list-container');
        if (!listContainer) return;
        
        // Aplicar filtros se existirem
        const filteredEvents = this.filterEvents(eventos);
        
        // Agrupar por mês
        const eventsByMonth = this.groupEventsByMonth(filteredEvents);
        
        if (Object.keys(eventsByMonth).length === 0) {
            listContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-times"></i>
                    <h3>Nenhum evento encontrado</h3>
                    <p>Crie um novo evento para começar.</p>
                    <button class="btn btn-primary" onclick="eventosManager.showNewEventModal()">
                        Criar Evento
                    </button>
                </div>
            `;
            return;
        }
        
        let listHTML = '';
        
        Object.entries(eventsByMonth).forEach(([monthKey, events]) => {
            const [year, month] = monthKey.split('-');
            const monthName = new Date(year, month - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
            
            listHTML += `
                <div class="events-month-group">
                    <h3 class="month-header">${Utils.capitalize(monthName)}</h3>
                    <div class="events-grid">
                        ${events.map(evento => Components.createEventCard(evento)).join('')}
                    </div>
                </div>
            `;
        });
        
        listContainer.innerHTML = listHTML;
    }
    
    updateCalendarHeader() {
        const monthYear = document.getElementById('current-month-year');
        if (monthYear) {
            const date = new Date(this.selectedYear, this.selectedMonth);
            monthYear.textContent = date.toLocaleDateString('pt-BR', { 
                month: 'long', 
                year: 'numeric' 
            });
        }
    }
    
    prevMonth() {
        if (this.selectedMonth === 0) {
            this.selectedMonth = 11;
            this.selectedYear--;
        } else {
            this.selectedMonth--;
        }
        
        if (this.currentView === 'calendar') {
            this.loadEventos();
        }
    }
    
    nextMonth() {
        if (this.selectedMonth === 11) {
            this.selectedMonth = 0;
            this.selectedYear++;
        } else {
            this.selectedMonth++;
        }
        
        if (this.currentView === 'calendar') {
            this.loadEventos();
        }
    }
    
    switchView(view) {
        this.currentView = view;
        
        // Atualizar botões ativos
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });
        
        // Mostrar/ocultar containers apropriados
        const calendarView = document.getElementById('calendar-view');
        const listView = document.getElementById('list-view');
        
        if (calendarView && listView) {
            calendarView.style.display = view === 'calendar' ? 'block' : 'none';
            listView.style.display = view === 'list' ? 'block' : 'none';
        }
        
        this.loadEventos();
    }
    
    getEventsForDate(date, eventos) {
        const dateStr = date.toISOString().split('T')[0];
        
        return eventos.filter(evento => {
            const startDate = new Date(evento.dateStart).toISOString().split('T')[0];
            const endDate = evento.dateEnd ? 
                new Date(evento.dateEnd).toISOString().split('T')[0] : 
                startDate;
            
            return dateStr >= startDate && dateStr <= endDate;
        });
    }
    
    showDayEvents(date, eventos) {
        const dayEvents = this.getEventsForDate(new Date(date), eventos);
        
        if (dayEvents.length === 0) {
            // Oferecer criar novo evento para este dia
            const modalContent = `
                <div class="day-events-empty">
                    <p>Nenhum evento em ${Utils.formatDate(date)}.</p>
                    <button class="btn btn-primary" onclick="eventosManager.showNewEventModal('${date}')">
                        Criar Evento para Este Dia
                    </button>
                </div>
            `;
            
            showModal(`Eventos - ${Utils.formatDate(date)}`, modalContent);
        } else {
            const modalContent = `
                <div class="day-events-list">
                    ${dayEvents.map(evento => `
                        <div class="day-event-item">
                            <div class="event-info">
                                <h4>${evento.name}</h4>
                                ${evento.location ? `<p><i class="fas fa-map-marker-alt"></i> ${evento.location}</p>` : ''}
                                ${evento.description ? `<p>${evento.description}</p>` : ''}
                                <div class="event-meta">
                                    <span><i class="fas fa-school"></i> ${evento.escola || 'Múltiplas escolas'}</span>
                                    <span><i class="fas fa-images"></i> ${Components.getEventFileCount(evento.id)} arquivos</span>
                                </div>
                            </div>
                            <div class="event-actions">
                                <button class="btn btn-sm btn-primary" onclick="Components.viewEvent('${evento.id}')">
                                    Ver Arquivos
                                </button>
                                <button class="btn btn-sm btn-secondary" onclick="eventosManager.editEvent('${evento.id}')">
                                    Editar
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
            
            showModal(`Eventos - ${Utils.formatDate(date)}`, modalContent, { maxWidth: '600px' });
        }
    }
    
    showNewEventModal(presetDate = null) {
        const today = presetDate || new Date().toISOString().split('T')[0];
        
        const modalContent = `
            <form id="new-event-form" class="event-form">
                <div class="form-group">
                    <label for="event-name">Nome do Evento *</label>
                    <input type="text" id="event-name" name="name" required>
                </div>
                
                <div class="form-grid">
                    <div class="form-group">
                        <label for="event-date-start">Data de Início *</label>
                        <input type="date" id="event-date-start" name="dateStart" value="${today}" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="event-date-end">Data de Fim</label>
                        <input type="date" id="event-date-end" name="dateEnd" value="${today}">
                    </div>
                </div>
                
                <div class="form-grid">
                    <div class="form-group">
                        <label for="event-escola">Escola Principal</label>
                        <select id="event-escola" name="escola">
                            <option value="">Múltiplas escolas</option>
                            ${CONFIG.DEFAULTS.ESCOLAS.map(escola => 
                                `<option value="${escola.nome}">${escola.nome}</option>`
                            ).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="event-location">Local</label>
                        <input type="text" id="event-location" name="location" placeholder="Local do evento">
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="event-description">Descrição</label>
                    <textarea id="event-description" name="description" rows="3" 
                              placeholder="Breve descrição do evento"></textarea>
                </div>
                
                <div class="form-group">
                    <label for="event-type">Tipo de Evento</label>
                    <select id="event-type" name="type">
                        <option value="">Selecione o tipo</option>
                        ${CONFIG.DEFAULTS.TIPOS_ATIVIDADE.map(tipo => 
                            `<option value="${tipo.value}">${tipo.label}</option>`
                        ).join('')}
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="event-program">Programa/Projeto</label>
                    <select id="event-program" name="program">
                        <option value="">Selecione o programa</option>
                        ${CONFIG.DEFAULTS.PROGRAMAS.map(prog => 
                            `<option value="${prog.value}">${prog.label}</option>`
                        ).join('')}
                    </select>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Criar Evento</button>
                </div>
            </form>
        `;
        
        showModal('Novo Evento', modalContent, { maxWidth: '600px' });
        
        // Configurar form handler
        const form = document.getElementById('new-event-form');
        if (form) {
            form.addEventListener('submit', (e) => this.createEvent(e));
        }
    }
    
    async createEvent(e) {
        e.preventDefault();
        
        try {
            const formData = new FormData(e.target);
            const eventData = {
                id: Utils.generateId('event'),
                name: formData.get('name'),
                dateStart: formData.get('dateStart'),
                dateEnd: formData.get('dateEnd') || formData.get('dateStart'),
                escola: formData.get('escola'),
                location: formData.get('location'),
                description: formData.get('description'),
                type: formData.get('type'),
                program: formData.get('program'),
                createdBy: window.authManager.getCurrentUser().id,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            // Salvar evento
            this.saveEvent(eventData);
            
            closeModal();
            NotificationManager.success('Evento criado com sucesso!');
            
            // Recarregar eventos
            this.loadEventos();
            
        } catch (error) {
            console.error('Erro ao criar evento:', error);
            NotificationManager.error('Erro ao criar evento');
        }
    }
    
    editEvent(eventId) {
        const eventos = this.getStoredEvents();
        const evento = eventos.find(e => e.id === eventId);
        
        if (!evento) {
            NotificationManager.error('Evento não encontrado');
            return;
        }
        
        // Verificar permissão
        const currentUser = window.authManager.getCurrentUser();
        if (evento.createdBy !== currentUser.id) {
            NotificationManager.error('Sem permissão para editar este evento');
            return;
        }
        
        // Pré-preencher formulário com dados do evento
        const modalContent = `
            <form id="edit-event-form" class="event-form">
                <div class="form-group">
                    <label for="edit-event-name">Nome do Evento *</label>
                    <input type="text" id="edit-event-name" name="name" value="${evento.name}" required>
                </div>
                
                <div class="form-grid">
                    <div class="form-group">
                        <label for="edit-event-date-start">Data de Início *</label>
                        <input type="date" id="edit-event-date-start" name="dateStart" value="${evento.dateStart}" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="edit-event-date-end">Data de Fim</label>
                        <input type="date" id="edit-event-date-end" name="dateEnd" value="${evento.dateEnd || evento.dateStart}">
                    </div>
                </div>
                
                <div class="form-grid">
                    <div class="form-group">
                        <label for="edit-event-escola">Escola Principal</label>
                        <select id="edit-event-escola" name="escola">
                            <option value="">Múltiplas escolas</option>
                            ${CONFIG.DEFAULTS.ESCOLAS.map(escola => 
                                `<option value="${escola.nome}" ${escola.nome === evento.escola ? 'selected' : ''}>${escola.nome}</option>`
                            ).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label for="edit-event-location">Local</label>
                        <input type="text" id="edit-event-location" name="location" value="${evento.location || ''}" placeholder="Local do evento">
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="edit-event-description">Descrição</label>
                    <textarea id="edit-event-description" name="description" rows="3" 
                              placeholder="Breve descrição do evento">${evento.description || ''}</textarea>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-danger" onclick="eventosManager.deleteEvent('${eventId}')">
                        Excluir Evento
                    </button>
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
                    <button type="submit" class="btn btn-primary">Salvar Alterações</button>
                </div>
            </form>
        `;
        
        showModal('Editar Evento', modalContent, { maxWidth: '600px' });
        
        // Configurar form handler
        const form = document.getElementById('edit-event-form');
        if (form) {
            form.addEventListener('submit', (e) => this.updateEvent(e, eventId));
        }
    }
    
    async updateEvent(e, eventId) {
        e.preventDefault();
        
        try {
            const formData = new FormData(e.target);
            const eventos = this.getStoredEvents();
            const eventIndex = eventos.findIndex(e => e.id === eventId);
            
            if (eventIndex === -1) {
                throw new Error('Evento não encontrado');
            }
            
            // Atualizar dados do evento
            eventos[eventIndex] = {
                ...eventos[eventIndex],
                name: formData.get('name'),
                dateStart: formData.get('dateStart'),
                dateEnd: formData.get('dateEnd') || formData.get('dateStart'),
                escola: formData.get('escola'),
                location: formData.get('location'),
                description: formData.get('description'),
                updatedAt: new Date().toISOString()
            };
            
            // Salvar alterações
            Utils.storage.set(CONFIG.STORAGE_KEYS.CACHE + '_events', eventos);
            
            closeModal();
            NotificationManager.success('Evento atualizado com sucesso!');
            
            // Recarregar eventos
            this.loadEventos();
            
        } catch (error) {
            console.error('Erro ao atualizar evento:', error);
            NotificationManager.error('Erro ao atualizar evento');
        }
    }
    
    async deleteEvent(eventId) {
        const confirmed = confirm('Tem certeza que deseja excluir este evento? Esta ação não pode ser desfeita.');
        
        if (confirmed) {
            try {
                const eventos = this.getStoredEvents();
                const updatedEvents = eventos.filter(e => e.id !== eventId);
                
                Utils.storage.set(CONFIG.STORAGE_KEYS.CACHE + '_events', updatedEvents);
                
                closeModal();
                NotificationManager.success('Evento excluído com sucesso!');
                
                // Recarregar eventos
                this.loadEventos();
                
            } catch (error) {
                console.error('Erro ao excluir evento:', error);
                NotificationManager.error('Erro ao excluir evento');
            }
        }
    }
    
    // Métodos auxiliares
    saveEvent(eventData) {
        const eventos = this.getStoredEvents();
        eventos.push(eventData);
        Utils.storage.set(CONFIG.STORAGE_KEYS.CACHE + '_events', eventos);
    }
    
    getStoredEvents() {
        return Utils.storage.get(CONFIG.STORAGE_KEYS.CACHE + '_events', []);
    }
    
    isSameDate(date1, date2) {
        return date1.toDateString() === date2.toDateString();
    }
    
    groupEventsByMonth(eventos) {
        const groups = {};
        
        eventos.forEach(evento => {
            const date = new Date(evento.dateStart);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            if (!groups[key]) {
                groups[key] = [];
            }
            
            groups[key].push(evento);
        });
        
        // Ordenar eventos dentro de cada grupo por data
        Object.values(groups).forEach(group => {
            group.sort((a, b) => new Date(a.dateStart) - new Date(b.dateStart));
        });
        
        return groups;
    }
    
    filterEvents(eventos) {
        // Implementar filtros quando necessário
        return eventos;
    }
    
    updateEventStats(eventos) {
        const stats = {
            total: eventos.length,
            thisMonth: eventos.filter(e => {
                const eventDate = new Date(e.dateStart);
                const now = new Date();
                return eventDate.getMonth() === now.getMonth() && 
                       eventDate.getFullYear() === now.getFullYear();
            }).length,
            upcoming: eventos.filter(e => new Date(e.dateStart) > new Date()).length
        };
        
        // Atualizar na interface
        const statsElements = {
            'events-total': stats.total,
            'events-this-month': stats.thisMonth,
            'events-upcoming': stats.upcoming
        };
        
        Object.entries(statsElements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }
    
    applyFilters() {
        // Implementar quando necessário
        this.loadEventos();
    }
}

// Inicializar quando necessário
document.addEventListener('DOMContentLoaded', () => {
    window.eventosManager = new EventosManager();
});