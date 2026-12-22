/* eslint-disable camelcase */

exports.shorthands = undefined;

exports.up = pgm => {
    pgm.createTable('orders', {
        id:                 {
            type:       'bigserial',
            primaryKey: true,
        },
        number:             {
            type:    'varchar(32)',
            notNull: true,
            unique:  true,
            comment: 'Номер заявки',
        },
        scenarioKey:        {
            type:    'varchar(50)',
            notNull: true,
            comment: 'Ключ демо-сценария',
        },
        scenarioTitle:      {
            type:    'varchar(120)',
            notNull: true,
            comment: 'Название демо-сценария для переключателя',
        },
        processingStatus:   {
            type:    'varchar(32)',
            notNull: true,
            comment: 'Статус обработки заявки',
        },
        paymentStatus:      {
            type:    'varchar(32)',
            notNull: true,
            comment: 'Статус оплаты',
        },
        processedCount:     {
            type:    'integer',
            notNull: true,
            default: 0,
        },
        totalCount:         {
            type:    'integer',
            notNull: true,
            default: 0,
        },
        currency:           {
            type:    'varchar(8)',
            notNull: true,
            default: 'RUB',
        },
        totalKopecks:       {
            type:    'bigint',
            comment: 'Итог по оценённым позициям в копейках',
        },
        isTotalPreliminary: {
            type:    'boolean',
            notNull: true,
            default: true,
        },
        payer:              {
            type:    'jsonb',
            notNull: true,
            default: pgm.func(`'{}'::jsonb`),
        },
        invoiceNumber:      {
            type: 'varchar(50)',
        },
        invoiceFilename:    {
            type: 'varchar(255)',
        },
        invoiceAvailable:   {
            type:    'boolean',
            notNull: true,
            default: false,
        },
        invoiceIsTraining:  {
            type:    'boolean',
            notNull: true,
            default: true,
        },
        processingNote:     {
            type: 'text',
        },
        nextStep:           {
            type: 'text',
        },
        buyerActionText:    {
            type: 'text',
        },
        createdAt:          {
            type:    'timestamptz',
            notNull: true,
            default: pgm.func('now()'),
        },
        updatedAt:          {
            type:    'timestamptz',
            notNull: true,
            default: pgm.func('now()'),
        },
    }, {
        ifNotExists: true,
        comment:     'Заявки покупателей',
    });

    pgm.createTable('order_items', {
        id:               {
            type:       'bigserial',
            primaryKey: true,
        },
        orderId:          {
            type:    'bigint',
            notNull: true,
            references: 'orders',
            onDelete: 'cascade',
        },
        lineNo:           {
            type:    'integer',
            notNull: true,
        },
        clientName:       {
            type:    'text',
            notNull: true,
        },
        supplierName:     {
            type: 'text',
        },
        supplierSku:      {
            type: 'varchar(50)',
        },
        quantity:         {
            type:    'numeric(12,3)',
            notNull: true,
        },
        unit:             {
            type:    'varchar(20)',
            notNull: true,
        },
        unitPriceKopecks: {
            type: 'bigint',
        },
        lineTotalKopecks: {
            type: 'bigint',
        },
        shippingEta:      {
            type: 'varchar(120)',
        },
        status:           {
            type:    'varchar(20)',
            notNull: true,
        },
    }, {
        ifNotExists: true,
        comment:     'Позиции заявки: исходное наименование клиента и предложение поставщика',
    });

    pgm.createIndex('order_items', [ 'orderId', 'lineNo' ], {
        name:        'order_items_orderid_lineno_uidx',
        unique:      true,
        ifNotExists: true,
    });
};

exports.down = pgm => {
    pgm.dropTable('order_items', { ifExists: true });
    pgm.dropTable('orders', { ifExists: true });
};
