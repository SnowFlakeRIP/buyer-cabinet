const path = require('path');
const fs = require('fs');

require('dotenv').config();

const fastify = require('fastify')({
    logger: {
        useLevelLabels: true,
    },
});
const autoload = require('@fastify/autoload');
const fastifyStatic = require('@fastify/static');
const { winston } = require('./dependes');

fastify.register(autoload, {
    dir:     path.join(__dirname, './routes'),
    options: { prefix: '/api' },
});

const distPath = path.join(__dirname, 'dist');

if (fs.existsSync(distPath)) {
    fastify.register(fastifyStatic, {
        root:   distPath,
        prefix: '/',
    });

    fastify.setNotFoundHandler((request, reply) => {
        if (request.raw.url.startsWith('/api/')) {
            reply.code(404).send({
                message:    'Not found',
                statusCode: 404,
            });
            return;
        }

        reply.sendFile('index.html');
    });
}

const start = async () => {
    try {
        await fastify.listen({
            port: Number(process.env.H_PORT) || 3000,
            host: process.env.H_IP || '0.0.0.0',
        });
        winston.infoLog(`start server on ${ process.env.H_IP }:${ process.env.H_PORT } success`);
    }
    catch (err) {
        winston.errorLog(err);
        process.exit(1);
    }
};

start();
