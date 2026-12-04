# Publicação do frontend com reCAPTCHA v3

## Homologação WSL2

O procedimento operacional local continua em `/home/ist_user/atualizar-homolog.sh`. O build Angular desse procedimento usa `npx ng build --configuration=homologation`, que seleciona `environment.homolog.ts`. O diretório esperado continua sendo `dist/sakai-ng/browser`.

A etapa de exportação usa `git archive` sobre o commit selecionado pelo script. Para executar o procedimento atualizado, esse commit precisa incluir a configuração `homologation` e o environment correspondente. A revisão do comando foi feita sem executar a publicação.

O backup privado anterior à alteração está em `/home/ist_user/ist-homolog-backups/procedimento-recaptcha-2dsct1xl/atualizar-homolog.sh`. Para reverter apenas a mudança do comando, restaure o script desse backup com modo executável e confira a sintaxe com `bash -n`.

## Verificação antes de publicar em produção

Use a raiz do checkout confiável que gerou o artefato, com as mesmas dependências, a mesma versão do Node e os mesmos inputs de build. Use a saída padrão em `dist/` ou uma pasta fora do checkout. Uma pasta de saída não ignorada dentro do checkout pode entrar na varredura do Tailwind e alterar o CSS da compilação de referência. Configure a Site Key pública registrada para produção em `environment.prod.ts`. A chave secreta permanece no ambiente do backend.

```sh
npx ng build --configuration=production
node scripts/deploy/bin/validar-frontend-producao.mjs --configuration=production dist/sakai-ng/browser
```

O verificador confere o file replacement, lê as chaves dos environments e examina os arquivos JavaScript e HTML do artefato. Em seguida, gera um build de produção de referência em diretório temporário e compara o inventário e o conteúdo de todos os arquivos. Ele informa o resultado sem imprimir as chaves. A compilação continua disponível com placeholder para testes locais. Nesse caso, a validação pré-publicação retorna código 1.

Na futura integração ao deploy do VPS, execute o verificador como etapa obrigatória no host de build, sobre a pasta `browser` exata que será empacotada. Aborte antes de gerar ou transferir o pacote se a verificação falhar. Após a aprovação, preserve o conteúdo validado e confira o hash do pacote na transferência. O verificador comprova a correspondência com o checkout usado para a compilação. O cadastro da chave para o domínio real deve ser confirmado no Google antes do primeiro deploy.
