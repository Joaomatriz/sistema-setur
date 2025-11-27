<?php
// ============================================
// ARQUIVO: API/usuarios/cadastrar_usuario.php
// COMPATÍVEL COM SUA ESTRUTURA DE BANCO
// ============================================

// Configuração para comunicação segura e CORS
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Responde a requisições OPTIONS (preflight CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// --- 1. CONFIGURAÇÃO DO BANCO ---
$servidor = "localhost";
$usuario = "root";
$senha = "setur2025";
$banco = "painel";

try {
    $conn = new mysqli($servidor, $usuario, $senha, $banco);
    
    if ($conn->connect_error) {
        throw new Exception("Falha na conexão: " . $conn->connect_error);
    }
    
    $conn->set_charset("utf8mb4");
    
} catch (Exception $e) {
    error_log("Erro de conexão: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "mensagem" => "Erro interno do servidor. Tente novamente mais tarde."
    ]);
    exit();
}

// --- 2. RECEBER E VALIDAR DADOS ---
$raw_data = file_get_contents("php://input");
$data = json_decode($raw_data);

error_log("Cadastro - Dados recebidos: " . $raw_data);

if (empty($data->nome) || empty($data->email) || empty($data->senha)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "mensagem" => "Nome, email e senha são obrigatórios."
    ]);
    $conn->close();
    exit();
}

// Sanitização
$nome_input = trim($data->nome);
$email_input = filter_var(trim($data->email), FILTER_SANITIZE_EMAIL);
$senha_input = $data->senha;

// Validações específicas
if (strlen($nome_input) < 3) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "mensagem" => "O nome deve ter pelo menos 3 caracteres."
    ]);
    $conn->close();
    exit();
}

if (!filter_var($email_input, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "mensagem" => "Formato de email inválido."
    ]);
    $conn->close();
    exit();
}

// Validação de força da senha
if (strlen($senha_input) < 8 ||
    !preg_match('/[A-Z]/', $senha_input) ||
    !preg_match('/[a-z]/', $senha_input) ||
    !preg_match('/[0-9]/', $senha_input)) {
    
    http_response_code(400);
    echo json_encode([
        "success" => false,
        "mensagem" => "A senha deve ter 8+ caracteres, incluindo maiúscula, minúscula e número."
    ]);
    $conn->close();
    exit();
}

// --- 3. VERIFICAR SE EMAIL JÁ EXISTE ---
$sql_check = "SELECT id FROM usuarios WHERE email = ? LIMIT 1";
$stmt_check = $conn->prepare($sql_check);

if (!$stmt_check) {
    error_log("Erro ao preparar verificação: " . $conn->error);
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "mensagem" => "Erro no servidor ao verificar email."
    ]);
    $conn->close();
    exit();
}

$stmt_check->bind_param("s", $email_input);
$stmt_check->execute();
$stmt_check->store_result();

if ($stmt_check->num_rows > 0) {
    http_response_code(409);
    echo json_encode([
        "success" => false,
        "mensagem" => "Este email já está registado."
    ]);
    $stmt_check->close();
    $conn->close();
    exit();
}
$stmt_check->close();

// --- 4. CRIAR HASH SEGURO DA SENHA ---
$senha_hash = password_hash($senha_input, PASSWORD_DEFAULT);

// --- 5. INSERIR NOVO UTILIZADOR (usando campo 'senha' da sua tabela) ---
$cargo_padrao = "Usuário"; // Cargo padrão

$sql_insert = "INSERT INTO usuarios (nome, email, senha, cargo) VALUES (?, ?, ?, ?)";
$stmt_insert = $conn->prepare($sql_insert);

if (!$stmt_insert) {
    error_log("Erro ao preparar inserção: " . $conn->error);
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "mensagem" => "Erro no servidor ao criar conta."
    ]);
    $conn->close();
    exit();
}

$stmt_insert->bind_param("ssss", $nome_input, $email_input, $senha_hash, $cargo_padrao);

if ($stmt_insert->execute()) {
    
    // ✅ CADASTRO BEM-SUCEDIDO
    $novo_id = $stmt_insert->insert_id;
    
    http_response_code(201);
    echo json_encode([
        "success" => true,
        "mensagem" => "Conta criada com sucesso!",
        "nomeUsuario" => $nome_input,
        "emailUsuario" => $email_input,
        "cargoUsuario" => $cargo_padrao,
        "userId" => $novo_id
    ]);
    
    error_log("Novo usuário registado: " . $email_input . " (ID: " . $novo_id . ")");
    
} else {
    
    // ❌ ERRO NA INSERÇÃO
    error_log("Erro ao inserir usuário: " . $stmt_insert->error);
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "mensagem" => "Erro ao criar conta. Tente novamente."
    ]);
    
}

$stmt_insert->close();
$conn->close();
?>