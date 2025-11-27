<?php
// Configurações do banco de dados
$servidor = "localhost";  // ou "127.0.0.1"
$usuario = "root";         // nome do usuário do MySQL
$senha = "setur2025";               // senha do usuário
$banco = "painel";      // nome do banco de dados

// Cria a conexão
$conn = new mysqli($servidor, $usuario, $senha, $banco);

// Verifica a conexão
if ($conn->connect_error) {
    die("Falha na conexão: " . $conn->connect_error);
}

// Se tudo estiver certo:
echo "Conexão realizada com sucesso!";
?>
