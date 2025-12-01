// CONFIGURAÇÃO DO SUPABASE
const SUPABASE_URL = 'https://caadqubmelbbdnzdmqpf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_LcLLXnNaNUkhgIxv9Uh3Gg_bhoWkHAG';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
// ===== ESTADO GLOBAL =====
let chatState = {
    // Estado do usuário (vem da autenticação externa)
    currentUser: null,
    userRole: null,
    userId: null,
    userRM: null,
    userName: null,
    
    // Estado do chat do aluno
    currentDepartment: 'all',
    messages: [],
    isTyping: false,
    
    // Estado do chat do admin
    selectedStudent: null,
    adminMessages: new Map(),
    studentsList: [],
    
    // Conexões em tempo real
    realtimeSubscription: null
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando aplicação de chat...');
    
    // 1. Inicializar sistemas do header
    initializeHeaderSystems();
    
    // 2. Esconder botão de sair (não é necessário)
    document.getElementById('logoutBtn').style.display = 'none';
    
    // 3. Determinar tipo de usuário baseado no localStorage
    determineUserType();
});

// ===== DETERMINAR TIPO DE USUÁRIO =====
function determineUserType() {
    console.log('🔐 Determinando tipo de usuário...');
    
    // Verificar se tem flag de administrador
    const adminLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
    
    if (adminLoggedIn) {
        console.log('👔 Usuário identificado como ADMINISTRADOR');
        initializeAsAdmin();
    } else {
        // Tentar obter dados do aluno
        const studentRM = localStorage.getItem('studentRM') || sessionStorage.getItem('studentRM');
        const studentName = localStorage.getItem('studentName') || sessionStorage.getItem('studentName') || `Aluno`;
        
        if (studentRM) {
            console.log('🎓 Usuário identificado como ALUNO - RM:', studentRM);
            initializeAsStudent(studentRM, studentName);
        } else {
            // Fallback para aluno de teste (apenas para desenvolvimento)
            console.log('⚠️ Usando aluno de teste (modo desenvolvimento)');
            initializeAsStudent('12345', 'Aluno Teste');
        }
    }
}

function initializeAsAdmin() {
    const userData = {
        id: 'admin_001',
        name: 'Administrador',
        role: 'admin'
    };
    
    initializeChat(userData);
    showNotification('Bem-vindo, Administrador!', 'success');
}

function initializeAsStudent(rm, name) {
    const userData = {
        id: `student_${rm}`,
        name: name,
        role: 'student',
        rm: rm
    };
    
    // Salvar dados localmente para referência
    localStorage.setItem('chatStudentRM', rm);
    localStorage.setItem('chatStudentName', name);
    
    initializeChat(userData);
    showNotification(`Bem-vindo, ${name}!`, 'success');
}

function initializeChat(userData) {
    console.log('👤 Inicializando chat para:', userData);
    
    // Validar dados do usuário
    if (!userData || !userData.id || !userData.role) {
        console.error('❌ Dados do usuário inválidos:', userData);
        showNotification('Erro ao carregar dados do usuário', 'error');
        return;
    }
    
    // Salvar estado do usuário
    chatState.currentUser = userData;
    chatState.userRole = userData.role;
    chatState.userId = userData.id;
    chatState.userRM = userData.rm;
    chatState.userName = userData.name;
    
    // Atualizar interface com dados do usuário
    updateUserInterface();
    
    // Configurar interface baseada no tipo de usuário
    setupChatInterface();
    
    // Inicializar sistemas de chat
    if (userData.role === 'admin') {
        initializeAdminChat();
    } else {
        initializeStudentChat();
    }
    
    // Iniciar conexão em tempo real
    setupRealtimeConnection();
    
    console.log('✅ Chat inicializado com sucesso');
}

function updateUserInterface() {
    // Atualizar informações do usuário no header
    document.getElementById('userName').textContent = chatState.userName || 'Usuário';
    document.getElementById('userRole').textContent = chatState.userRole === 'admin' ? 'Administrador' : 'Aluno';
    document.getElementById('userRole').className = `user-role ${chatState.userRole}`;
    
    if (chatState.userRole === 'student' && chatState.userRM) {
        document.getElementById('studentRMDisplay').textContent = chatState.userRM;
    }
}

function setupChatInterface() {
    const studentChat = document.getElementById('studentChat');
    const adminChat = document.getElementById('adminChat');
    
    if (chatState.userRole === 'admin') {
        studentChat.style.display = 'none';
        adminChat.style.display = 'block';
    } else {
        studentChat.style.display = 'block';
        adminChat.style.display = 'none';
    }
}

// ===== CHAT DO ALUNO =====
function initializeStudentChat() {
    setupStudentEventListeners();
    loadStudentMessages();
    setupDepartments();
}

function setupStudentEventListeners() {
    const messageInput = document.getElementById('messageInput');
    
    if (!messageInput) return;
    
    messageInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
    });

    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
}

async function loadStudentMessages() {
    try {
        console.log('📥 Carregando mensagens do aluno...');
        
        // Buscar mensagens do aluno com qualquer admin
        const { data: messages, error } = await supabase
            .from('messages')
            .select('*')
            .or(`sender_id.eq.${chatState.userId},receiver_id.eq.${chatState.userId}`)
            .order('created_at', { ascending: true });

        if (error) {
            console.warn('⚠️ Erro ao carregar mensagens:', error);
            chatState.messages = [];
        } else {
            chatState.messages = messages || [];
        }
        
        renderStudentMessages();
        console.log(`✅ ${chatState.messages.length} mensagens carregadas`);
        
    } catch (error) {
        console.error('❌ Erro ao carregar mensagens:', error);
        chatState.messages = [];
        renderStudentMessages();
    }
}

function renderStudentMessages() {
    const container = document.getElementById('messagesContainer');
    if (!container) return;
    
    // Remove mensagem de boas-vindas se houver mensagens
    const welcomeMsg = container.querySelector('.welcome-message');
    if (welcomeMsg && chatState.messages.length > 0) {
        welcomeMsg.remove();
    }
    
    container.innerHTML = '';

    if (chatState.messages.length === 0) {
        container.innerHTML = `
            <div class="welcome-message">
                <div class="welcome-icon">
                    <i class="fas fa-comments"></i>
                </div>
                <h3>Bem-vindo ao Chat com a Diretoria!</h3>
                <p>Inicie uma conversa enviando uma mensagem abaixo.</p>
            </div>
        `;
        return;
    }

    chatState.messages.forEach(message => {
        const messageElement = createMessageElement(message);
        container.appendChild(messageElement);
    });

    scrollToBottom('messagesContainer');
}

function createMessageElement(message) {
    const messageDiv = document.createElement('div');
    const isUserMessage = message.sender_id === chatState.userId;
    
    messageDiv.className = `message ${isUserMessage ? 'user' : 'admin'}`;
    messageDiv.dataset.id = message.id;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = isUserMessage ? '<i class="fas fa-user"></i>' : '<i class="fas fa-school"></i>';

    const content = document.createElement('div');
    content.className = 'message-content';

    const text = document.createElement('div');
    text.className = 'message-text';
    text.textContent = message.message_text || '';

    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = formatTime(message.created_at);

    content.appendChild(text);
    content.appendChild(time);

    if (isUserMessage) {
        const status = document.createElement('div');
        status.className = 'message-status';
        status.textContent = message.is_read ? 'Lida' : 'Entregue';
        content.appendChild(status);
    }

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);

    return messageDiv;
}

async function sendMessage() {
    const input = document.getElementById('messageInput');
    if (!input) return;
    
    const text = input.value.trim();

    if (!text) {
        showNotification('Digite uma mensagem', 'warning');
        return;
    }

    try {
        const newMessage = {
            sender_id: chatState.userId,
            receiver_id: 'admin_001', // Enviar para administrador
            sender_rm: chatState.userRM,
            sender_role: 'student',
            sender_name: chatState.userName,
            message_text: text,
            department: chatState.currentDepartment,
            is_read: false,
            created_at: new Date().toISOString()
        };

        console.log('📤 Enviando mensagem:', newMessage);

        const { data, error } = await supabase
            .from('messages')
            .insert([newMessage])
            .select();

        if (error) {
            console.error('❌ Erro ao enviar mensagem:', error);
            showNotification('Erro ao enviar mensagem: ' + error.message, 'error');
            return;
        }

        // Adicionar à lista local
        if (data && data[0]) {
            chatState.messages.push(data[0]);
            renderStudentMessages();
        }

        // Limpar input
        input.value = '';
        input.style.height = 'auto';
        
        showNotification('Mensagem enviada com sucesso', 'success');

    } catch (error) {
        console.error('❌ Erro ao enviar mensagem:', error);
        showNotification('Erro ao enviar mensagem', 'error');
    }
}

// ===== CHAT DO ADMINISTRADOR =====
async function initializeAdminChat() {
    loadStudentsList();
    setupAdminEventListeners();
}

function setupAdminEventListeners() {
    const adminInput = document.getElementById('adminMessageInput');
    if (!adminInput) return;
    
    adminInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = (this.scrollHeight) + 'px';
    });

    adminInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendAdminMessage();
        }
    });
}

async function loadStudentsList() {
    try {
        console.log('📥 Carregando lista de alunos...');
        
        // Primeiro, buscar alunos da tabela de alunos se existir
        const { data: alunos, error: alunosError } = await supabase
            .from('alunos')
            .select('id, rm, nome_completo, turma_id')
            .order('rm');

        if (alunosError || !alunos || alunos.length === 0) {
            console.log('⚠️ Tabela de alunos não encontrada ou vazia, buscando de mensagens...');
            // Criar lista a partir das mensagens
            await createStudentsListFromMessages();
        } else {
            chatState.studentsList = alunos;
        }
        
        renderStudentsList();
        
        document.getElementById('totalStudents').textContent = chatState.studentsList.length;
        console.log(`✅ ${chatState.studentsList.length} alunos carregados`);
        
    } catch (error) {
        console.error('❌ Erro ao carregar alunos:', error);
        await createStudentsListFromMessages();
        renderStudentsList();
    }
}

async function createStudentsListFromMessages() {
    try {
        // Buscar RMs únicos das mensagens
        const { data: messages, error } = await supabase
            .from('messages')
            .select('sender_rm, sender_id, sender_name')
            .eq('sender_role', 'student')
            .not('sender_rm', 'is', null);

        if (error) throw error;

        const uniqueStudents = new Map();
        if (messages) {
            messages.forEach(msg => {
                if (msg.sender_rm && !uniqueStudents.has(msg.sender_rm)) {
                    uniqueStudents.set(msg.sender_rm, {
                        id: msg.sender_id,
                        rm: msg.sender_rm,
                        nome_completo: msg.sender_name || `Aluno RM ${msg.sender_rm}`,
                        turma_id: 'Não informada'
                    });
                }
            });
        }

        chatState.studentsList = Array.from(uniqueStudents.values());
    } catch (error) {
        console.error('❌ Erro ao criar lista de alunos:', error);
        chatState.studentsList = [];
    }
}

function renderStudentsList() {
    const container = document.getElementById('studentsList');
    if (!container) return;
    
    if (chatState.studentsList.length === 0) {
        container.innerHTML = `
            <div class="loading-students">
                <i class="fas fa-users"></i>
                <span>Nenhum aluno encontrado</span>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    chatState.studentsList.forEach(aluno => {
        const studentElement = createStudentElement(aluno);
        container.appendChild(studentElement);
    });

    setupStudentSearch();
}

function createStudentElement(aluno) {
    const studentDiv = document.createElement('div');
    studentDiv.className = 'student-item';
    studentDiv.dataset.studentId = aluno.id || aluno.rm;

    studentDiv.addEventListener('click', () => selectStudent(aluno));

    const avatar = document.createElement('div');
    avatar.className = 'student-avatar';
    avatar.innerHTML = '<i class="fas fa-user"></i>';

    const info = document.createElement('div');
    info.className = 'student-info';

    const name = document.createElement('div');
    name.className = 'student-name';
    name.textContent = aluno.nome_completo || `Aluno RM ${aluno.rm}`;

    const details = document.createElement('div');
    details.className = 'student-details';

    const rm = document.createElement('div');
    rm.className = 'student-rm';
    rm.textContent = `RM: ${aluno.rm}`;

    const turma = document.createElement('div');
    turma.className = 'student-status status-offline';
    turma.textContent = aluno.turma_id || 'Turma não informada';

    details.appendChild(rm);
    details.appendChild(turma);
    info.appendChild(name);
    info.appendChild(details);
    studentDiv.appendChild(avatar);
    studentDiv.appendChild(info);

    return studentDiv;
}

function setupStudentSearch() {
    const searchInput = document.getElementById('studentSearch');
    if (!searchInput) return;
    
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const studentItems = document.querySelectorAll('.student-item');
        
        studentItems.forEach(item => {
            const studentName = item.querySelector('.student-name').textContent.toLowerCase();
            const studentRM = item.querySelector('.student-rm').textContent.toLowerCase();
            const isVisible = studentName.includes(searchTerm) || studentRM.includes(searchTerm);
            item.style.display = isVisible ? 'flex' : 'none';
        });
    });
}

async function selectStudent(aluno) {
    // Remover seleção anterior
    document.querySelectorAll('.student-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Adicionar seleção atual
    const selectedItem = document.querySelector(`[data-student-id="${aluno.id || aluno.rm}"]`);
    if (selectedItem) {
        selectedItem.classList.add('active');
    }

    chatState.selectedStudent = aluno;
    
    // Atualizar header
    updateSelectedStudentInfo(aluno);
    
    // Habilitar input e botões
    const adminInput = document.getElementById('adminMessageInput');
    const adminSendBtn = document.getElementById('adminSendBtn');
    const adminClearBtn = document.getElementById('adminClearBtn');
    
    if (adminInput) adminInput.disabled = false;
    if (adminSendBtn) adminSendBtn.disabled = false;
    if (adminClearBtn) adminClearBtn.disabled = false;
    
    // Carregar mensagens com este aluno
    await loadAdminMessages(aluno);
}

function updateSelectedStudentInfo(aluno) {
    const container = document.getElementById('selectedStudentInfo');
    if (!container) return;
    
    container.innerHTML = `
        <div class="student-avatar large">
            <i class="fas fa-user"></i>
        </div>
        <div class="student-details">
            <h3>${aluno.nome_completo || `Aluno RM ${aluno.rm}`}</h3>
            <span class="student-status">
                RM: ${aluno.rm} • ${aluno.turma_id || 'Turma não informada'}
            </span>
        </div>
    `;
}

async function loadAdminMessages(aluno) {
    try {
        console.log(`📥 Carregando mensagens do aluno ${aluno.rm}...`);
        
        // Buscar mensagens entre admin e este aluno
        const { data: messages, error } = await supabase
            .from('messages')
            .select('*')
            .or(`and(sender_id.eq.${chatState.userId},receiver_id.eq.${aluno.id || `student_${aluno.rm}`}),and(sender_id.eq.${aluno.id || `student_${aluno.rm}`},receiver_id.eq.${chatState.userId})`)
            .order('created_at', { ascending: true });

        if (error) {
            console.error('❌ Erro ao carregar mensagens:', error);
            chatState.adminMessages.set(aluno.rm, []);
        } else {
            chatState.adminMessages.set(aluno.rm, messages || []);
        }
        
        renderAdminMessages(chatState.adminMessages.get(aluno.rm) || []);
        
        console.log(`✅ ${chatState.adminMessages.get(aluno.rm)?.length || 0} mensagens carregadas do aluno`);
        
    } catch (error) {
        console.error('❌ Erro ao carregar mensagens do aluno:', error);
        chatState.adminMessages.set(aluno.rm, []);
        renderAdminMessages([]);
    }
}

function renderAdminMessages(messages) {
    const container = document.getElementById('adminMessagesContainer');
    if (!container) return;
    
    // Remove mensagem de boas-vindas se houver mensagens
    const welcomeMsg = container.querySelector('.welcome-message');
    if (welcomeMsg && messages.length > 0) {
        welcomeMsg.remove();
    }
    
    container.innerHTML = '';

    if (messages.length === 0) {
        const aluno = chatState.selectedStudent;
        container.innerHTML = `
            <div class="welcome-message">
                <div class="welcome-icon">
                    <i class="fas fa-comments"></i>
                </div>
                <h3>Nenhuma mensagem</h3>
                <p>Inicie uma conversa com ${aluno?.nome_completo || 'o aluno'}.</p>
            </div>
        `;
        return;
    }

    messages.forEach(message => {
        const messageElement = createAdminMessageElement(message);
        container.appendChild(messageElement);
    });

    scrollToBottom('adminMessagesContainer');
}

function createAdminMessageElement(message) {
    const messageDiv = document.createElement('div');
    const isAdminMessage = message.sender_id === chatState.userId;
    
    messageDiv.className = `message ${isAdminMessage ? 'admin' : 'user'}`;
    messageDiv.dataset.id = message.id;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = isAdminMessage ? '<i class="fas fa-user-tie"></i>' : '<i class="fas fa-user"></i>';

    const content = document.createElement('div');
    content.className = 'message-content';

    const text = document.createElement('div');
    text.className = 'message-text';
    text.textContent = message.message_text || '';

    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = formatTime(message.created_at);

    content.appendChild(text);
    content.appendChild(time);
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);

    return messageDiv;
}

async function sendAdminMessage() {
    if (!chatState.selectedStudent) {
        showNotification('Selecione um aluno primeiro', 'warning');
        return;
    }

    const input = document.getElementById('adminMessageInput');
    if (!input) return;
    
    const text = input.value.trim();

    if (!text) {
        showNotification('Digite uma mensagem', 'warning');
        return;
    }

    try {
        const aluno = chatState.selectedStudent;
        
        const newMessage = {
            sender_id: chatState.userId,
            receiver_id: aluno.id || `student_${aluno.rm}`,
            sender_rm: 'ADMIN',
            sender_role: 'admin',
            sender_name: 'Administrador',
            receiver_rm: aluno.rm,
            message_text: text,
            is_read: false,
            created_at: new Date().toISOString()
        };

        console.log('📤 Enviando mensagem para o aluno:', newMessage);

        const { data, error } = await supabase
            .from('messages')
            .insert([newMessage])
            .select();

        if (error) {
            console.error('❌ Erro ao enviar mensagem:', error);
            showNotification('Erro ao enviar mensagem: ' + error.message, 'error');
            return;
        }

        // Adicionar à lista local
        const studentMessages = chatState.adminMessages.get(aluno.rm) || [];
        if (data && data[0]) {
            studentMessages.push(data[0]);
        }
        
        chatState.adminMessages.set(aluno.rm, studentMessages);
        renderAdminMessages(studentMessages);

        // Limpar input
        input.value = '';
        input.style.height = 'auto';
        
        showNotification('Mensagem enviada com sucesso', 'success');

    } catch (error) {
        console.error('❌ Erro ao enviar mensagem:', error);
        showNotification('Erro ao enviar mensagem', 'error');
    }
}

// ===== SISTEMA EM TEMPO REAL =====
function setupRealtimeConnection() {
    // Cancelar subscription anterior se existir
    if (chatState.realtimeSubscription) {
        supabase.removeChannel(chatState.realtimeSubscription);
        chatState.realtimeSubscription = null;
    }

    console.log('📡 Configurando conexão em tempo real para:', chatState.userId);

    // Configurar subscription para mensagens
    chatState.realtimeSubscription = supabase
        .channel('messages-channel')
        .on('postgres_changes', 
            { 
                event: 'INSERT', 
                schema: 'public', 
                table: 'messages',
                filter: `receiver_id=eq.${chatState.userId}`
            }, 
            (payload) => {
                console.log('🆕 Nova mensagem recebida via realtime:', payload.new);
                
                if (chatState.userRole === 'admin') {
                    handleAdminNewMessage(payload.new);
                } else {
                    handleStudentNewMessage(payload.new);
                }
            }
        )
        .on('postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'messages'
            },
            (payload) => {
                // Verificar se a mensagem é para o usuário atual
                if (payload.new.receiver_id === chatState.userId) {
                    console.log('🆕 Nova mensagem recebida (filtro geral):', payload.new);
                    
                    if (chatState.userRole === 'admin') {
                        handleAdminNewMessage(payload.new);
                    } else {
                        handleStudentNewMessage(payload.new);
                    }
                }
            }
        )
        .subscribe((status) => {
            console.log('📡 Status da conexão realtime:', status);
            if (status === 'SUBSCRIBED') {
                console.log('✅ Conexão em tempo real estabelecida');
            } else if (status === 'CHANNEL_ERROR') {
                console.error('❌ Erro na conexão em tempo real');
            }
        });
}

function handleAdminNewMessage(newMessage) {
    // Verificar se é uma mensagem de aluno
    if (newMessage.sender_role === 'student') {
        console.log('👨‍🎓 Nova mensagem de aluno recebida:', newMessage);
        
        // Verificar se o aluno que enviou a mensagem está na lista
        const alunoExists = chatState.studentsList.some(aluno => 
            aluno.rm === newMessage.sender_rm
        );
        
        if (!alunoExists && newMessage.sender_rm) {
            // Adicionar aluno à lista
            const newAluno = {
                id: newMessage.sender_id,
                rm: newMessage.sender_rm,
                nome_completo: newMessage.sender_name || `Aluno RM ${newMessage.sender_rm}`,
                turma_id: 'Não informada'
            };
            
            chatState.studentsList.push(newAluno);
            renderStudentsList();
        }
        
        // Se o aluno está selecionado, atualizar mensagens
        if (chatState.selectedStudent && 
            chatState.selectedStudent.rm === newMessage.sender_rm) {
            const studentMessages = chatState.adminMessages.get(chatState.selectedStudent.rm) || [];
            studentMessages.push(newMessage);
            chatState.adminMessages.set(chatState.selectedStudent.rm, studentMessages);
            renderAdminMessages(studentMessages);
            scrollToBottom('adminMessagesContainer');
        }
        
        showNotification(`Nova mensagem de ${newMessage.sender_name || newMessage.sender_rm}`, 'info');
    }
}

function handleStudentNewMessage(newMessage) {
    // Verificar se é uma mensagem de admin
    if (newMessage.sender_role === 'admin') {
        console.log('👔 Nova mensagem de admin recebida:', newMessage);
        
        // Adicionar mensagem à lista do aluno
        chatState.messages.push(newMessage);
        renderStudentMessages();
        scrollToBottom('messagesContainer');
        showNotification('Nova mensagem da diretoria', 'info');
    }
}

// ===== FUNÇÕES AUXILIARES =====
function formatTime(timestamp) {
    try {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('pt-BR', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: false 
        });
    } catch (error) {
        return 'Agora';
    }
}

function scrollToBottom(containerId) {
    const container = document.getElementById(containerId);
    if (container) {
        setTimeout(() => {
            container.scrollTop = container.scrollHeight;
        }, 100);
    }
}

function setupDepartments() {
    const departmentItems = document.querySelectorAll('.department-item');
    
    departmentItems.forEach(item => {
        item.addEventListener('click', function() {
            departmentItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            
            const department = this.dataset.department;
            chatState.currentDepartment = department;
            
            showNotification(`Setor alterado para: ${this.querySelector('h4').textContent}`, 'info');
        });
    });
}

// ===== SISTEMA DO HEADER =====
function initializeHeaderSystems() {
    const zoomIn = document.getElementById('zoom-in');
    const zoomOut = document.getElementById('zoom-out');
    
    let currentZoom = 100;
    
    if (zoomIn && zoomOut) {
        zoomIn.addEventListener('click', function() {
            if (currentZoom < 150) {
                currentZoom += 10;
                document.body.style.zoom = currentZoom + '%';
                showNotification(`Zoom: ${currentZoom}%`, 'info');
            } else {
                showNotification('Zoom máximo atingido (150%)', 'info');
            }
        });
        
        zoomOut.addEventListener('click', function() {
            if (currentZoom > 50) {
                currentZoom -= 10;
                document.body.style.zoom = currentZoom + '%';
                showNotification(`Zoom: ${currentZoom}%`, 'info');
            } else {
                showNotification('Zoom mínimo atingido (50%)', 'info');
            }
        });
    }
}

// ===== SISTEMA DE NOTIFICAÇÕES =====
function showNotification(message, type = 'info') {
    // Remover notificação existente
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        info: 'info-circle',
        warning: 'exclamation-triangle'
    };
    
    notification.innerHTML = `
        <i class="fas fa-${icons[type]}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remover após 4 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease forwards';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// ===== FUNÇÕES GLOBAIS =====
// Funções do aluno
window.toggleEmojis = function() {
    const picker = document.getElementById('emojiPicker');
    if (picker) {
        picker.style.display = picker.style.display === 'block' ? 'none' : 'block';
    }
};

window.addEmoji = function(emoji) {
    const input = document.getElementById('messageInput');
    if (input) {
        input.value += emoji;
        input.focus();
        toggleEmojis();
    }
};

window.showQuickOptions = function() {
    showNotification('Use os botões de ações rápidas na sidebar', 'info');
};

window.sendQuickMessage = function(type) {
    const messages = {
        'agendamento': 'Gostaria de agendar uma reunião com a diretoria.',
        'documento': 'Preciso solicitar um documento escolar.',
        'duvida': 'Tenho uma dúvida que gostaria de esclarecer.'
    };

    const input = document.getElementById('messageInput');
    if (input) {
        input.value = messages[type] || 'Mensagem rápida';
        input.focus();
    }
};

window.clearChat = function() {
    showConfirmModal('Tem certeza que deseja limpar seu histórico do chat?', async () => {
        if (chatState.userRole === 'student') {
            try {
                // Remover mensagens do banco de dados
                const { error } = await supabase
                    .from('messages')
                    .delete()
                    .or(`sender_id.eq.${chatState.userId},receiver_id.eq.${chatState.userId}`);
                
                if (error) throw error;
                
                chatState.messages = [];
                renderStudentMessages();
                showNotification('Histórico do chat limpo', 'success');
            } catch (error) {
                console.error('Erro ao limpar chat:', error);
                showNotification('Erro ao limpar chat', 'error');
            }
        }
    });
};

window.refreshChat = function() {
    if (chatState.userRole === 'admin') {
        loadStudentsList();
        if (chatState.selectedStudent) {
            loadAdminMessages(chatState.selectedStudent);
        }
    } else {
        loadStudentMessages();
    }
    showNotification('Chat atualizado', 'info');
};

// Funções do admin
window.adminToggleEmojis = function() {
    const picker = document.getElementById('adminEmojiPicker');
    if (picker) {
        picker.style.display = picker.style.display === 'block' ? 'none' : 'block';
    }
};

window.adminAddEmoji = function(emoji) {
    const input = document.getElementById('adminMessageInput');
    if (input) {
        input.value += emoji;
        input.focus();
        adminToggleEmojis();
    }
};

window.sendAdminMessage = sendAdminMessage;

window.adminClearChat = function() {
    if (!chatState.selectedStudent) {
        showNotification('Selecione um aluno primeiro', 'warning');
        return;
    }
    
    showConfirmModal('Tem certeza que deseja limpar o chat com este aluno?', async () => {
        const aluno = chatState.selectedStudent;
        try {
            // Remover mensagens do banco de dados
            const { error } = await supabase
                .from('messages')
                .delete()
                .or(`and(sender_id.eq.${chatState.userId},receiver_id.eq.${aluno.id || `student_${aluno.rm}`}),and(sender_id.eq.${aluno.id || `student_${aluno.rm}`},receiver_id.eq.${chatState.userId})`);
            
            if (error) throw error;
            
            chatState.adminMessages.set(aluno.rm, []);
            renderAdminMessages([]);
            showNotification('Chat limpo', 'success');
        } catch (error) {
            console.error('Erro ao limpar chat:', error);
            showNotification('Erro ao limpar chat', 'error');
        }
    });
};

window.refreshAdminChat = function() {
    loadStudentsList();
    if (chatState.selectedStudent) {
        loadAdminMessages(chatState.selectedStudent);
    }
    showNotification('Chat atualizado', 'info');
};

window.markAsRead = function() {
    if (!chatState.selectedStudent) {
        showNotification('Selecione um aluno primeiro', 'warning');
        return;
    }
    
    showNotification('Mensagens marcadas como lidas', 'success');
};

// Sistema de modal
window.showConfirmModal = function(message, callback) {
    document.getElementById('confirmMessage').textContent = message;
    document.getElementById('confirmModal').style.display = 'flex';
    window.confirmAction = callback;
};

window.confirmAction = function() {
    const callback = window.confirmAction;
    window.confirmAction = null;
    document.getElementById('confirmModal').style.display = 'none';
    if (typeof callback === 'function') {
        callback();
    }
};

window.closeModal = function() {
    document.getElementById('confirmModal').style.display = 'none';
    window.confirmAction = null;
};

// Adicionar estilos de animação para notificações
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Funções de debug para desenvolvimento
window.debugSetAdmin = function() {
    localStorage.setItem('adminLoggedIn', 'true');
    location.reload();
};

window.debugSetStudent = function(rm = '12345') {
    localStorage.setItem('adminLoggedIn', 'false');
    localStorage.setItem('studentRM', rm);
    localStorage.setItem('studentName', `Aluno RM ${rm}`);
    location.reload();
};

window.debugClearAuth = function() {
    localStorage.removeItem('adminLoggedIn');
    localStorage.removeItem('studentRM');
    localStorage.removeItem('studentName');
    localStorage.removeItem('chatStudentRM');
    localStorage.removeItem('chatStudentName');
    location.reload();
};