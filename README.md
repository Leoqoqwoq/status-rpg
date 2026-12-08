# Status RPG

Janela de status pessoal. Hábitos, o registro do dia e metas longas geram nível, rank e atributos.

Os dados ficam no Firebase: Authentication para a conta e Cloud Firestore para o personagem.

## Rodar

```bash
npm install
npm run dev
```

## Ligar o Firebase

O projeto `status-rpg` guarda um documento `users/{uid}` e as subcoleções `habits`, `habitLogs`, `dailyLogs` e `quests`. As regras estão em `firestore.rules`.

1. No console, ative Authentication com e-mail e senha.
2. Crie o Cloud Firestore e publique `firestore.rules`.
3. Registre um app Web e copie `.env.example` para `.env.local` com a configuração desse app.
4. Reinicie `npm run dev`.
