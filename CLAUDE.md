# Buscador do auxílio tecnológico (R$ 5.000)

Site gratuito, feito pelo professor Rogério Santos, para os colegas da rede estadual do RJ (SEEDUC, DEGASE e FAETEC) escolherem um notebook, desktop ou tablet que cumpra as regras da cota de compensação de despesas tecnológicas de R$ 5.000.

## Arquivos
- `index.html`: o site inteiro (HTML, CSS e JavaScript num só arquivo, sem build). Publicado no GitHub Pages em https://rogefisica-commits.github.io/auxilio-tecnologico/ (repositório rogefisica-commits/auxilio-tecnologico, branch main). Para atualizar: `git commit` e `git push`.
- `CLAUDE.md`: este resumo do projeto.
- `IOERJTraceableFile*.pdf` (3 arquivos): o Decreto nº 50.585, de 18/12/2026, no Diário Oficial do RJ (ano LII, nº 232-A, páginas 1 a 3). O Anexo Único com as especificações está nas páginas 2 e 3.
- `SEI_ERJ - 147502667 - Minuta de Decreto.PDF`: a minuta antiga, só para comparação.
- `tests/teste.mjs`: testes automáticos. Rode `node tests/teste.mjs` depois de cada mudança (deve dizer `OK`).
- `docs/superpowers/`: desenho e plano das melhorias de dez/2026.

## Base das regras
- Decreto nº 50.585, de 18/12/2026 (DOERJ de 18/12/2026, processo SEI-030001/059898/2026). O Anexo Único é idêntico ao da minuta SEI 147502667.
- O que mudou da minuta para o decreto (atualizado no site em 20/12/2026): inclui a FAETEC; quem gastar menos de R$ 5.000 devolve a diferença (a minuta dispensava); a nota tem de mostrar o valor de cada aparelho; o prazo para comprovar (cotas pagas em dez/2026) vai de 01/01/2027 até 120 dias depois; o Termo de Adesão é aceito junto com a comprovação; quem se desliga comprova até o desligamento; 10 dias para recurso.
- Todas as regras ficam no objeto `REGRAS`, no começo do `<script>`. Se o decreto mudar algum número, mude só ali (e o texto da seção "O que o decreto exige", se for o caso).
- Mínimos atuais:
  - Notebook: i3/Ryzen 3 de geração com suporte, 8 GB RAM, SSD 256 GB, tela de 14" ou mais Full HD, Wi-Fi ac, webcam 720p, garantia de 12 meses.
  - Desktop: i3/Ryzen 3, 8 GB, SSD 256 GB, monitor Full HD de 21,5" ou mais, 4 USB (2 USB 3.0), teclado ABNT ou ABNT2 e mouse, garantia de 12 meses.
  - Tablet: tela de 10,5" ou mais, 8 núcleos, 6 GB de RAM física (RAM virtual não conta), 128 GB, câmera traseira de 8 MP e frontal de 5 MP, 7.000 mAh ou 8 h, USB-C, garantia de 12 meses.
  - Garantia: quase nenhum anúncio informa. Em branco, não trava o veredito nem entra em "Não achei"; aparece uma observação (ℹ) avisando que aparelho novo de marca vendido no Brasil costuma ter 12 meses e que importados de marketplace podem não ter. Preenchida com menos de 12 meses, reprova.
- Itens que o site não confere campo a campo (Wi-Fi, Bluetooth, portas, teclado ABNT ou ABNT2, bivolt, RJ-45, sistema com suporte) aparecem no `LEMBRETE` no fim do veredito. No desktop o Wi-Fi e o RJ-45 podem ser por adaptador e não se exige Bluetooth.
- Nota fiscal no nome do servidor, com o valor de cada aparelho; comprovação de 01/01/2027 até 120 dias depois; compras desde 01/01/2026 valem.

## Como o site funciona
- Não usa IA nem servidor: tudo roda no navegador, custo zero por busca.
- `M`: lista de modelos pré-pesquisados (38 em dez/2026). Campos: k=tipo, n=nome, cod=código do fabricante, q=termo de busca (quando não há código), c=processador, cn=nível 3/5/7, r=RAM, s=armazenamento, t=tela, x=resolução, ct/cf=câmeras traseira/frontal (MP), b=bateria (mAh), h=horas de uso, bt=Bluetooth (só tablets; conferidos nas fichas dos fabricantes em 14/12/2026, e um teste garante que cumprem o decreto), p=preço de referência (null se desconhecido), l=onde, st='ok' ou 'at' (atenção), o=observação.
- `NAO`: modelos que parecem servir mas não passam.
- `LOJAS`: links de busca (Google Shopping, Zoom, Buscapé, Mercado Livre, Magalu, Amazon, KaBuM). Buscam pelo código do fabricante para achar o modelo exato.
- Seção "Confira se ele serve": o professor cola o link ou o texto do anúncio; a função `ler()` extrai as especificações por expressões regulares e preenche os campos; `conferir()` dá o veredito. O site não consegue abrir a página da loja (lê só o texto do link). Links do Google Shopping não trazem especificações.
- Filtro de valor tem opção "Outro valor..." com campo livre.
- Filtros de processador, RAM, armazenamento e tela mudam conforme o tipo (`FOP` e `opcoesFiltro()`): só aparecem opções com pelo menos um modelo em `M`.
- A conferência lê a geração do Intel e a série do Ryzen (`serieRyzen()`): Ryzen 4000 ou mais novo serve (decisão do professor, dez/2026), 3000 é alerta, 2000 ou mais antigo não serve; nomes novos de 3 dígitos (Ryzen 5 220, AI 5 330) servem. Intel "Core 3/5/7 (sem i)" (ex.: Core 5 120U) também é reconhecido e serve. Se o professor digitar o código do modelo Intel (1235) no campo de geração, o site calcula a geração (12).
- `og.png`: imagem da prévia do WhatsApp (1200×630), apontada pelas meta tags `og:image`.
- Botão "Mandar para um colega" usa o compartilhamento do celular ou abre o WhatsApp. Quando o site estiver no GitHub Pages, dá para pôr `og:image` com o endereço completo de uma imagem.

## Cuidados ao atualizar
- Preços de referência são de dezembro de 2026; o site avisa para conferir o preço do dia.
- Antes de pôr um modelo na lista, conferir na ficha técnica: tela Full HD (vários baratos têm tela HD), geração do Intel (10ª ou mais nova), RAM física em tablets.
- Linguagem simples, em português do Brasil. Não é site oficial da SEEDUC.
