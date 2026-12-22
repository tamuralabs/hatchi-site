# hatchi.com.br

Landing do Hatchi, feita à mão (GitHub Pages). Cadastro, login e pagamento ficam na central (`https://central.hatchi.com.br`).

Os dados da loja (`api/loja`, `api/publico`) e o texto dos Termos, da Licença e da Privacidade (trecho entre `<!-- central:<doc> -->` e `<!-- /central:<doc> -->`) vêm da central no ar: no repositório hatchi-plataforma, `bash site/publicar-vendas.sh` atualiza e envia (só `node site/gerar.mjs --so-dados <pasta-deste-site> --de https://central.hatchi.com.br` atualiza sem enviar).

`_lista/` é o worker da lista de espera (lista.hatchi.com.br), que continua atendendo o "apagar o meu e-mail" da Privacidade.

Fontes Manrope e Inter (SIL Open Font License, textos em `brand/`).
