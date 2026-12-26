# Feats pendentes

Ideias aprovadas pelo autor, mas guardadas para depois. Nada daqui entra no jogo sem ele pedir. Ao começar uma delas, abrir uma rodada de perguntas antes do código.

## Código de recuperação do progresso

**Guardado em 25/12/2026.** Decidido na revisão da Fase 8 (ver `fase-8-vila.md`).

**O problema.** O progresso fica só no navegador do aparelho. Trocar de celular começa do zero, e no iPhone o app instalado não enxerga o que foi jogado no Safari. Com personagens e upgrades permanentes, essa perda pesa mais.

**A ideia.** O jogo gera um código secreto para o jogador. Digitando o código em outro aparelho, ele recebe os personagens de volta. Sem e-mail e sem senha.

**O que exige**
- Duas tabelas novas no banco: jogador (com o código guardado só como hash) e personagens dele.
- Rotas na API para criar o código, salvar e carregar, com limite de envios.
- Uma regra para quando dois aparelhos têm progressos diferentes.
- Autorização do autor para criar as tabelas, porque mexe no banco remoto.

**Limites conhecidos**
- Quem perder o código e o aparelho perde o progresso.
- Não impede trapaça: o jogo roda no navegador, então o progresso enviado pode ser alterado.

**O que já fica pronto antes.** O salvamento da Fase 8 separa o progresso por personagem, no formato que as tabelas vão usar.

**Alternativa descartada por enquanto:** cadastro com e-mail e senha. Pede login, troca de senha, envio de e-mail e cuidado com dados pessoais.
