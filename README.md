# ZackLab · site da consultoria

[Site publicado](https://zacklab.vercel.app) · [Método](metodo.html) · [Projetos](projetos.html) · [Contato](contato.html)

As páginas são documentos HTML independentes. Imagens, estilos e scripts ficam em `assets/`. Uma alteração na navegação precisa funcionar também para quem chega direto à página de um projeto.

## No terminal

Na raiz do repositório, execute os comandos abaixo.

```sh
# Python 3 · Ctrl+C encerra o servidor
python -m http.server 8000 --bind 127.0.0.1 --directory "."
```

## Notas de desenvolvimento

Abra [a página local](http://127.0.0.1:8000/index.html). Siga os links até o contato e volte pelo histórico. Depois, abra [projetos](http://127.0.0.1:8000/projetos.html) em uma aba nova. Confira se as imagens carregam sem passar pela página inicial.

O fundo em `assets/js/bg.js` consulta `prefers-reduced-motion`. Ao mudar a animação, teste a página com a preferência de redução de movimento ligada e desligada.
