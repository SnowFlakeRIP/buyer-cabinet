/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = pgm => {
    pgm.createTable('order_feedback', {
        id:          {
            type:       'bigserial',
            primaryKey: true,
        },
        orderNumber: {
            type:    'varchar(32)',
            notNull: true,
            comment: 'Номер заявки, к которой относится отзыв',
        },
        rating:      {
            type:    'smallint',
            notNull: true,
            comment: 'Оценка от 1 до 5',
        },
        pros:        {
            type:    'text',
            notNull: true,
            default: '',
            comment: 'Что понравилось',
        },
        cons:        {
            type:    'text',
            notNull: true,
            default: '',
            comment: 'Недостатки',
        },
        createdAt:   {
            type:    'timestamptz',
            notNull: true,
            default: pgm.func('now()'),
        },
    }, {
        ifNotExists: true,
        comment:     'Обратная связь покупателя по заявке',
    });

    pgm.createIndex('order_feedback', [ 'orderNumber' ], {
        name:        'order_feedback_ordernumber_idx',
        ifNotExists: true,
    });

    pgm.addConstraint('order_feedback', 'order_feedback_rating_check', {
        check: '"rating" >= 1 AND "rating" <= 5',
    });
};

exports.down = pgm => {
    pgm.dropTable('order_feedback', { ifExists: true });
};
