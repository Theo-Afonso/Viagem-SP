# São Paulo, em família — guia de viagem colaborativo

Aplicação web estática (HTML + CSS + JavaScript puro, Leaflet e OpenStreetMap) que apresenta o
roteiro proposto da viagem da família a São Paulo, de **26 a 30 de dezembro de 2026**, e permite
que o grupo avalie atrações e restaurantes de forma **anônima**, deixe comentários e acompanhe
o resumo coletivo.

## Estrutura

```
index.html                  Página única (landing + roteiro + mapas + resultados)
css/styles.css              Identidade visual (marfim, grafite, verde-floresta, terracota)
js/config.js                Configuração (Supabase + hash do PIN) — gerado no deploy
js/data.js                  Fonte única de verdade: dias, atrações, restaurantes, coordenadas
js/storage.js               Provider local (localStorage) — modo demonstração
js/supabase-provider.js     Provider compartilhado (Supabase) — votação entre dispositivos
js/maps.js                  Mapas Leaflet por dia (marcadores, legenda, filtros)
js/app.js                   Interface, feedback, comentários, resultados, organizador, exportação
tiles/                      Tiles raster locais (zoom 13–16) — o mapa NÃO consulta servidor externo
tools/fetch-tiles.sh        Script do download único dos tiles (rodar só se a área mudar)
supabase/schema.sql         Tabelas + Row Level Security + função protegida do organizador
.github/workflows/deploy.yml  Deploy automático para GitHub Pages
```

### Tiles do mapa (offline)

O mapa usa tiles pré-baixados para a pasta `tiles/` (dados © OpenStreetMap contributors,
renderizados por tile.openstreetmap.de no download único). O Leaflet carrega-os do próprio
site e o mapa só inicializa quando o usuário abre o painel — **zero requests a servidores
de mapa**. O zoom é limitado a 16 e a navegação à área coberta. Se os pontos do roteiro
mudarem de área, ajuste os ranges em `tools/fetch-tiles.sh` e rode-o uma vez.

## Rodar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

Sem Supabase configurado, o site funciona em **modo demonstração**: as avaliações ficam salvas
apenas no navegador (localStorage) e **não sincronizam entre dispositivos** — o próprio site
avisa isso de forma explícita no topo da página.

---

## Deploy no GitHub Pages (passo a passo)

1. **Crie o repositório** no GitHub e faça push deste projeto para o branch `main`
   (ex.: `usuario/viagem-sp`).

2. **Ative o GitHub Pages** em *Settings → Pages → Build and deployment → Source: GitHub Actions*.

3. **(Opcional, recomendado) Configure o Supabase** para votação compartilhada:
   1. Crie um projeto em [supabase.com](https://supabase.com) (plano gratuito serve).
   2. Abra *SQL Editor* e execute todo o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
      Isso cria as tabelas `votes`, `comments`, `organizer_state` e `organizer_secret`
      com Row Level Security.
   3. Defina o PIN do organizador no banco (uma vez só), no SQL Editor —
      conectado como administrador:
      ```sql
      select public.set_organizer_pin('seu-pin-secreto');
      ```
      Guarde o hash equivalente (veja abaixo) para o secret do GitHub.
   4. Copie em *Project Settings → API*: a **Project URL** e a **anon public key**
      (chave publicável — **nunca** a `service_role`).

4. **Configure os secrets do repositório** em *Settings → Secrets and variables → Actions*:

   | Secret                | Valor                                            |
   |-----------------------|--------------------------------------------------|
   | `SUPABASE_URL`        | URL do projeto (`https://xxxx.supabase.co`)      |
   | `SUPABASE_ANON_KEY`   | Chave anônima (publishable) do Supabase          |
   | `ORGANIZER_PIN_HASH`  | SHA-256 hex do PIN (veja abaixo)                 |

   Para gerar o hash do PIN:
   ```bash
   printf '%s' 'seu-pin-secreto' | sha256sum
   ```
   (No Linux/macOS. O banco valida o PIN via `save_organizer_state` — o hash no client
   é só a primeira trava; a verificação real acontece no Supabase, com RLS.)

   Sem esses secrets, o workflow publica o site em **modo demonstração** (localStorage).

5. **Faça push para `main`.** O workflow gera `js/config.js` a partir dos secrets
   e publica o site em `https://SEU_USUARIO.github.io/NOME_DO_REPOSITORIO/`.
   Todos os caminhos de assets são relativos — funcionam tanto na raiz quanto em subpasta.

### Segurança do modo organizador

- Visitantes comuns **não** alteram o itinerário: no Supabase, a escrita do estado do
  organizador acontece apenas pela função `save_organizer_state(p_token, p_state)`,
  que valida o hash do PIN **no banco** (`security definer`). O token trafega só no
  momento do salvamento e a tabela `organizer_secret` não tem policy de leitura.
- Limitação honesta: os **votos** e **comentários** são anônimos por decisão de design;
  sem contas de usuário, o banco não consegue vincular (nem impedir) um voto duplicado
  do mesmo dispositivo além do identificador aleatório do navegador (`browser_id`).
  Isso é explicado no site e aceito como característica da votação anônima.

---

## Checklist de teste da URL de produção

Depois do deploy, verifique no celular e no desktop:

- [ ] A página abre em `https://usuario.github.io/repositorio/` sem erros no console.
- [ ] O herói mostra a foto da Paulista, as datas e o botão “Vamos escolher nosso roteiro” rola até o roteiro.
- [ ] As 5 abas de dias trocam o conteúdo; cada dia tem seu próprio mapa com apenas os locais daquele dia.
- [ ] Os filtros do mapa (Atrações / Restaurantes / Tudo) funcionam; a legenda aparece abaixo do mapa.
- [ ] Clicar em um marcador abre o popup com nome, endereço, contagem de votos e link “Ver no roteiro”.
- [ ] Os cartões de restaurante mostram culinária, bairro/endereço, categoria de preço e status de horários.
- [ ] Os 7 restaurantes originais aparecem (Z Deli com aviso de mudança de endereço; A Baianeira com aviso de situação a confirmar).
- [ ] Avaliar “Quero muito / Talvez / Prefiro não” em uma atração e em um restaurante atualiza os totais na hora (nos cards e nos popups).
- [ ] Clicar de novo no mesmo botão limpa o voto; “Ainda sem avaliações” aparece onde não há votos.
- [ ] Com Supabase configurado: abrir a mesma URL em outro dispositivo mostra os mesmos totais; um voto novo em um aparelho atualiza o outro (tempo real).
- [ ] Comentários anônimos por dia e o campo geral funcionam e persistem após recarregar.
- [ ] A seção “O que queremos fazer juntos” reflete os votos reais (favoritos, divididos, dispensáveis, saída de 29/12).
- [ ] O PIN do organizador libera: confirmar/opcional/remover, reordenar, editar descrição, definir a saída de 29/12.
- [ ] “Copiar resumo” copia o roteiro com os totais de votos; Imprimir/PDF gera versão limpa (mapas ocultos, todos os dias).
- [ ] Exportar JSON/CSV baixa os dados coletados; o botão de reset pede confirmação.
- [ ] Os avisos de horários não confirmados para o período de festas aparecem (ex.: Farol Santander e Espaço Kazu fechados às segundas; Pedra Grande fechada na terça 29/12).

## Dados e limitações

- **Coordenadas**: verificadas via OpenStreetMap (Nominatim) a partir dos endereços reais, dez/2025.
  Restaurantes sem coordenada verificada aparecem sem marcador no mapa (endereço no cartão) —
  nenhuma posição foi inventada.
- **Fotos**: atrações usam fotografias reais dos locais, baixadas do **Wikimedia Commons**
  e servidas localmente de `img/` (nenhuma requisição externa ao abrir a página). Cada atração
  com mais de uma foto tem um **carrossel** (setas, bolinhas e clique na foto para ampliar no
  lightbox, com navegação por teclado ←/→/Esc). O **crédito do autor e da licença** aparece no
  cartão e no lightbox, com link para a página original no Commons — cada foto pode ser
  auditada por esse link. Restaurantes sem fotografia verificável recebem um cartão tipográfico
  neutro, nunca a foto de outro lugar.
- **Preços**: estimativas com fonte e data indicadas; categorias `$`–`$$$$` são aproximadas.
- **Horários**: os horários regulares **não garantem** funcionamento entre 26–30/12/2026 —
  os cartões sinalizam o que precisa ser confirmado.
- **Rotas**: os mapas mostram a sequência sugerida com marcadores numerados; nenhum desenho
  falso de rota ou tempo de trajeto é exibido.
