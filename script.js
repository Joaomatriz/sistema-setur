// ===== SISTEMA DE ABAS =====
const authTabs = document.querySelectorAll('.auth-tab');
const tabContents = document.querySelectorAll('.tab-content');

authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.getAttribute('data-tab');
        
        authTabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        tab.classList.add('active');
        document.getElementById(targetTab).classList.add('active');
    });
});

// ===== FUNÇÕES AUXILIARES =====
function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showError(input, errorElement) {
    input.classList.add('error');
    input.classList.remove('success');
    errorElement.style.display = 'block';
}

function showSuccess(input, successElement) {
    input.classList.remove('error');
    input.classList.add('success');
    if (successElement) {
        successElement.style.display = 'block';
    }
}

function hideMessages(input, errorElement, successElement = null) {
    input.classList.remove('error', 'success');
    errorElement.style.display = 'none';
    if (successElement) {
        successElement.style.display = 'none';
    }
}

// ===== FORMULÁRIO DE LOGIN COM SESSIONSTORAGE =====
const loginForm = document.getElementById('loginForm');
const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const loginEmailError = document.getElementById('loginEmailError');
const loginPasswordError = document.getElementById('loginPasswordError');

loginEmail.addEventListener('blur', function() {
    if (this.value && !validateEmail(this.value)) {
        showError(this, loginEmailError);
    } else if (this.value) {
        hideMessages(this, loginEmailError);
        this.classList.add('success');
    }
});

loginEmail.addEventListener('input', function() {
    if (this.classList.contains('error')) {
        hideMessages(this, loginEmailError);
    }
});

loginPassword.addEventListener('blur', function() {
    if (this.value && this.value.length < 6) {
        showError(this, loginPasswordError);
    } else if (this.value) {
        hideMessages(this, loginPasswordError);
        this.classList.add('success');
    }
});

loginPassword.addEventListener('input', function() {
    if (this.classList.contains('error')) {
        hideMessages(this, loginPasswordError);
    }
});

// ===== FORMULÁRIO DE LOGIN COM COMUNICAÇÃO AO SERVIDOR =====
// ... (código anterior do loginForm, loginEmail, etc.)

// NOTE: NÃO REMOVA ESTES EVENT LISTENERS:
// loginEmail.addEventListener('blur', ...);
// loginPassword.addEventListener('blur', ...);

loginForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    let isValid = true;
    
    // --- 1. Validação do Frontend (mantida para melhor experiência) ---
    if (!validateEmail(loginEmail.value)) {
        showError(loginEmail, loginEmailError);
        isValid = false;
    }

    if (loginPassword.value.length < 6) {
        showError(loginPassword, loginPasswordError);
        isValid = false;
    }

    if (isValid) {
        // --- 2. Preparar Dados para Envio ---
        const dadosLogin = {
            email: loginEmail.value,
            senha: loginPassword.value
        };

        // --- 3. Comunicação Assíncrona com o Servidor (Backend) ---
        // Altere 'caminho/para/seu/endpoint-login.php' para o script PHP ou rota que processa o login
        try {
            const resposta = await fetch('/API/usuarios/login_usuario.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(dadosLogin)
            });

            // O servidor deve responder com um JSON indicando sucesso ou erro
            const resultado = await resposta.json();

            if (resposta.ok && resultado.success) { // Sucesso
                
                // Salvar dados da sessão com as informações (nome, etc.) que o servidor enviou
                sessionStorage.setItem('usuarioLogado', 'true');
                sessionStorage.setItem('emailUsuario', dadosLogin.email);
                sessionStorage.setItem('nomeUsuario', resultado.nomeUsuario || 'Usuário'); 
                
                // Redirecionar
                window.location.href = 'painel.html';

            } else { // Erro de autenticação ou outro erro
                // Mensagem de erro que pode vir do servidor (ex: resultado.mensagem) ou padrão
                alert(`❌ Falha no Login: ${resultado.mensagem || 'Email ou senha incorretos.'}`);
                // Opcional: Limpar a senha no formulário
                loginPassword.value = '';
            }

        } catch (erro) {
            // Este erro captura problemas de rede ou falha na comunicação
            console.error('Erro na comunicação com o servidor:', erro);
            alert('⚠️ Erro de conexão com o servidor. Tente novamente mais tarde.');
        }
    }
});

// ===== FORMULÁRIO DE CADASTRO =====
const registerForm = document.getElementById('registerForm');
const registerName = document.getElementById('registerName');
const registerEmail = document.getElementById('registerEmail');
const registerPassword = document.getElementById('registerPassword');
const confirmPassword = document.getElementById('confirmPassword');
const acceptTerms = document.getElementById('acceptTerms');

const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const emailSuccess = document.getElementById('emailSuccess');
const confirmError = document.getElementById('confirmError');
const confirmSuccess = document.getElementById('confirmSuccess');

// Validação do Nome
registerName.addEventListener('blur', function() {
    if (this.value.trim().length < 3) {
        showError(this, nameError);
    } else {
        hideMessages(this, nameError);
        this.classList.add('success');
    }
});

registerName.addEventListener('input', function() {
    if (this.classList.contains('error')) {
        hideMessages(this, nameError);
    }
});

// Validação do Email
registerEmail.addEventListener('blur', function() {
    if (!validateEmail(this.value)) {
        showError(this, emailError);
        emailSuccess.style.display = 'none';
    } else {
        hideMessages(this, emailError);
        showSuccess(this, emailSuccess);
    }
});

registerEmail.addEventListener('input', function() {
    if (this.classList.contains('error')) {
        hideMessages(this, emailError, emailSuccess);
    }
});

// Validação e Força da Senha
const strengthBar = document.getElementById('strengthBar');
const strengthIndicator = strengthBar.querySelector('.strength-indicator');
const passwordHints = document.getElementById('passwordHints');
const hintLength = document.getElementById('hint-length');
const hintUpper = document.getElementById('hint-upper');
const hintLower = document.getElementById('hint-lower');
const hintNumber = document.getElementById('hint-number');

registerPassword.addEventListener('focus', function() {
    strengthBar.style.display = 'block';
    passwordHints.style.display = 'flex';
});

registerPassword.addEventListener('input', function() {
    const password = this.value;
    
    const hasLength = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    // Atualizar hints visuais
    hintLength.classList.toggle('met', hasLength);
    hintUpper.classList.toggle('met', hasUpper);
    hintLower.classList.toggle('met', hasLower);
    hintNumber.classList.toggle('met', hasNumber);

    // Calcular força
    const score = [hasLength, hasUpper, hasLower, hasNumber].filter(Boolean).length;
    
    strengthIndicator.className = 'strength-indicator';
    if (score <= 2) {
        strengthIndicator.classList.add('weak');
    } else if (score === 3) {
        strengthIndicator.classList.add('medium');
    } else if (score === 4) {
        strengthIndicator.classList.add('strong');
    }
});

// Validação de Confirmação de Senha
confirmPassword.addEventListener('input', function() {
    if (this.value && this.value !== registerPassword.value) {
        showError(this, confirmError);
        confirmSuccess.style.display = 'none';
    } else if (this.value === registerPassword.value && this.value !== '') {
        hideMessages(this, confirmError);
        showSuccess(this, confirmSuccess);
    }
});

confirmPassword.addEventListener('blur', function() {
    if (this.value && this.value !== registerPassword.value) {
        showError(this, confirmError);
        confirmSuccess.style.display = 'none';
    }
});

// Submissão do Formulário de Cadastro
// ... (código anterior)

// Submissão do Formulário de Cadastro
registerForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    let isValid = true;

    // --- 1. Validação do Frontend (mantida) ---

    // Validar nome
    if (registerName.value.trim().length < 3) {
        showError(registerName, nameError);
        isValid = false;
    }

    // Validar email
    if (!validateEmail(registerEmail.value)) {
        showError(registerEmail, emailError);
        emailSuccess.style.display = 'none';
        isValid = false;
    }

    // Validar senha
    const password = registerPassword.value;
    const hasLength = password.length >= 8;
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    if (!hasLength || !hasUpper || !hasLower || !hasNumber) {
        registerPassword.classList.add('error');
        isValid = false;
    } else {
        registerPassword.classList.remove('error'); // Limpa o erro se a senha for forte
    }


    // Validar confirmação
    if (confirmPassword.value !== registerPassword.value) {
        showError(confirmPassword, confirmError);
        confirmSuccess.style.display = 'none';
        isValid = false;
    }

    // Validar termos
    if (!acceptTerms.checked) {
        alert('⚠️ Você precisa aceitar os Termos de Uso e Política de Privacidade');
        isValid = false;
    }

    if (isValid) {
        // --- 2. Preparar Dados para Envio ---
        const dadosCadastro = {
            nome: registerName.value,
            email: registerEmail.value,
            senha: registerPassword.value // A senha é enviada, o PHP fará o hash!
        };

        // --- 3. Comunicação Assíncrona com o Servidor (Backend) ---
        // Altere 'caminho/para/seu/cadastro.php' para o script PHP correto
        try {
            const resposta = await fetch('/API/usuarios/cadastrar_usuario.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(dadosCadastro)
            });

            const resultado = await resposta.json();

            if (resposta.ok && resultado.success) { // Sucesso no Cadastro
                
                // Agora, fazemos o login automático e salvamos a sessão (opcional)
                sessionStorage.setItem('usuarioLogado', 'true');
                sessionStorage.setItem('emailUsuario', dadosCadastro.email);
                sessionStorage.setItem('nomeUsuario', dadosCadastro.nome);
                
                alert('🎉 Cadastro realizado com sucesso!\nVocê será redirecionado para o painel.');
                
                // Redirecionar para o painel
                window.location.href = 'painel.html';

            } else { // Erro no servidor (ex: Email já cadastrado)
                alert(`❌ Falha no Cadastro: ${resultado.mensagem || 'Erro desconhecido.'}`);
                // Opcional: Limpar senhas
                registerPassword.value = '';
                confirmPassword.value = '';
            }

        } catch (erro) {
            console.error('Erro na comunicação com o servidor:', erro);
            alert('⚠️ Erro de conexão com o servidor. Tente novamente mais tarde.');
        }
    }
}); 