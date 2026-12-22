require('dotenv').config();

const { pool } = require('../libs/pgpool');

const payer = {
    name:        'ООО Учебный покупатель',
    inn:         '0000000000',
    kpp:         '000000000',
    address:     'Учебный адрес, дом 0',
    email:       'buyer@example.com',
    isFictional: true,
    note:        'Вымышленные учебные реквизиты. Не для реальных платежей.',
};

const matchedItems = [
    {
        lineNo:           1,
        clientName:       'Труба НПВХ для наружной канализации SN4 Ду110, 3 м',
        supplierName:     'Труба ПВХ Sinikon DN110×3,2 SN4, 3000 мм',
        supplierSku:      'DEMO-001',
        quantity:         8,
        unit:             'шт.',
        unitPriceKopecks: 203800,
        lineTotalKopecks: 1630400,
        shippingEta:      '2-3 рабочих дня после оплаты',
        status:           'matched',
    },
    {
        lineNo:           2,
        clientName:       'Труба НПВХ SN4 Ду110, 2 м',
        supplierName:     'Труба ПВХ для наружной канализации DN110 SN4, 2000 мм',
        supplierSku:      'DEMO-002',
        quantity:         32,
        unit:             'шт.',
        unitPriceKopecks: 90500,
        lineTotalKopecks: 2896000,
        shippingEta:      '2-3 рабочих дня после оплаты',
        status:           'matched',
    },
    {
        lineNo:           3,
        clientName:       'Отвод DN110 45°',
        supplierName:     'Отвод ПВХ для наружной канализации DN110, 45°',
        supplierSku:      'DEMO-003',
        quantity:         12,
        unit:             'шт.',
        unitPriceKopecks: 41000,
        lineTotalKopecks: 492000,
        shippingEta:      '2-3 рабочих дня после оплаты',
        status:           'matched',
    },
    {
        lineNo:           4,
        clientName:       'Отвод DN110 87°',
        supplierName:     'Отвод ПВХ для наружной канализации DN110, 87°',
        supplierSku:      'DEMO-004',
        quantity:         10,
        unit:             'шт.',
        unitPriceKopecks: 45500,
        lineTotalKopecks: 455000,
        shippingEta:      '2-3 рабочих дня после оплаты',
        status:           'matched',
    },
    {
        lineNo:           5,
        clientName:       'Тройник DN110 45°',
        supplierName:     'Тройник ПВХ для наружной канализации DN110, 45°',
        supplierSku:      'DEMO-005',
        quantity:         6,
        unit:             'шт.',
        unitPriceKopecks: 98000,
        lineTotalKopecks: 588000,
        shippingEta:      '2-3 рабочих дня после оплаты',
        status:           'matched',
    },
    {
        lineNo:           6,
        clientName:       'Муфта DN110',
        supplierName:     'Муфта ПВХ соединительная для наружной канализации DN110',
        supplierSku:      'DEMO-006',
        quantity:         14,
        unit:             'шт.',
        unitPriceKopecks: 26500,
        lineTotalKopecks: 371000,
        shippingEta:      '2-3 рабочих дня после оплаты',
        status:           'matched',
    },
    {
        lineNo:           7,
        clientName:       'Заглушка DN110',
        supplierName:     'Заглушка ПВХ для наружной канализации DN110',
        supplierSku:      'DEMO-007',
        quantity:         8,
        unit:             'шт.',
        unitPriceKopecks: 19000,
        lineTotalKopecks: 152000,
        shippingEta:      '2-3 рабочих дня после оплаты',
        status:           'matched',
    },
    {
        lineNo:           8,
        clientName:       'Труба DN160, 3 м',
        supplierName:     'Труба ПВХ для наружной канализации DN160 SN4, 3000 мм',
        supplierSku:      'DEMO-008',
        quantity:         10,
        unit:             'шт.',
        unitPriceKopecks: 487000,
        lineTotalKopecks: 4870000,
        shippingEta:      '5-7 рабочих дней после оплаты',
        status:           'matched',
    },
    {
        lineNo:           9,
        clientName:       'Клапан обратный DN110',
        supplierName:     'Клапан обратный канализационный DN110',
        supplierSku:      'DEMO-009',
        quantity:         2,
        unit:             'шт.',
        unitPriceKopecks: 862100,
        lineTotalKopecks: 1724200,
        shippingEta:      '5-7 рабочих дней после оплаты',
        status:           'matched',
    },
];

const pendingItem = {
    lineNo:           10,
    clientName:       'Тройник DN160/110 45°',
    supplierName:     null,
    supplierSku:      null,
    quantity:         4,
    unit:             'шт.',
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta:      null,
    status:           'pending',
};

const matchedItem10 = {
    lineNo:           10,
    clientName:       'Тройник DN160/110 45°',
    supplierName:     'Тройник ПВХ переходной для наружной канализации DN160×110, 45°',
    supplierSku:      'DEMO-010',
    quantity:         4,
    unit:             'шт.',
    unitPriceKopecks: 124500,
    lineTotalKopecks: 498000,
    shippingEta:      '5-7 рабочих дней после оплаты',
    status:           'matched',
};

function pendingAllItems() {
    return matchedItems.map((item) => ({
        ...item,
        supplierName:     null,
        supplierSku:      null,
        unitPriceKopecks: null,
        lineTotalKopecks: null,
        shippingEta:      null,
        status:           'pending',
    })).concat([ pendingItem ]);
}

const scenarios = [
    {
        number:             '853901',
        scenarioKey:        'received',
        scenarioTitle:      'Заявка принята',
        processingStatus:   'received',
        paymentStatus:      'not_required',
        processedCount:     0,
        totalCount:         10,
        totalKopecks:       null,
        isTotalPreliminary: true,
        invoiceNumber:      null,
        invoiceFilename:    null,
        invoiceAvailable:   false,
        invoiceIsTraining:  true,
        processingNote:     'Заявка поступила в учётную систему. Подбор товаров ещё не начался.',
        nextStep:           'Менеджер проверит список и начнёт подбор аналогов у поставщиков.',
        buyerActionText:    'Сейчас от вас ничего не требуется. Мы сообщим, когда появится предложение.',
        items:              pendingAllItems(),
    },
    {
        number:             '853933',
        scenarioKey:        'matching',
        scenarioTitle:      'Подбираем товары',
        processingStatus:   'matching',
        paymentStatus:      'not_required',
        processedCount:     9,
        totalCount:         10,
        totalKopecks:       13178600,
        isTotalPreliminary: true,
        invoiceNumber:      'DEMO-853933',
        invoiceFilename:    'invoice-demo.pdf',
        invoiceAvailable:   true,
        invoiceIsTraining:  true,
        processingNote:     'Девять позиций подобраны, одна ожидает подбора.',
        nextStep:           'Подберём оставшийся тройник DN160/110 и подготовим итоговое предложение.',
        buyerActionText:    'Оплачивать пока не нужно. Можно заранее посмотреть предварительный счёт по уже оценённым позициям.',
        items:              matchedItems.concat([ pendingItem ]),
    },
    {
        number:             '853940',
        scenarioKey:        'offer_ready',
        scenarioTitle:      'Предложение готово',
        processingStatus:   'offer_ready',
        paymentStatus:      'unpaid',
        processedCount:     10,
        totalCount:         10,
        totalKopecks:       13676600,
        isTotalPreliminary: false,
        invoiceNumber:      'DEMO-853940',
        invoiceFilename:    'invoice-demo-853940.pdf',
        invoiceAvailable:   true,
        invoiceIsTraining:  false,
        processingNote:     'Все 10 позиций подобраны. Предложение и счёт готовы.',
        nextStep:           'После оплаты мы начнём комплектацию и сообщим срок отгрузки.',
        buyerActionText:    'Проверьте предложение, скачайте счёт и оплатите его. Это учебный документ, реальный платёж не требуется.',
        items:              matchedItems.concat([ matchedItem10 ]),
    },
    {
        number:             '853950',
        scenarioKey:        'assembling',
        scenarioTitle:      'Готовим отгрузку',
        processingStatus:   'assembling',
        paymentStatus:      'paid',
        processedCount:     10,
        totalCount:         10,
        totalKopecks:       13676600,
        isTotalPreliminary: false,
        invoiceNumber:      'DEMO-853950',
        invoiceFilename:    'invoice-demo-853950.pdf',
        invoiceAvailable:   true,
        invoiceIsTraining:  false,
        processingNote:     'Оплата получена. Склад комплектует заказ.',
        nextStep:           'После комплектации заказ будет передан в доставку.',
        buyerActionText:    'Оплата уже учтена. Дополнительных действий не требуется.',
        items:              matchedItems.concat([ matchedItem10 ]),
    },
    {
        number:             '853960',
        scenarioKey:        'shipped',
        scenarioTitle:      'Заказ отгружен',
        processingStatus:   'shipped',
        paymentStatus:      'paid',
        processedCount:     10,
        totalCount:         10,
        totalKopecks:       13676600,
        isTotalPreliminary: false,
        invoiceNumber:      'DEMO-853960',
        invoiceFilename:    'invoice-demo-853960.pdf',
        invoiceAvailable:   true,
        invoiceIsTraining:  false,
        processingNote:     'Заказ передан в доставку.',
        nextStep:           'Ожидайте получение товара.',
        buyerActionText:    'Проверьте комплектность при получении.',
        items:              matchedItems.concat([ matchedItem10 ]),
    },
    {
        number:             '853980',
        scenarioKey:        'completed',
        scenarioTitle:      'Заказ выполнен',
        processingStatus:   'completed',
        paymentStatus:      'paid',
        processedCount:     10,
        totalCount:         10,
        totalKopecks:       13676600,
        isTotalPreliminary: false,
        invoiceNumber:      'DEMO-853980',
        invoiceFilename:    'invoice-demo-853980.pdf',
        invoiceAvailable:   true,
        invoiceIsTraining:  false,
        processingNote:     'Поставка завершена. Документы по заявке остаются доступны.',
        nextStep:           'Новых действий по этой заявке нет.',
        buyerActionText:    'Заказ получен. Счёт можно скачать для архива.',
        items:              matchedItems.concat([ matchedItem10 ]),
    },
    {
        number:             '853970',
        scenarioKey:        'cancelled',
        scenarioTitle:      'Заявка отменена',
        processingStatus:   'cancelled',
        paymentStatus:      'not_required',
        processedCount:     9,
        totalCount:         10,
        totalKopecks:       13178600,
        isTotalPreliminary: true,
        invoiceNumber:      'DEMO-853970',
        invoiceFilename:    'invoice-demo.pdf',
        invoiceAvailable:   false,
        invoiceIsTraining:  true,
        processingNote:     'Обработка заявки остановлена. Ранее подобранные позиции больше не являются действующим предложением.',
        nextStep:           'Если заявка нужна снова, её потребуется создать заново.',
        buyerActionText:    'Оплачивать эту заявку не нужно.',
        items:              matchedItems.concat([ pendingItem ]),
    },
];

async function seed() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        await client.query('DELETE FROM order_items');
        await client.query('DELETE FROM orders');

        for (const scenario of scenarios) {
            const orderResult = await client.query(`INSERT INTO orders ("number",
                                                                      "scenarioKey",
                                                                      "scenarioTitle",
                                                                      "processingStatus",
                                                                      "paymentStatus",
                                                                      "processedCount",
                                                                      "totalCount",
                                                                      "currency",
                                                                      "totalKopecks",
                                                                      "isTotalPreliminary",
                                                                      "payer",
                                                                      "invoiceNumber",
                                                                      "invoiceFilename",
                                                                      "invoiceAvailable",
                                                                      "invoiceIsTraining",
                                                                      "processingNote",
                                                                      "nextStep",
                                                                      "buyerActionText")
                                                    VALUES ($1, $2, $3, $4, $5, $6, $7, 'RUB', $8, $9, $10::jsonb, $11, $12, $13, $14, $15, $16, $17)
                                                    RETURNING "id"`,
                [
                    scenario.number,
                    scenario.scenarioKey,
                    scenario.scenarioTitle,
                    scenario.processingStatus,
                    scenario.paymentStatus,
                    scenario.processedCount,
                    scenario.totalCount,
                    scenario.totalKopecks,
                    scenario.isTotalPreliminary,
                    JSON.stringify(payer),
                    scenario.invoiceNumber,
                    scenario.invoiceFilename,
                    scenario.invoiceAvailable,
                    scenario.invoiceIsTraining,
                    scenario.processingNote,
                    scenario.nextStep,
                    scenario.buyerActionText,
                ]);

            const orderId = orderResult.rows[0].id;

            for (const item of scenario.items) {
                await client.query(`INSERT INTO order_items ("orderId",
                                                            "lineNo",
                                                            "clientName",
                                                            "supplierName",
                                                            "supplierSku",
                                                            "quantity",
                                                            "unit",
                                                            "unitPriceKopecks",
                                                            "lineTotalKopecks",
                                                            "shippingEta",
                                                            "status")
                                    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
                    [
                        orderId,
                        item.lineNo,
                        item.clientName,
                        item.supplierName,
                        item.supplierSku,
                        item.quantity,
                        item.unit,
                        item.unitPriceKopecks,
                        item.lineTotalKopecks,
                        item.shippingEta,
                        item.status,
                    ]);
            }
        }

        await client.query('COMMIT');
        console.log(`Seeded ${ scenarios.length } demo orders`);
    }
    catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        process.exitCode = 1;
    }
    finally {
        client.release();
        await pool.end();
    }
}

seed();
