// CONFIGURAÇÃO DO SUPABASE
const SUPABASE_URL = 'https://caadqubmelbbdnzdmqpf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_LcLLXnNaNUkhgIxv9Uh3Gg_bhoWkHAG';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// SENHA DA DIRETORIA
const ADMIN_PASSWORD = "diretor123";

console.log('🚀 Sistema ETEC Takashi Morita iniciado!');

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM Carregado - Configurando eventos...');
    
    // ===== SISTEMA DE ZOOM =====
    function initializeZoomControls() {
        const zoomIn = document.getElementById('zoom-in');
        const zoomOut = document.getElementById('zoom-out');
        
        let currentZoom = 100;
        
        if (zoomIn && zoomOut) {
            zoomIn.addEventListener('click', function() {
                if (currentZoom < 150) {
                    currentZoom += 10;
                    document.body.style.zoom = currentZoom + '%';
                    console.log(`🔍 Zoom aumentado para: ${currentZoom}%`);
                    showMessage(`Zoom: ${currentZoom}%`, 'info');
                } else {
                    showMessage('Zoom máximo atingido (150%)', 'info');
                }
            });
            
            zoomOut.addEventListener('click', function() {
                if (currentZoom > 50) {
                    currentZoom -= 10;
                    document.body.style.zoom = currentZoom + '%';
                    console.log(`🔍 Zoom diminuído para: ${currentZoom}%`);
                    showMessage(`Zoom: ${currentZoom}%`, 'info');
                } else {
                    showMessage('Zoom mínimo atingido (50%)', 'info');
                }
            });

            console.log('✅ Controles de zoom inicializados');
        } else {
            console.log('❌ Controles de zoom não encontrados');
        }
    }

    // ===== SISTEMA DE NAVEGAÇÃO =====
    function initializeNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const contentTabs = document.querySelectorAll('.content-tab');
        
        navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                
                // Remove active class de todos
                document.querySelectorAll('.nav-item').forEach(item => {
                    item.classList.remove('active');
                });
                contentTabs.forEach(tab => {
                    tab.classList.remove('active');
                });
                
                // Adiciona active class ao item clicado
                this.parentElement.classList.add('active');
                const tabId = this.getAttribute('data-tab');
                document.getElementById(tabId).classList.add('active');
                
                console.log(`📱 Navegando para: ${tabId}`);
            });
        });
    }

    // ===== SISTEMA DE MODAIS =====
    function initializeModalSystem() {
        const userTypeModal = document.getElementById('userTypeModal');
        const adminLoginModal = document.getElementById('adminLoginModal');
        
        // Abrir modal de seleção de usuário ao clicar em Login
        const loginNav = document.querySelector('[data-tab="login"]');
        if (loginNav) {
            loginNav.addEventListener('click', function() {
                userTypeModal.style.display = 'flex';
            });
        }

        // Seleção de tipo de usuário
        const userTypeCards = document.querySelectorAll('.user-type-card');
        userTypeCards.forEach(card => {
            card.addEventListener('click', function() {
                const userType = this.getAttribute('data-type');
                
                if (userType === 'student') {
                    userTypeModal.style.display = 'none';
                    // Foca no formulário de login de aluno
                    document.getElementById('username')?.focus();
                } else if (userType === 'admin') {
                    userTypeModal.style.display = 'none';
                    adminLoginModal.style.display = 'flex';
                    document.getElementById('adminPassword')?.focus();
                }
            });
        });

        // Login administrativo - REDIRECIONA PARA PRINCIPAL.HTML
        const adminLoginForm = document.getElementById('adminLoginForm');
        if (adminLoginForm) {
            adminLoginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const password = document.getElementById('adminPassword').value;
                
                if (password === ADMIN_PASSWORD) {
                    showMessage('Acesso administrativo concedido!', 'success');
                    adminLoginModal.style.display = 'none';
                    
                    // Salvar no localStorage que é admin
                    localStorage.setItem('userType', 'admin');
                    localStorage.setItem('adminLoggedIn', 'true');
                    
                    // Redirecionar para principal.html após 1.5 segundos
                    setTimeout(() => {
                        window.location.href = 'principal.html';
                    }, 1500);
                } else {
                    showMessage('Senha administrativa incorreta!', 'error');
                }
            });
        }

        // Fechar modais
        const closeButtons = document.querySelectorAll('.close-modal');
        closeButtons.forEach(button => {
            button.addEventListener('click', function() {
                userTypeModal.style.display = 'none';
                adminLoginModal.style.display = 'none';
            });
        });
    }

    // ===== SISTEMA DE CADASTRO =====
    function initializeRegistrationSystem() {
        const registerToggle = document.getElementById('registerToggle');
        const registerForm = document.getElementById('registerForm');
        const cancelRegister = document.getElementById('cancelRegister');
        
        if (registerToggle && registerForm) {
            registerToggle.addEventListener('click', function() {
                const isVisible = registerForm.style.display === 'block';
                registerForm.style.display = isVisible ? 'none' : 'block';
                registerToggle.classList.toggle('active', !isVisible);
            });
            
            if (cancelRegister) {
                cancelRegister.addEventListener('click', function() {
                    registerForm.style.display = 'none';
                    registerToggle.classList.remove('active');
                });
            }
        }
    }

    // ===== MÁSCARAS DE FORMULÁRIO =====
    function initializeInputMasks() {
        const cpfInput = document.getElementById('cpf');
        if (cpfInput) {
            cpfInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length <= 11) {
                    value = value.replace(/(\d{3})(\d)/, '$1.$2')
                                 .replace(/(\d{3})(\d)/, '$1.$2')
                                 .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                }
                e.target.value = value;
            });
        }
        
        const phoneInputs = document.querySelectorAll('input[type="tel"]');
        phoneInputs.forEach(input => {
            input.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length === 11) {
                    value = value.replace(/(\d{2})(\d)/, '($1) $2')
                                 .replace(/(\d{5})(\d)/, '$1-$2');
                } else if (value.length === 10) {
                    value = value.replace(/(\d{2})(\d)/, '($1) $2')
                                 .replace(/(\d{4})(\d)/, '$1-$2');
                }
                e.target.value = value;
            });
        });
    }

    // ===== SISTEMA DE LOGIN =====
    function initializeLoginSystem() {
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', async function(e) {
                e.preventDefault();
                console.log('🔐 Tentando login...');
                
                const rm = document.getElementById('username').value;
                const password = document.getElementById('password').value;
                
                if (!rm || !password) {
                    showMessage('Preencha todos os campos!', 'error');
                    return;
                }
                
                const submitButton = this.querySelector('button');
                const originalText = submitButton.innerHTML;
                submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando...';
                submitButton.disabled = true;
                
                try {
                    console.log('🔍 Buscando todos os alunos...');
                    const { data: alunos, error: alunosError } = await supabase
                        .from('alunos')
                        .select('*');
                    
                    if (alunosError) {
                        console.error('❌ Erro geral:', alunosError);
                        throw new Error('Erro ao acessar o sistema');
                    }
                    
                    console.log('📊 Total de alunos:', alunos.length);
                    
                    const alunoEncontrado = alunos.find(aluno => {
                        console.log('Comparando:', aluno.rm, 'com', rm, '->', aluno.rm == rm);
                        return aluno.rm == rm;
                    });
                    
                    console.log('🎯 Aluno encontrado:', alunoEncontrado);
                    
                    if (!alunoEncontrado) {
                        throw new Error('RM não encontrado');
                    }
                    
                    if (alunoEncontrado.senha !== password) {
                        throw new Error('Senha incorreta');
                    }
                    
                    console.log('✅ Login bem-sucedido:', alunoEncontrado.nome_completo);
                    showMessage(`Bem-vindo, ${alunoEncontrado.nome_completo}!`, 'success');
                    submitButton.innerHTML = '<i class="fas fa-check"></i> Sucesso!';
                    
                    localStorage.setItem('alunoLogado', JSON.stringify({
                        id: alunoEncontrado.id,
                        nome: alunoEncontrado.nome_completo,
                        rm: alunoEncontrado.rm,
                        email: alunoEncontrado.email,
                        telefone: alunoEncontrado.telefone
                    }));
                    
                    localStorage.setItem('userType', 'student');
                    
                    setTimeout(() => {
                        window.location.href = 'principal.html';
                    }, 1500);
                    
                } catch (error) {
                    console.error('❌ Erro login:', error);
                    submitButton.innerHTML = originalText;
                    submitButton.disabled = false;
                    showMessage(error.message, 'error');
                }
            });
        }
    }

    // ===== CADASTRO DE ALUNOS =====
    function initializeStudentRegistration() {
        const studentRegisterForm = document.getElementById('studentRegisterForm');
        if (studentRegisterForm) {
            studentRegisterForm.addEventListener('submit', async function(e) {
                e.preventDefault();
                console.log('📝 Iniciando cadastro de aluno...');
                
                const submitButton = this.querySelector('button[type="submit"]');
                const originalText = submitButton.innerHTML;
                submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Cadastrando...';
                submitButton.disabled = true;
                
                try {
                    const alunoData = {
                        rm: document.getElementById('rm').value,
                        senha: document.getElementById('registerPassword').value,
                        nome_completo: document.getElementById('fullName').value,
                        email: document.getElementById('email').value,
                        telefone: document.getElementById('phone').value,
                        cpf: document.getElementById('cpf').value,
                        data_nascimento: document.getElementById('birthDate').value,
                        turma_id: document.getElementById('turma').value,
                        nome_responsavel: document.getElementById('responsibleName').value,
                        telefone_emergencia: document.getElementById('emergencyPhone').value,
                        endereco: document.getElementById('address').value,
                        alergias: document.getElementById('allergies').value,
                        medicamentos: document.getElementById('medications').value,
                        created_at: new Date().toISOString()
                    };
                    
                    if (!alunoData.rm || !alunoData.senha || !alunoData.nome_completo || !alunoData.email || !alunoData.turma_id) {
                        throw new Error('Preencha todos os campos obrigatórios!');
                    }
                    
                    const { data: rmExistente, error: rmError } = await supabase
                        .from('alunos')
                        .select('rm')
                        .eq('rm', alunoData.rm);
                    
                    if (rmError) throw new Error('Erro ao verificar RM');
                    if (rmExistente && rmExistente.length > 0) {
                        throw new Error('RM já cadastrado no sistema!');
                    }
                    
                    const { data, error } = await supabase
                        .from('alunos')
                        .insert([alunoData]);
                    
                    if (error) throw error;
                    
                    console.log('✅ Aluno cadastrado com sucesso:', data);
                    showMessage('Aluno cadastrado com sucesso!', 'success');
                    submitButton.innerHTML = '<i class="fas fa-check"></i> Cadastrado!';
                    
                    studentRegisterForm.reset();
                    
                    setTimeout(() => {
                        const registerForm = document.getElementById('registerForm');
                        const registerToggle = document.getElementById('registerToggle');
                        if (registerForm && registerToggle) {
                            registerForm.style.display = 'none';
                            registerToggle.classList.remove('active');
                        }
                        submitButton.innerHTML = originalText;
                        submitButton.disabled = false;
                    }, 2000);
                    
                } catch (error) {
                    console.error('❌ Erro no cadastro:', error);
                    submitButton.innerHTML = originalText;
                    submitButton.disabled = false;
                    showMessage(error.message, 'error');
                }
            });
        }
    }

    // ===== INTERATIVIDADE DOS COMPONENTES =====
    function initializeComponentsInteractivity() {
        // Cards de cursos
        const courseCards = document.querySelectorAll('.course-card');
        courseCards.forEach(card => {
            const button = card.querySelector('.cps-button');
            if (button) {
                button.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const courseTitle = card.querySelector('h3').textContent;
                    showMessage(`Mais informações sobre o curso de ${courseTitle} em breve!`, 'info');
                });
            }
        });

        // Eventos da timeline
        const timelineEvents = document.querySelectorAll('.timeline-event');
        timelineEvents.forEach(event => {
            event.addEventListener('click', function() {
                const year = this.querySelector('.event-year').textContent;
                const title = this.querySelector('h3').textContent;
                showMessage(`Evento de ${year}: ${title}`, 'info');
            });
        });
    }

    // ===== SISTEMA DE MENSAGENS =====
    function showMessage(message, type = 'info') {
        const existing = document.querySelector('.message-popup');
        if (existing) existing.remove();
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message-popup ${type}`;
        
        let icon = 'info-circle';
        if (type === 'success') icon = 'check-circle';
        if (type === 'error') icon = 'exclamation-circle';
        
        messageDiv.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => messageDiv.remove(), 300);
        }, 5000);
    }

    // ===== INICIALIZAR TODOS OS SISTEMAS =====
    function initializeAllSystems() {
        initializeNavigation();
        initializeModalSystem();
        initializeRegistrationSystem();
        initializeInputMasks();
        initializeLoginSystem();
        initializeStudentRegistration();
        initializeComponentsInteractivity();
        initializeZoomControls();
        
        console.log('🎯 Todos os sistemas foram inicializados!');
        
        // Mostrar mensagem de boas-vindas
        setTimeout(() => {
            showMessage('Bem-vindo ao portal da ETEC Takashi Morita!', 'info');
        }, 1000);
    }

    // INICIAR
    initializeAllSystems();
});