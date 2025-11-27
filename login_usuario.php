<?php
// ============================================
// ARQUIVO: API/usuarios/login_usuario.php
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

error_log("Login - Dados recebidos: " . $raw_data);

if (empty($data->email) || empty($data->senha)) {
    http_response_code(400);
    echo json_encode([
        "success" => false, 
        "mensagem" => "Email e senha são obrigatórios."
    ]);
    $conn->close();
    exit();
}

// Sanitização
$email_input = filter_var(trim($data->email), FILTER_SANITIZE_EMAIL);
$senha_input = $data->senha;

if (!filter_var($email_input, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode([
        "success" => false, 
        "mensagem" => "Formato de email inválido."
    ]);
    $conn->close();
    exit();
}

// --- 3. BUSCAR UTILIZADOR (usando campo 'senha' da sua tabela) ---
$sql = "SELECT id, nome, email, cargo, senha FROM usuarios WHERE email = ? LIMIT 1";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    error_log("Erro ao preparar statement: " . $conn->error);
    http_response_code(500);
    echo json_encode([
        "success" => false, 
        "mensagem" => "Erro no servidor ao processar login."
    ]);
    $conn->close();
    exit();
}

$stmt->bind_param("s", $email_input);
$stmt->execute();
$resultado = $stmt->get_result();

// --- 4. VERIFICAR CREDENCIAIS ---
if ($resultado->num_rows === 1) {
    $usuario = $resultado->fetch_assoc();
    
    // Verifica se a senha está em hash ou texto plano
    $senha_bd = $usuario['senha'];
    $senha_valida = false;
    
    // Tenta verificar como hash primeiro
    if (password_verify($senha_input, $senha_bd)) {
        $senha_valida = true;
    } 
    // Se falhar, compara texto plano (TEMPORÁRIO - não recomendado)
    elseif ($senha_input === $senha_bd) {
        $senha_valida = true;
        
        // IMPORTANTE: Atualiza para hash na próxima oportunidade
        $novo_hash = password_hash($senha_input, PASSWORD_DEFAULT);
        $update_sql = "UPDATE usuarios SET senha = ? WHERE id = ?";
        $update_stmt = $conn->prepare($update_sql);
        $update_stmt->bind_param("si", $novo_hash, $usuario['id']);
        $update_stmt->execute();
        $update_stmt->close();
        
        error_log("Senha convertida para hash: " . $email_input);
    }
    
    if ($senha_valida) {
        
        // ✅ LOGIN BEM-SUCEDIDO
        http_response_code(200);
        echo json_encode([
            "success" => true,
            "mensagem" => "Login realizado com sucesso!",
            "nomeUsuario" => $usuario['nome'],
            "emailUsuario" => $usuario['email'],
            "cargoUsuario" => $usuario['cargo'] ?? 'Usuário',
            "userId" => $usuario['id']
        ]);
        
        error_log("Login bem-sucedido: " . $usuario['email']);
        
    } else {
        // ❌ SENHA INCORRETA
        http_response_code(401);
        echo json_encode([
            "success" => false, 
            "mensagem" => "Email ou senha incorretos."
        ]);
        
        error_log("Tentativa de login falhou (senha incorreta): " . $email_input);
    }
    
} else {
    // ❌ USUÁRIO NÃO ENCONTRADO
    http_response_code(401);
    echo json_encode([
        "success" => false, 
        "mensagem" => "Email ou senha incorretos."
    ]);
    
    error_log("Tentativa de login falhou (usuário não encontrado): " . $email_input);
}

$stmt->close();
$conn->close();
?>