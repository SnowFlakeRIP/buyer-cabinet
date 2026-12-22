const Pool = require('pg-pool');
const winston = require('./winston');

const config = {
    user:                    process.env.DB_USER,
    password:                process.env.DB_PASSWORD,
    host:                    process.env.DB_HOST,
    port:                    process.env.DB_PORT,
    database:                process.env.DB_DATABASE,
    ssl:                     false,
    connectionTimeoutMillis: 10000,
    max:                     10,
};

const pool = new Pool(config);

pool.on('error', (error) => {
    winston.errorLog(error);
    process.exit(-1);
});

module.exports = {
    pool,
};
