# Support Agent UI

This is the frontend for a support agent I'm building for an imaginary Indian electronics store. Customers chat with an AI assistant, and when the bot can't help (or the customer just wants a person), a human agent takes over the same conversation.

The backend (FastAPI + LangGraph) is in a separate repo: [support_agent_ai](https://github.com/cb-here/support_agent_ai).

![Agent dashboard](src/features/auth/assets/dashboard-light.png)

## What's in here

There are really two apps sharing one codebase.

**The agent dashboard** is what the support team uses. You get a list of every conversation, and you can search it or filter it by status. Open one and you see the whole chat: the customer, the bot, and any agent replies. If a thread is waiting for a human, you can claim it, talk to the customer, and hand it back to the bot when you're done (with a closing message if you want). There's also a refunds page where an agent approves or rejects refund requests, optionally with a note, and the app records who made the call.

I only show the buttons that make sense for the thread you're looking at. For example, you won't see a reply box on a thread someone else has claimed. The backend checks all of this too, so the UI isn't the only thing standing in the way.

**The customer chat** lives at `/chat`. It has its own sign-in page and just one conversation, no list of old threads. If you refresh, your chat comes back. If you want a fresh start, hit "New chat". When a human gets involved, a small note tells you so and their replies show up on their own.

## Running it

You'll need Node 20+, pnpm, and the backend running on `localhost:8000`.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:5173 for the dashboard or http://localhost:5173/chat for the customer side.

Vite proxies `/api` to `localhost:8000` in dev, so there's nothing to configure. If your API lives somewhere else, set `VITE_API_URL`.

Other scripts: `pnpm build`, `pnpm lint` and `pnpm preview`.

## A few notes on how it works

**Login.** Agents and customers sign in through different endpoints and each get a JWT. I keep them in separate cookies (`agent_token` and `customer_token`), so you can be logged in as an agent in one tab and as a customer in another, which makes testing the handoff a lot easier. When the app reads a token, it checks the token type and expiry and throws it away if anything looks off. A 401 from the API logs you out of that side only.

**Live updates.** Right now the customer chat polls every 5 seconds while a human is involved. It's simple and it works, but it's not what I want long term. WebSockets and streamed bot replies are next.

**Stack.** React 19, TypeScript, Vite, Tailwind 4, shadcn/ui, React Router, React Hook Form + Zod, Axios and Sonner.

## Where things are

```
src/
├── features/
│   ├── threads/    threads list + thread detail (claim, reply, hand back)
│   ├── refunds/    refunds list + approve/reject dialog
│   ├── chat/       everything on the customer side
│   ├── auth/       agent sign-in
│   └── errors/
├── components/     shared UI and layout
├── context/        auth and theme providers
├── lib/            axios instances, session and cookie helpers
└── router.tsx      routes and route guards
```

## What's next

- WebSockets instead of polling
- Streaming bot replies
- Markdown in bot messages
- Moving tokens to httpOnly cookies

## Credits

The layout started from [shadcn-admin](https://github.com/satnaing/shadcn-admin) by Sat Naing. MIT licensed, see [LICENSE](LICENSE).
