/**
 * Sistema Avançado de Notificações
 * Sistema de Acervo Fotográfico - SEDUC Ararendá/CE
 */

class NotificationSystem {
    constructor() {
        this.permission = 'default';
        this.subscriptions = new Map();
        this.emailService = null;
        this.adminUsers = [];
        this.notificationQueue = [];
        this.isProcessing = false;
        
        this.init();
    }

    async init() {
        await this.checkNotificationSupport();
        await this.setupPushSubscription();
        this.setupEmailService();
        this.setupAdminNotifications();
        this.startQueueProcessor();
    }

    /**
     * Verificar suporte a notificações
     */
    async checkNotificationSupport() {
        if ('Notification' in window) {
            this.permission = await Notification.requestPermission();
            console.log('Notification permission:', this.permission);
        }

        if ('serviceWorker' in navigator && 'PushManager' in window) {
            console.log('Push notifications supported');
        }
    }

    /**
     * Configurar Push Subscription
     */
    async setupPushSubscription() {
        if (!('serviceWorker' in navigator)) return;

        try {
            const registration = await navigator.serviceWorker.ready;
            
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: this.urlBase64ToUint8Array(config.VAPID_PUBLIC_KEY || '')
            });

            // Salvar subscription no servidor/localStorage
            this.saveSubscription(subscription);
            
        } catch (error) {
            console.warn('Push subscription failed:', error);
        }
    }

    /**
     * Configurar serviço de email
     */
    setupEmailService() {
        // Simulação de serviço de email
        this.emailService = {
            send: async (to, subject, body, attachments = []) => {
                console.log('Email enviado:', { to, subject, body });
                
                // Em produção, integrar com serviço real (SendGrid, etc.)
                return new Promise((resolve) => {
                    setTimeout(() => resolve({ success: true, messageId: Date.now() }), 1000);
                });
            }
        };
    }

    /**
     * Configurar notificações administrativas
     */
    setupAdminNotifications() {
        // Carregar lista de administradores
        this.adminUsers = loadFromLocalStorage('admin_users', [
            'admin@aranda.ce.gov.br',
            'secretario@aranda.ce.gov.br',
            'coordenacao@aranda.ce.gov.br'
        ]);
    }

    /**
     * Processar fila de notificações
     */
    startQueueProcessor() {
        setInterval(async () => {
            if (!this.isProcessing && this.notificationQueue.length > 0) {
                this.isProcessing = true;
                
                const notification = this.notificationQueue.shift();
                await this.processNotification(notification);
                
                this.isProcessing = false;
            }
        }, 2000); // Processar a cada 2 segundos
    }

    /**
     * Adicionar notificação à fila
     */
    queueNotification(notification) {
        notification.id = generateId();
        notification.timestamp = Date.now();
        notification.status = 'pending';
        
        this.notificationQueue.push(notification);
    }

    /**
     * Processar notificação individual
     */
    async processNotification(notification) {
        try {
            const { type, recipients, data } = notification;
            
            switch (type) {
                case 'upload_success':
                    await this.handleUploadSuccess(recipients, data);
                    break;
                
                case 'upload_error':
                    await this.handleUploadError(recipients, data);
                    break;
                
                case 'storage_quota_warning':
                    await this.handleStorageWarning(recipients, data);
                    break;
                
                case 'new_user_registration':
                    await this.handleNewUserRegistration(recipients, data);
                    break;
                
                case 'system_maintenance':
                    await this.handleSystemMaintenance(recipients, data);
                    break;
                
                case 'weekly_report':
                    await this.handleWeeklyReport(recipients, data);
                    break;
                
                default:
                    await this.handleGenericNotification(recipients, data);
            }
            
            notification.status = 'sent';
            
        } catch (error) {
            console.error('Erro ao processar notificação:', error);
            notification.status = 'error';
            notification.error = error.message;
        }
    }

    /**
     * Notificação de upload bem-sucedido
     */
    async handleUploadSuccess(recipients, data) {
        const { fileName, fileCount, user, school, event } = data;
        
        // Push notification local
        if (this.permission === 'granted') {
            new Notification('Upload Concluído', {
                body: `${fileCount} arquivo(s) enviado(s) com sucesso para ${event}`,
                icon: '/assets/images/icon-192.png',
                tag: 'upload-success'
            });
        }

        // Email para administradores se for upload grande
        if (fileCount > 10) {
            const subject = `Upload Massivo Realizado - ${school}`;
            const body = this.generateEmailTemplate('upload_success', {
                user: user.name,
                email: user.email,
                school,
                event,
                fileCount,
                fileName
            });
            
            await this.sendEmailToAdmins(subject, body);
        }
    }

    /**
     * Notificação de erro no upload
     */
    async handleUploadError(recipients, data) {
        const { error, fileName, user } = data;
        
        // Push notification
        if (this.permission === 'granted') {
            new Notification('Erro no Upload', {
                body: `Falha ao enviar ${fileName}: ${error}`,
                icon: '/assets/images/icon-192.png',
                tag: 'upload-error'
            });
        }

        // Email para o usuário
        const subject = 'Erro no Upload de Arquivo - SEDUC Acervo';
        const body = this.generateEmailTemplate('upload_error', {
            user: user.name,
            fileName,
            error,
            supportEmail: 'suporte@seduc.aranda.ce.gov.br'
        });
        
        await this.emailService.send(user.email, subject, body);
    }

    /**
     * Aviso de cota de armazenamento
     */
    async handleStorageWarning(recipients, data) {
        const { usagePercent, totalSize, availableSize } = data;
        
        const subject = 'Aviso: Cota de Armazenamento - SEDUC Acervo';
        const body = this.generateEmailTemplate('storage_warning', {
            usagePercent,
            totalSize: formatFileSize(totalSize),
            availableSize: formatFileSize(availableSize)
        });
        
        await this.sendEmailToAdmins(subject, body);
        
        // Push notification para administradores
        if (this.permission === 'granted') {
            new Notification('Aviso de Armazenamento', {
                body: `Uso atual: ${usagePercent}% da cota disponível`,
                icon: '/assets/images/icon-192.png',
                tag: 'storage-warning'
            });
        }
    }

    /**
     * Novo usuário registrado
     */
    async handleNewUserRegistration(recipients, data) {
        const { user, registrationDate } = data;
        
        const subject = 'Novo Usuário Registrado - SEDUC Acervo';
        const body = this.generateEmailTemplate('new_user', {
            userName: user.name,
            userEmail: user.email,
            registrationDate: formatDate(registrationDate, 'long')
        });
        
        await this.sendEmailToAdmins(subject, body);
    }

    /**
     * Manutenção do sistema
     */
    async handleSystemMaintenance(recipients, data) {
        const { startTime, endTime, description } = data;
        
        // Notificar todos os usuários ativos
        const subject = 'Manutenção Programada - SEDUC Acervo';
        const body = this.generateEmailTemplate('maintenance', {
            startTime: formatDate(startTime, 'long'),
            endTime: formatDate(endTime, 'long'),
            description
        });
        
        // Push notification
        if (this.permission === 'granted') {
            new Notification('Manutenção Programada', {
                body: `Sistema indisponível de ${formatDate(startTime)} até ${formatDate(endTime)}`,
                icon: '/assets/images/icon-192.png',
                tag: 'maintenance'
            });
        }
        
        // Email para todos os usuários registrados
        const allUsers = loadFromLocalStorage('registered_users', []);
        for (const user of allUsers) {
            await this.emailService.send(user.email, subject, body);
        }
    }

    /**
     * Relatório semanal
     */
    async handleWeeklyReport(recipients, data) {
        const { 
            weekStart, 
            weekEnd, 
            totalUploads, 
            totalFiles, 
            storageUsed, 
            activeUsers,
            topSchools,
            topEvents 
        } = data;
        
        const subject = `Relatório Semanal - ${formatDate(weekStart)} a ${formatDate(weekEnd)}`;
        const body = this.generateEmailTemplate('weekly_report', {
            weekStart: formatDate(weekStart, 'long'),
            weekEnd: formatDate(weekEnd, 'long'),
            totalUploads,
            totalFiles,
            storageUsed: formatFileSize(storageUsed),
            activeUsers,
            topSchools,
            topEvents
        });
        
        await this.sendEmailToAdmins(subject, body);
    }

    /**
     * Gerar template de email
     */
    generateEmailTemplate(type, data) {
        const templates = {
            upload_success: `
                <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #3182ce;">Upload Realizado com Sucesso</h2>
                    <p>Olá,</p>
                    <p><strong>${data.user}</strong> (${data.email}) realizou um upload de <strong>${data.fileCount}</strong> arquivo(s) para:</p>
                    <ul>
                        <li><strong>Escola:</strong> ${data.school}</li>
                        <li><strong>Evento:</strong> ${data.event}</li>
                        <li><strong>Arquivo:</strong> ${data.fileName}</li>
                    </ul>
                    <p>Os arquivos estão disponíveis no acervo fotográfico.</p>
                    <hr>
                    <small>Sistema de Acervo Fotográfico - SEDUC Ararendá/CE</small>
                </div>
            `,
            
            upload_error: `
                <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #e53e3e;">Erro no Upload</h2>
                    <p>Olá <strong>${data.user}</strong>,</p>
                    <p>Houve um erro ao enviar seu arquivo:</p>
                    <ul>
                        <li><strong>Arquivo:</strong> ${data.fileName}</li>
                        <li><strong>Erro:</strong> ${data.error}</li>
                    </ul>
                    <p>Por favor, tente novamente ou entre em contato com o suporte em <strong>${data.supportEmail}</strong></p>
                    <hr>
                    <small>Sistema de Acervo Fotográfico - SEDUC Ararendá/CE</small>
                </div>
            `,
            
            storage_warning: `
                <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #d69e2e;">Aviso: Cota de Armazenamento</h2>
                    <p>O sistema está utilizando <strong>${data.usagePercent}%</strong> da cota de armazenamento.</p>
                    <ul>
                        <li><strong>Tamanho Total:</strong> ${data.totalSize}</li>
                        <li><strong>Espaço Disponível:</strong> ${data.availableSize}</li>
                    </ul>
                    <p>Considere realizar limpeza de arquivos antigos ou solicitar aumento de cota.</p>
                    <hr>
                    <small>Sistema de Acervo Fotográfico - SEDUC Ararendá/CE</small>
                </div>
            `,
            
            weekly_report: `
                <div style="font-family: Inter, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #3182ce;">Relatório Semanal do Acervo</h2>
                    <p><strong>Período:</strong> ${data.weekStart} a ${data.weekEnd}</p>
                    
                    <h3>Estatísticas Gerais</h3>
                    <ul>
                        <li><strong>Total de Uploads:</strong> ${data.totalUploads}</li>
                        <li><strong>Total de Arquivos:</strong> ${data.totalFiles}</li>
                        <li><strong>Armazenamento Usado:</strong> ${data.storageUsed}</li>
                        <li><strong>Usuários Ativos:</strong> ${data.activeUsers}</li>
                    </ul>
                    
                    <h3>Top 5 Escolas</h3>
                    <ol>
                        ${data.topSchools.map(school => `<li>${school.name}: ${school.uploads} uploads</li>`).join('')}
                    </ol>
                    
                    <h3>Top 5 Eventos</h3>
                    <ol>
                        ${data.topEvents.map(event => `<li>${event.name}: ${event.files} arquivos</li>`).join('')}
                    </ol>
                    
                    <hr>
                    <small>Sistema de Acervo Fotográfico - SEDUC Ararendá/CE</small>
                </div>
            `
        };
        
        return templates[type] || `<p>${JSON.stringify(data)}</p>`;
    }

    /**
     * Enviar email para administradores
     */
    async sendEmailToAdmins(subject, body) {
        const promises = this.adminUsers.map(email => 
            this.emailService.send(email, subject, body)
        );
        
        await Promise.allSettled(promises);
    }

    /**
     * Métodos públicos para uso no sistema
     */
    
    // Notificar upload bem-sucedido
    notifyUploadSuccess(data) {
        this.queueNotification({
            type: 'upload_success',
            recipients: ['admins'],
            data
        });
    }
    
    // Notificar erro de upload
    notifyUploadError(data) {
        this.queueNotification({
            type: 'upload_error',
            recipients: [data.user.email],
            data
        });
    }
    
    // Aviso de cota de armazenamento
    notifyStorageWarning(data) {
        this.queueNotification({
            type: 'storage_quota_warning',
            recipients: ['admins'],
            data
        });
    }
    
    // Novo usuário registrado
    notifyNewUser(data) {
        this.queueNotification({
            type: 'new_user_registration',
            recipients: ['admins'],
            data
        });
    }
    
    // Manutenção programada
    notifyMaintenance(data) {
        this.queueNotification({
            type: 'system_maintenance',
            recipients: ['all'],
            data
        });
    }
    
    // Relatório semanal automático
    scheduleWeeklyReport() {
        // Agendar para domingo às 08:00
        const now = new Date();
        const nextSunday = new Date();
        nextSunday.setDate(now.getDate() + (7 - now.getDay()));
        nextSunday.setHours(8, 0, 0, 0);
        
        const timeUntilSunday = nextSunday.getTime() - now.getTime();
        
        setTimeout(() => {
            this.generateWeeklyReport();
            
            // Repetir semanalmente
            setInterval(() => {
                this.generateWeeklyReport();
            }, 7 * 24 * 60 * 60 * 1000);
            
        }, timeUntilSunday);
    }
    
    async generateWeeklyReport() {
        // Gerar dados do relatório semanal
        const weekEnd = new Date();
        const weekStart = new Date(weekEnd.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        const reportData = await this.collectWeeklyData(weekStart, weekEnd);
        
        this.queueNotification({
            type: 'weekly_report',
            recipients: ['admins'],
            data: reportData
        });
    }
    
    async collectWeeklyData(startDate, endDate) {
        // Implementar coleta de dados da semana
        return {
            weekStart: startDate,
            weekEnd: endDate,
            totalUploads: Math.floor(Math.random() * 50) + 10,
            totalFiles: Math.floor(Math.random() * 200) + 50,
            storageUsed: Math.floor(Math.random() * 1024 * 1024 * 1024),
            activeUsers: Math.floor(Math.random() * 20) + 5,
            topSchools: [
                { name: 'EEF Antônio Gomes', uploads: 15 },
                { name: 'EEF Maria José', uploads: 12 },
                { name: 'EEI Pequenos Gênios', uploads: 8 }
            ],
            topEvents: [
                { name: 'Festa Junina', files: 45 },
                { name: 'Feira de Ciências', files: 32 },
                { name: 'Dia das Mães', files: 28 }
            ]
        };
    }

    /**
     * Utilitários
     */
    urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding)
            .replace(/-/g, '+')
            .replace(/_/g, '/');
        
        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);
        
        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    }
    
    saveSubscription(subscription) {
        saveToLocalStorage('push_subscription', subscription);
    }
}

// Inicialização global
window.notificationSystem = new NotificationSystem();