# Script para publicar o projeto KWANZA_PAY no GitHub

Write-Host "Iniciando processo de publicação..." -ForegroundColor Cyan

# Inicializar Git
if (-not (Test-Path .git)) {
    Write-Host "Inicializando repositório Git..."
    git init
} else {
    Write-Host "Repositório Git já inicializado."
}

# Adicionar arquivos
Write-Host "Adicionando arquivos..."
git add .

# Commit
Write-Host "Realizando commit inicial..."
git commit -m "Initial commit"

# Renomear branch para main
Write-Host "Configurando branch main..."
git branch -M main

# Adicionar remoto
Write-Host "Configurando repositório remoto..."
if (git remote) {
    git remote remove origin
}
git remote add origin https://github.com/kiassecafernando00-a11y/KWANZA_PAY.git

# Push
Write-Host "Enviando para o GitHub..."
git push -u origin main

Write-Host "Processo concluído!" -ForegroundColor Green
