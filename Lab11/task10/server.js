
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';

const server = await createServer({
    configFile: false,
    plugins: [react()],
    root: process.cwd(),
    server: {
        port: 3000,
        host: '0.0.0.0'
    }
});

await server.listen();
server.printUrls();

console.log('ShopZone успешно запущен!');
