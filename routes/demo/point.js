const job = require('../../handlers/orders/handler');
const { winston } = require('../../dependes');

module.exports = function (fastify, opts, next) {
    fastify.route({
        method: 'GET',
        url:    '/orders',
        async handler(request, reply) {
            let data = null;

            try {
                data = await job.listDemoOrders();

                if (data.statusCode !== 200) {
                    reply.status(400);
                }
            }
            catch (error) {
                winston.errorLog(error);
                reply.status(400);
                data = {
                    message:    'Error list demo orders',
                    statusCode: 400,
                };
            }

            reply.send(data);
        },
    });

    next();
};
