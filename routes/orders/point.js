const job = require('../../handlers/orders/handler');
const { winston } = require('../../dependes');

module.exports = function (fastify, opts, next) {
    fastify.route({
        method: 'GET',
        url:    '/:number',
        schema: {
            params: {
                type:       'object',
                properties: {
                    number: { type: 'string' },
                },
                required:   [ 'number' ],
            },
        },
        async handler(request, reply) {
            let data = null;

            try {
                data = await job.getOrderByNumber(request.params.number);

                if (data.statusCode !== 200) {
                    reply.status(data.statusCode);
                }
            }
            catch (error) {
                winston.errorLog(error);
                reply.status(400);
                data = {
                    message:    'Error get order',
                    statusCode: 400,
                };
            }

            reply.send(data);
        },
    });

    fastify.route({
        method: 'GET',
        url:    '/:number/invoice',
        schema: {
            params: {
                type:       'object',
                properties: {
                    number: { type: 'string' },
                },
                required:   [ 'number' ],
            },
        },
        async handler(request, reply) {
            try {
                const data = await job.downloadInvoice(request.params.number, reply);

                if (data && data.statusCode !== 200) {
                    reply.status(data.statusCode);
                    reply.send(data);
                }
            }
            catch (error) {
                winston.errorLog(error);
                reply.status(400);
                reply.send({
                    message:    'Error download invoice',
                    statusCode: 400,
                });
            }
        },
    });

    fastify.route({
        method: 'POST',
        url:    '/:number/feedback',
        schema: {
            params: {
                type:       'object',
                properties: {
                    number: { type: 'string' },
                },
                required:   [ 'number' ],
            },
            body:   {
                type:       'object',
                properties: {
                    rating: { type: 'integer' },
                    pros:   { type: 'string' },
                    cons:   { type: 'string' },
                },
                required:   [ 'rating' ],
            },
        },
        async handler(request, reply) {
            let data = null;

            try {
                data = await job.saveFeedback(request.params.number, request.body || {});

                if (data.statusCode !== 200) {
                    reply.status(data.statusCode);
                }
            }
            catch (error) {
                winston.errorLog(error);
                reply.status(400);
                data = {
                    message:    'Error save feedback',
                    statusCode: 400,
                };
            }

            reply.send(data);
        },
    });

    next();
};
