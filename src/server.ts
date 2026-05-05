import http from 'http';
import { Server } from 'socket.io';
import { createApp } from './app';
import { env } from './config/env';
import { registerSocketGateway } from './gateway/socket';

const app = createApp();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

registerSocketGateway(io);

server.listen(env.PORT, () => {
  console.log(`Soulmate Server listening on port ${env.PORT}`);
});