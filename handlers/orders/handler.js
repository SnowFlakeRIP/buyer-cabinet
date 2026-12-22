const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');
const { pool, winston, constants } = require('../../dependes');

const TRAINING_INVOICE_PATH = path.join(__dirname, '../../files/invoice-demo.pdf');
const FONT_CANDIDATES = [
    path.join(__dirname, '../../files/fonts/NotoSans-Regular.ttf'),
    'C:/Windows/Fonts/arial.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
];

function resolveFontPath() {
    return FONT_CANDIDATES.find((fontPath) => fs.existsSync(fontPath)) || null;
}

function mapItem(row) {
    return {
        id:               Number(row.lineNo),
        clientName:       row.clientName,
        supplierName:     row.supplierName,
        supplierSku:      row.supplierSku,
        quantity:         Number(row.quantity),
        unit:             row.unit,
        unitPriceKopecks: row.unitPriceKopecks === null ? null : Number(row.unitPriceKopecks),
        lineTotalKopecks: row.lineTotalKopecks === null ? null : Number(row.lineTotalKopecks),
        shippingEta:      row.shippingEta,
        status:           row.status,
    };
}

function buildTimeline(processingStatus) {
    if (processingStatus === 'cancelled') {
        return constants.processingFlow.map((code, index) => ({
            code,
            title: constants.processingStatuses[code].title,
            state: index === 0 ? 'done' : 'cancelled',
        })).concat([
            {
                code:  'cancelled',
                title: constants.processingStatuses.cancelled.title,
                state: 'current',
            },
        ]);
    }

    const currentIndex = constants.processingFlow.indexOf(processingStatus);

    return constants.processingFlow.map((code, index) => {
        let state = 'upcoming';

        if (index < currentIndex) {
            state = 'done';
        }
        else if (index === currentIndex) {
            state = 'current';
        }

        return {
            code,
            title: constants.processingStatuses[code].title,
            state,
        };
    });
}

function buildOrderPayload(order, items) {
    const processing = constants.processingStatuses[order.processingStatus];
    const payment = constants.paymentStatuses[order.paymentStatus];
    const pendingCount = items.filter((item) => item.status === 'pending').length;

    return {
        number:              order.number,
        scenarioKey:         order.scenarioKey,
        scenarioTitle:       order.scenarioTitle,
        processingStatus:    order.processingStatus,
        paymentStatus:       order.paymentStatus,
        processedCount:      Number(order.processedCount),
        totalCount:          Number(order.totalCount),
        pendingCount,
        currency:            order.currency,
        totalKopecks:        order.totalKopecks === null ? null : Number(order.totalKopecks),
        isTotalPreliminary:  order.isTotalPreliminary,
        payer:               order.payer,
        invoice:             {
            number:     order.invoiceNumber,
            filename:   order.invoiceFilename,
            available:  order.invoiceAvailable,
            isTraining: order.invoiceIsTraining,
            note:       order.invoiceAvailable
                        ? 'Учебный счёт. Не для реальных платежей.'
                        : 'Счёт появится после подготовки предложения.',
        },
        processingNote:      order.processingNote,
        nextStep:            order.nextStep,
        buyerActionText:     order.buyerActionText,
        processing:          processing,
        payment:             payment,
        timeline:            buildTimeline(order.processingStatus),
        items,
        updatedAt:           order.updatedAt,
    };
}

async function getOrderByNumber(number) {
    const client = await pool.connect();

    try {
        const orderResult = await client.query(`SELECT "id"
                                                     , "number"
                                                     , "scenarioKey"
                                                     , "scenarioTitle"
                                                     , "processingStatus"
                                                     , "paymentStatus"
                                                     , "processedCount"
                                                     , "totalCount"
                                                     , "currency"
                                                     , "totalKopecks"
                                                     , "isTotalPreliminary"
                                                     , "payer"
                                                     , "invoiceNumber"
                                                     , "invoiceFilename"
                                                     , "invoiceAvailable"
                                                     , "invoiceIsTraining"
                                                     , "processingNote"
                                                     , "nextStep"
                                                     , "buyerActionText"
                                                     , "updatedAt"
                                                FROM orders
                                                WHERE "number" = $1`,
            [
                number,
            ]);

        if (orderResult.rows.length === 0) {
            return {
                message:    'Заявка не найдена',
                statusCode: 404,
            };
        }

        const order = orderResult.rows[0];
        const itemsResult = await client.query(`SELECT "lineNo"
                                                     , "clientName"
                                                     , "supplierName"
                                                     , "supplierSku"
                                                     , "quantity"
                                                     , "unit"
                                                     , "unitPriceKopecks"
                                                     , "lineTotalKopecks"
                                                     , "shippingEta"
                                                     , "status"
                                                FROM order_items
                                                WHERE "orderId" = $1
                                                ORDER BY "lineNo"`,
            [
                order.id,
            ]);

        return {
            message:    buildOrderPayload(order, itemsResult.rows.map(mapItem)),
            statusCode: 200,
        };
    }
    catch (err) {
        winston.errorLog('getOrderByNumber error', err.message, err.stack);

        return {
            message:    'Не удалось получить заявку',
            statusCode: 400,
        };
    }
    finally {
        client.release();
    }
}

async function listDemoOrders() {
    const client = await pool.connect();

    try {
        const result = await client.query(`SELECT "number"
                                                , "scenarioKey"
                                                , "scenarioTitle"
                                                , "processingStatus"
                                                , "paymentStatus"
                                           FROM orders
                                           ORDER BY "id"`);

        return {
            message:    result.rows,
            statusCode: 200,
        };
    }
    catch (err) {
        winston.errorLog('listDemoOrders error', err.message, err.stack);

        return {
            message:    'Не удалось получить список демо-заявок',
            statusCode: 400,
        };
    }
    finally {
        client.release();
    }
}

function writeInvoicePdf(order, items, reply) {
    return new Promise((resolve, reject) => {
        const fontPath = resolveFontPath();
        const doc = new PDFDocument({
            size:   'A4',
            margin: 40,
        });

        reply.hijack();
        reply.raw.writeHead(200, {
            'Content-Type':        'application/pdf',
            'Content-Disposition': `attachment; filename="${ order.invoiceFilename || 'invoice.pdf' }"`,
        });
        doc.on('error', reject);
        reply.raw.on('error', reject);
        reply.raw.on('finish', resolve);
        doc.pipe(reply.raw);

        if (fontPath) {
            doc.font(fontPath);
        }

        doc.fontSize(10).fillColor('#666666').text('Учебный документ / Вымышленные реквизиты / Не для реальных платежей');
        doc.moveDown();
        doc.fontSize(18).fillColor('#111111').text('УЧЕБНЫЙ СЧЁТ');
        doc.fontSize(12).text(`${ order.invoiceNumber } / Заявка №${ order.number }`);
        doc.moveDown();
        doc.fontSize(10).fillColor('#a33b20').text('ВЫМЫШЛЕННЫЕ ДАННЫЕ. НЕ ДЛЯ РЕАЛЬНЫХ ПЛАТЕЖЕЙ.');
        doc.moveDown();
        doc.fillColor('#111111').text('Поставщик: ООО Учебный поставщик (вымышленная организация).');
        doc.text(`Плательщик: ${ order.payer.name }`);
        doc.text(`Тестовые ИНН ${ order.payer.inn } / КПП ${ order.payer.kpp }`);
        doc.text(`${ order.payer.address } / ${ order.payer.email }`);
        doc.text('Банковские реквизиты не указаны: документ учебный.');
        doc.moveDown();

        items.filter((item) => item.status === 'matched').forEach((item) => {
            const price = (item.unitPriceKopecks / 100).toFixed(2);
            const sum = (item.lineTotalKopecks / 100).toFixed(2);
            doc.fontSize(10).text(`${ item.id }. ${ item.supplierName }`);
            doc.text(`    ${ item.quantity } ${ item.unit } × ${ price } = ${ sum } руб.`);
        });

        const pending = items.filter((item) => item.status === 'pending');
        doc.moveDown();
        doc.fontSize(12).text(`Итого к оплате: ${ (Number(order.totalKopecks || 0) / 100).toFixed(2) } руб.`);
        doc.fontSize(10).text('Учебная сумма; отдельное начисление НДС не предусмотрено.');

        if (pending.length > 0) {
            pending.forEach((item) => {
                doc.text(`Позиция ${ item.id }: ${ item.clientName }, ${ item.quantity } ${ item.unit } — ожидает подбора, в счёт и итог не включена.`);
            });
        }

        doc.end();
    });
}

async function downloadInvoice(number, reply) {
    const data = await getOrderByNumber(number);

    if (data.statusCode !== 200) {
        return data;
    }

    const order = data.message;

    if (!order.invoice.available) {
        return {
            message:    'Счёт по этой заявке ещё не сформирован',
            statusCode: 400,
        };
    }

    if (order.invoice.isTraining && fs.existsSync(TRAINING_INVOICE_PATH) && order.number === '853933') {
        const stream = fs.createReadStream(TRAINING_INVOICE_PATH);
        reply.header('Content-Type', 'application/pdf');
        reply.header('Content-Disposition', `attachment; filename="${ order.invoice.filename }"`);
        return reply.send(stream);
    }

    await writeInvoicePdf({
        number:         order.number,
        invoiceNumber:  order.invoice.number,
        invoiceFilename: order.invoice.filename,
        payer:          order.payer,
        totalKopecks:   order.totalKopecks,
    }, order.items, reply);

    return null;
}

async function saveFeedback(number, payload) {
    const client = await pool.connect();

    try {
        const orderResult = await client.query(`SELECT "number"
                                                     , "processingStatus"
                                                FROM orders
                                                WHERE "number" = $1`,
            [
                number,
            ]);

        if (orderResult.rows.length === 0) {
            return {
                message:    'Заявка не найдена',
                statusCode: 404,
            };
        }

        const processingStatus = orderResult.rows[0].processingStatus;

        if (processingStatus !== 'completed' && processingStatus !== 'cancelled') {
            return {
                message:    'Отзыв можно оставить после выполнения или отмены заявки',
                statusCode: 400,
            };
        }

        const rating = Number(payload.rating);
        const pros = typeof payload.pros === 'string' ? payload.pros.trim() : '';
        const cons = typeof payload.cons === 'string' ? payload.cons.trim() : '';

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return {
                message:    'Поставьте оценку от 1 до 5',
                statusCode: 400,
            };
        }

        if (pros.length > 2000 || cons.length > 2000) {
            return {
                message:    'Текст отзыва слишком длинный',
                statusCode: 400,
            };
        }

        const insertResult = await client.query(`INSERT INTO order_feedback ("orderNumber", "rating", "pros", "cons")
                                                 VALUES ($1, $2, $3, $4)
                                                 RETURNING "id", "rating", "pros", "cons", "createdAt"`,
            [
                number,
                rating,
                pros,
                cons,
            ]);

        return {
            message:    {
                success: true,
                feedback: insertResult.rows[0],
            },
            statusCode: 200,
        };
    }
    catch (err) {
        winston.errorLog('saveFeedback error', err.message, err.stack);

        return {
            message:    'Не удалось сохранить отзыв',
            statusCode: 400,
        };
    }
    finally {
        client.release();
    }
}

module.exports = {
    getOrderByNumber,
    listDemoOrders,
    downloadInvoice,
    saveFeedback,
};
