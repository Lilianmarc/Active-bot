# Active Bot

Active Bot is a web-based workspace for handling customer conversations. It lets a business set up sales and support agents, chat with customers, and keep reusable message templates and frequently asked questions in one place. When a customer asks a question that matches a saved FAQ, the chat replies with the answer you wrote.

## Features

- Sign-in and log out
- Chat workspace with selectable agents, saved conversation history, file attachment, and voice typing
- Create, edit, and delete agents
- Message templates with categories, which can be placed directly into the chat
- Chatbot management: activate, deactivate, and delete
- FAQ management that powers the chat replies
- Statistics page showing workspace activity
- Plans page with weekly, monthly, and yearly billing views
- Responsive layout for desktop and mobile

## Built with

React, Vite, and a lightweight Node.js server.

## Quick start

Download the project, then double-click `ActiveBot.html`. It works offline and needs nothing to install.

## Run with the backend (optional)

Requires Node.js. In the project folder:

```
node server.js
```

Then open `http://localhost:5000`.

## Edit the code

Requires Node.js 20.19 or newer.

```
cd source
npm install
npm run dev
```

Open the address shown in the terminal, usually `http://localhost:5173`. To use the Node server with it, run `node server.js` in a second terminal from the main project folder.

`ActiveBot.html` is a ready-built copy and does not change when you edit the source.

## Notes

- Sign-in is a demonstration only. There is no password and nothing is verified.
- Data is saved in the browser on the device being used. Logging out keeps it. Opening the HTML file and opening `localhost:5000` each keep their own separate data.
- Replies are keyword rules plus your FAQs, not a real AI model.
- Attach records the file name only. The file is not uploaded.
- Voice typing depends on the browser (Chrome or Edge) and may need an internet connection.
- Plans are for display. Payments are not connected.
