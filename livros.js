// ===== SISTEMA DE AUTENTICAÇÃO =====
function checkAdminStatus() {
    const isAdmin = localStorage.getItem('adminLoggedIn') === 'true';
    
    if (isAdmin) {
        showAdminControls();
    }
    
    return isAdmin;
}

function showAdminControls() {
    const adminControls = document.getElementById('adminControls');
    if (adminControls) {
        adminControls.style.display = 'flex';
    }
}

// ===== SISTEMA DE ZOOM DO HEADER =====
function initializeZoomControls() {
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

// ===== SISTEMA DE REDES SOCIAIS =====
function initializeSocialLinks() {
    const socialLinks = document.querySelectorAll('.social-link');
    
    socialLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const platform = this.querySelector('i').className.split('-')[1];
            showNotification(`Abrindo ${platform.charAt(0).toUpperCase() + platform.slice(1)}...`, 'info');
        });
    });
}

// ===== DADOS DOS LIVROS =====
let libraryData = JSON.parse(localStorage.getItem('libraryData')) || {
    books: [
        {
            id: 1,
            title: "Matemática - Volume 1",
            author: "Carlos Alberto",
            subject: "matematica",
            filename: "matematica-volume1.pdf",
            fileSize: "2.3 MB",
            addedDate: "15/04/2024",
            description: "Livro de matemática para o ensino médio"
        },
        {
            id: 2,
            title: "Gramática da Língua Portuguesa",
            author: "Maria Silva",
            subject: "portugues",
            filename: "gramatica-portugues.pdf",
            fileSize: "1.8 MB",
            addedDate: "14/04/2024",
            description: "Gramática completa da língua portuguesa"
        },
        {
            id: 3,
            title: "Física - Mecânica",
            author: "Roberto Santos",
            subject: "fisica",
            filename: "fisica-mecanica.pdf",
            fileSize: "3.1 MB",
            addedDate: "13/04/2024",
            description: "Conceitos fundamentais de mecânica"
        },
        {
            id: 4,
            title: "Química Geral",
            author: "Ana Pereira",
            subject: "quimica",
            filename: "quimica-geral.pdf",
            fileSize: "2.5 MB",
            addedDate: "12/04/2024",
            description: "Introdução à química geral"
        }
    ]
};

// ===== ESTADO DA BIBLIOTECA =====
let libraryState = {
    currentSubject: 'all',
    searchTerm: '',
    currentPdf: null,
    currentEditId: null
};

// ===== INICIALIZAÇÃO DA BIBLIOTECA =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando Biblioteca Digital CPS...');
    
    // Inicializar sistemas do header
    initializeHeaderSystems();

    // Inicializar biblioteca
    initLibrary();
});

function initializeHeaderSystems() {
    initializeZoomControls();
    initializeSocialLinks();
}

function initLibrary() {
    // Verificar status de admin
    checkAdminStatus();
    
    // Renderizar livros
    renderBooks();
    
    // Atualizar estatísticas
    updateStatistics();
    
    // Configurar event listeners
    setupEventListeners();
    
    // Configurar filtros
    setupFilters();
}

function renderBooks() {
    const booksContainer = document.getElementById('booksContainer');
    const isAdmin = checkAdminStatus();
    
    booksContainer.innerHTML = '';
    
    libraryData.books.forEach(book => {
        const bookCard = createBookCard(book, isAdmin);
        booksContainer.appendChild(bookCard);
    });
}

function createBookCard(book, isAdmin) {
    const bookCard = document.createElement('div');
    bookCard.className = 'book-card cps-card';
    bookCard.setAttribute('data-subject', book.subject);
    bookCard.setAttribute('data-title', book.title);
    bookCard.setAttribute('data-author', book.author);
    
    const subjectNames = {
        'matematica': 'Matemática',
        'portugues': 'Português',
        'fisica': 'Física',
        'quimica': 'Química',
        'biologia': 'Biologia',
        'historia': 'História',
        'geografia': 'Geografia',
        'ingles': 'Inglês',
        'espanhol': 'Espanhol',
        'filosofia': 'Filosofia',
        'sociologia': 'Sociologia',
        'artes': 'Artes',
        'educacao-fisica': 'Educação Física'
    };

    const subjectIcons = {
        'matematica': 'fa-calculator',
        'portugues': 'fa-pen-fancy',
        'fisica': 'fa-atom',
        'quimica': 'fa-flask',
        'biologia': 'fa-dna',
        'historia': 'fa-landmark',
        'geografia': 'fa-globe-americas',
        'ingles': 'fa-language',
        'espanhol': 'fa-language',
        'filosofia': 'fa-brain',
        'sociologia': 'fa-users',
        'artes': 'fa-palette',
        'educacao-fisica': 'fa-running'
    };

    const subjectColors = {
        'matematica': 'cps-bg-azul',
        'portugues': 'cps-bg-laranja',
        'fisica': 'cps-bg-verde',
        'quimica': 'cps-bg-laranja',
        'biologia': 'cps-bg-verde',
        'historia': 'cps-bg-azul',
        'geografia': 'cps-bg-verde',
        'ingles': 'cps-bg-azul',
        'espanhol': 'cps-bg-laranja',
        'filosofia': 'cps-bg-azul',
        'sociologia': 'cps-bg-laranja',
        'artes': 'cps-bg-verde',
        'educacao-fisica': 'cps-bg-laranja'
    };

    bookCard.innerHTML = `
        <div class="book-cover ${subjectColors[book.subject]}">
            <i class="subject-icon fas ${subjectIcons[book.subject]}"></i>
        </div>
        <div class="book-content">
            <span class="book-category cps-badge">${subjectNames[book.subject]}</span>
            <h3 class="book-title">${book.title}</h3>
            <div class="book-author">
                <i class="fas fa-user-edit"></i>
                ${book.author}
            </div>
            <div class="book-meta">
                <span><i class="fas fa-calendar"></i> Adicionado em: ${book.addedDate}</span>
                <span><i class="fas fa-file-pdf"></i> PDF - ${book.fileSize}</span>
            </div>
            ${book.description ? `<p class="book-description">${book.description}</p>` : ''}
            <div class="book-actions">
                <button class="cps-btn cps-btn-secondary" onclick="viewPdf('${book.filename}', '${book.title}')">
                    <i class="fas fa-eye"></i>
                    Visualizar
                </button>
                <button class="cps-btn cps-btn-primary" onclick="downloadBook('${book.filename}', '${book.title}')">
                    <i class="fas fa-download"></i>
                    Download
                </button>
            </div>
            ${isAdmin ? `
                <div class="book-admin-actions">
                    <button class="edit-book-btn" onclick="editBook(${book.id})">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="delete-book-btn" onclick="deleteBook(${book.id})">
                        <i class="fas fa-trash"></i> Excluir
                    </button>
                </div>
            ` : ''}
        </div>
    `;
    
    return bookCard;
}

function updateStatistics() {
    const totalBooks = libraryData.books.length;
    const uniqueSubjects = new Set(libraryData.books.map(book => book.subject)).size;
    
    document.getElementById('totalBooks').textContent = totalBooks;
    document.getElementById('totalSubjects').textContent = uniqueSubjects;
}

function setupEventListeners() {
    // Filtro de matéria
    const subjectFilter = document.getElementById('subjectFilter');
    if (subjectFilter) {
        subjectFilter.addEventListener('change', function() {
            libraryState.currentSubject = this.value;
            filterBooks();
        });
    }
    
    // Busca de livros
    const searchInput = document.getElementById('searchBooks');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            libraryState.searchTerm = this.value.toLowerCase();
            filterBooks();
        });
    }
    
    // Fechar modais ao clicar fora
    window.addEventListener('click', function(event) {
        const pdfModal = document.getElementById('pdfModal');
        const bookFormModal = document.getElementById('bookFormModal');
        
        if (event.target === pdfModal) {
            closePdfModal();
        }
        if (event.target === bookFormModal) {
            closeBookFormModal();
        }
    });
    
    // Fechar modais com ESC
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closePdfModal();
            closeBookFormModal();
        }
    });

    // Formulário de livro
    document.getElementById('bookForm').addEventListener('submit', saveBook);
}

function setupFilters() {
    // Preencher opções de matérias baseadas nos livros existentes
    const subjectFilter = document.getElementById('subjectFilter');
    const subjects = new Set(libraryData.books.map(book => book.subject));
    
    const existingOptions = Array.from(subjectFilter.options).map(opt => opt.value);
    
    subjects.forEach(subject => {
        if (!existingOptions.includes(subject)) {
            const option = document.createElement('option');
            option.value = subject;
            option.textContent = formatSubjectName(subject);
            subjectFilter.appendChild(option);
        }
    });
}

function formatSubjectName(subject) {
    const subjectNames = {
        'matematica': 'Matemática',
        'portugues': 'Português',
        'fisica': 'Física',
        'quimica': 'Química',
        'biologia': 'Biologia',
        'historia': 'História',
        'geografia': 'Geografia',
        'ingles': 'Inglês',
        'espanhol': 'Espanhol',
        'filosofia': 'Filosofia',
        'sociologia': 'Sociologia',
        'artes': 'Artes',
        'educacao-fisica': 'Educação Física'
    };
    
    return subjectNames[subject] || subject.charAt(0).toUpperCase() + subject.slice(1);
}

function filterBooks() {
    const bookCards = document.querySelectorAll('.book-card');
    let visibleCount = 0;
    
    bookCards.forEach(card => {
        const subject = card.dataset.subject;
        const title = card.dataset.title.toLowerCase();
        const author = card.dataset.author.toLowerCase();
        
        const matchesSubject = libraryState.currentSubject === 'all' || subject === libraryState.currentSubject;
        const matchesSearch = !libraryState.searchTerm || 
                            title.includes(libraryState.searchTerm) ||
                            author.includes(libraryState.searchTerm);
        
        if (matchesSubject && matchesSearch) {
            card.style.display = 'block';
            visibleCount++;
            card.style.animation = 'fadeIn 0.5s ease';
        } else {
            card.style.display = 'none';
        }
    });
    
    showNoResultsMessage(visibleCount === 0);
}

function showNoResultsMessage(show) {
    let message = document.getElementById('noResultsMessage');
    
    if (show && !message) {
        message = document.createElement('div');
        message.id = 'noResultsMessage';
        message.className = 'no-results-message cps-card';
        message.innerHTML = `
            <div style="text-align: center; padding: 40px; color: var(--text-secondary);">
                <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 15px; color: var(--cps-azul-claro);"></i>
                <h3 style="color: var(--cps-azul-escuro); margin-bottom: 10px;">Nenhum livro encontrado</h3>
                <p>Tente alterar os filtros ou termos de busca.</p>
            </div>
        `;
        
        const booksContainer = document.getElementById('booksContainer');
        booksContainer.appendChild(message);
    } else if (!show && message) {
        message.remove();
    }
}

// ===== GERENCIAMENTO DE LIVROS =====
function openAddBookModal() {
    libraryState.currentEditId = null;
    document.getElementById('bookFormTitle').textContent = 'Adicionar Livro';
    document.getElementById('bookForm').reset();
    document.getElementById('bookFormModal').style.display = 'flex';
}

function editBook(id) {
    const book = libraryData.books.find(b => b.id === id);
    
    if (book) {
        libraryState.currentEditId = id;
        document.getElementById('bookFormTitle').textContent = 'Editar Livro';
        document.getElementById('bookTitle').value = book.title;
        document.getElementById('bookAuthor').value = book.author;
        document.getElementById('bookSubject').value = book.subject;
        document.getElementById('bookDescription').value = book.description || '';
        document.getElementById('bookFormModal').style.display = 'flex';
    }
}

function deleteBook(id) {
    if (confirm('Tem certeza que deseja excluir este livro?')) {
        libraryData.books = libraryData.books.filter(book => book.id !== id);
        saveLibraryData();
        renderBooks();
        updateStatistics();
        showNotification('Livro excluído com sucesso!', 'success');
    }
}

function saveBook(event) {
    event.preventDefault();
    
    const title = document.getElementById('bookTitle').value;
    const author = document.getElementById('bookAuthor').value;
    const subject = document.getElementById('bookSubject').value;
    const description = document.getElementById('bookDescription').value;
    const fileInput = document.getElementById('bookFile');
    
    // Validar arquivo (apenas para novos livros)
    if (!libraryState.currentEditId && (!fileInput || !fileInput.files[0])) {
        showNotification('Por favor, selecione um arquivo PDF.', 'error');
        return;
    }
    
    const bookData = {
        id: libraryState.currentEditId || Math.max(...libraryData.books.map(b => b.id), 0) + 1,
        title: title,
        author: author,
        subject: subject,
        description: description,
        addedDate: new Date().toLocaleDateString('pt-BR'),
        fileSize: "2.5 MB" // Em uma implementação real, calcularia do arquivo
    };
    
    // Gerar nome de arquivo
    if (!libraryState.currentEditId) {
        const file = fileInput.files[0];
        bookData.filename = generateFilename(title, file.name);
    }
    
    if (libraryState.currentEditId) {
        // Editar livro existente
        const index = libraryData.books.findIndex(b => b.id === libraryState.currentEditId);
        if (index !== -1) {
            // Manter filename existente
            bookData.filename = libraryData.books[index].filename;
            libraryData.books[index] = { ...libraryData.books[index], ...bookData };
        }
        showNotification('Livro atualizado com sucesso!', 'success');
    } else {
        // Adicionar novo livro
        libraryData.books.unshift(bookData);
        showNotification('Livro adicionado com sucesso!', 'success');
    }
    
    saveLibraryData();
    renderBooks();
    updateStatistics();
    closeBookFormModal();
}

function generateFilename(title, originalFilename) {
    const extension = originalFilename.split('.').pop();
    const safeTitle = title.toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
    return `${safeTitle}.${extension}`;
}

function enableEditMode() {
    showNotification('Modo de edição ativado. Use os botões de edição nos livros.', 'info');
}

function closeBookFormModal() {
    document.getElementById('bookFormModal').style.display = 'none';
    libraryState.currentEditId = null;
}

function saveLibraryData() {
    localStorage.setItem('libraryData', JSON.stringify(libraryData));
}

// ===== FUNÇÕES GLOBAIS PARA INTERAÇÃO COM LIVROS =====
window.viewPdf = function(pdfFilename, bookTitle) {
    libraryState.currentPdf = pdfFilename;
    
    const modal = document.getElementById('pdfModal');
    const pdfTitle = document.getElementById('pdfTitle');
    const pdfDescription = document.getElementById('pdfDescription');
    
    pdfTitle.textContent = bookTitle;
    pdfDescription.textContent = `Arquivo: ${pdfFilename}`;
    
    const pdfViewer = document.getElementById('pdfViewer');
    pdfViewer.innerHTML = `
        <div class="pdf-placeholder">
            <i class="pdf-icon fas fa-book"></i>
            <h3>${bookTitle}</h3>
            <p>Arquivo: ${pdfFilename}</p>
            <p style="margin-top: 20px; opacity: 0.7;">
                Em uma implementação real, o PDF seria carregado aqui.<br>
                Por enquanto, use o botão de download.
            </p>
        </div>
    `;
    
    modal.style.display = 'flex';
    document.body.classList.add('modal-open');
    
    showNotification(`Abrindo: ${bookTitle}`, 'info');
};

window.downloadBook = function(pdfFilename, bookTitle) {
    // Simular download
    showNotification(`Download iniciado: ${bookTitle}`, 'success');
    
    setTimeout(() => {
        showNotification(`Download concluído: ${bookTitle}`, 'success');
    }, 2000);
};

window.closePdfModal = function() {
    const modal = document.getElementById('pdfModal');
    modal.style.display = 'none';
    document.body.classList.remove('modal-open');
};

window.downloadPdf = function() {
    if (libraryState.currentPdf) {
        // Encontrar o livro pelo filename
        const book = libraryData.books.find(b => b.filename === libraryState.currentPdf);
        if (book) {
            downloadBook(book.filename, book.title);
        }
    }
};

window.printPdf = function() {
    showNotification('Preparando para impressão...', 'info');
    
    setTimeout(() => {
        showNotification('Use Ctrl+P para imprimir a página', 'info');
    }, 1000);
};

// ===== SISTEMA DE NOTIFICAÇÕES =====
function showNotification(message, type = 'info') {
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="notification-icon ${getNotificationIcon(type)}"></i>
            <span class="notification-text">${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'fas fa-check-circle',
        'error': 'fas fa-exclamation-circle',
        'warning': 'fas fa-exclamation-triangle',
        'info': 'fas fa-info-circle'
    };
    return icons[type] || 'fas fa-info-circle';
}

// ===== OTIMIZAÇÕES =====
function preloadHeaderImages() {
    const images = [
        'logo-governo-do-estado-sp.png',
        'centro-paula-souza-logo.svg',
        'Etec.png'
    ];
    
    images.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}

window.addEventListener('load', preloadHeaderImages);