# Grimório — Magic em português (foco em Commander)

App de celular (Expo / React Native, Android e iPhone) que usa a API da Scryfall para:

- **Buscar cartas** por nome em inglês **ou português**, com filtros de cor, tipo, função no deck
  (rampa, remoção, compra de cards…), valor de mana, raridade e ordenação por popularidade no Commander (EDHREC).
  A sintaxe avançada da Scryfall também funciona (`t:dragon id<=rg`, `o:"draw a card" mv<=2`).
- **Ver cada carta com o texto em português embaixo da imagem**:
  1. se a carta já foi impressa em português, mostra o **texto oficial** (e a imagem da carta em PT);
  2. se não, faz **tradução automática** protegendo símbolos de mana, nome da carta e termos do jogo
     (grimório, cemitério, ficha, mágica…). Dá para **corrigir a tradução** à mão; fica salva.
  - Explicação em português de todas as **palavras-chave** da carta (Voar, Atropelar, Resguardo…).
- **Anotações** em cada carta (dicas, combos, estratégia), salvas automaticamente, com uma aba que lista todas.
- **Decks de Commander**: escolher comandante (ou dois, com parceiro), adicionar cartas com a busca já
  filtrada pela identidade de cor do comandante, validação das regras (100 cartas, 1 cópia, identidade, banidas),
  curva de mana e estatísticas, campo de estratégia do deck, importar/exportar lista (Moxfield, Archidekt…).
- **Glossário** de termos e backup dos dados.

Tudo fica salvo no próprio celular (sem login, sem servidor).

## Como rodar no celular (modo de teste)

Precisa do [Node.js](https://nodejs.org) (versão 20 ou mais nova) no computador.

```bash
cd grimorio
npm install
npx expo start
```

Instale o app **Expo Go** no celular (Play Store / App Store), conecte no mesmo Wi-Fi do computador e leia o QR code
que aparece no terminal. O app abre na hora; ao salvar um arquivo no computador ele recarrega sozinho.

> Se o Expo Go da loja disser que a versão do SDK é diferente, rode `npx expo install --fix` e tente de novo.

## Gerar o APK para instalar de vez (Android)

```bash
npm install -g eas-cli
eas login            # conta gratuita em expo.dev
eas build -p android --profile preview
```

Para gerar um APK (em vez de AAB), crie um `eas.json` com:

```json
{ "build": { "preview": { "android": { "buildType": "apk" } } } }
```

No fim o EAS mostra um link para baixar o `.apk` e instalar no celular dela.

## Estrutura

```
App.tsx                       navegação (abas + telas)
src/api/scryfall.ts           cliente Scryfall (User-Agent, limite de ~10 req/s, cache)
src/api/translate.ts          texto oficial em PT ou tradução automática (MyMemory)
src/data/glossary.ts          glossário, tradução da linha de tipo, correções de termos
src/search/query.ts           filtros → consulta da Scryfall
src/search/decklist.ts        leitura de listas coladas
src/store/Store.tsx           decks, anotações, traduções e ajustes (AsyncStorage)
src/screens/…                 telas
```

## Observações

- **Tradução automática**: usa o MyMemory, gratuito. Sem e-mail a cota é de uns 5.000 caracteres por dia
  (umas 15–20 cartas); cadastrando um e-mail em *Mais › Tradução automática* sobe para ~50.000. Cada carta é traduzida
  uma vez só e fica guardada. Para trocar de serviço (DeepL, Google Cloud etc.) basta mudar `translateChunk`
  em `src/api/translate.ts`.
- **Texto oficial em PT** é o texto impresso na carta. Se a carta recebeu errata depois, a aba "Original" mostra a
  versão atual das regras (Oracle).
- Busca por nome em português funciona para cartas que já tiveram edição em PT.
- Dados das cartas © Scryfall / Wizards of the Coast. App não oficial.
