import Application from './app';

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

const app = new Application(PORT);
app.listen();
