
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';

const PORT = process.env.PORT || 3000;

async function startServer() {
    const server = await createServer({
        configFile: false,
        plugins: [react()],
        server: {
            port: PORT,
            host: '0.0.0.0'
        }
    });

    await server.listen();

    server.printUrls();

    console.log('LikeApp успешно запущен!');
}

startServer().catch(error => {
    console.error('Ошибка запуска сервера:', error);
    process.exit(1);
});
