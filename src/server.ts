import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createClient } from 'redis';

// 1. Configurar Cliente Redis
const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const redisClient = createClient({
    url: REDIS_URL
});

redisClient.on('error', err => console.log('Redis Client Error', err));
await redisClient.connect();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

io.on("connection", (socket) => {

    socket.on("join_delivery", async (deliveryId: string) => {
        socket.join(deliveryId);

        // O Redis pode retornar null, string ou Buffer
        const lastPos = await redisClient.get(`delivery:${deliveryId}:pos`);

        if (lastPos) {
            // Forçamos a conversão para string para garantir que o JSON.parse não quebre
            const dataString = typeof lastPos === 'string' ? lastPos : lastPos.toString();

            try {
                const parsedData = JSON.parse(dataString);
                socket.emit("position_received", parsedData);
            } catch (e) {
                console.error("Erro ao parsear dados do Redis", e);
            }
        }
    });
});

httpServer.listen(PORT, () => console.log(`🚀 Server & Redis integrados na porta ${PORT}`));