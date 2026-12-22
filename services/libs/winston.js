const { createLogger, format, transports } = require('winston');

const logger = createLogger({
    level:      process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    format:     format.combine(
        format.timestamp(),
        format.printf(({ timestamp, level, message, ...meta }) => {
            const extra = Object.keys(meta).length
                          ? ` ${ JSON.stringify(meta) }`
                          : '';
            return `${ timestamp } ${ level }: ${ typeof message === 'string' ? message : JSON.stringify(message) }${ extra }`;
        }),
    ),
    transports: [
        new transports.Console(),
    ],
});

function infoLog(message, ...meta) {
    logger.info(message, ...meta);
}

function errorLog(message, ...meta) {
    logger.error(message, ...meta);
}

function debugLog(message, ...meta) {
    logger.debug(message, ...meta);
}

module.exports = {
    logger,
    infoLog,
    errorLog,
    debugLog,
};
