const processingStatuses = {
    received:    {
        code:        'received',
        title:       'Заявка принята',
        description: 'Мы получили список товаров и проверяем заявку.',
        buyerAction: false,
    },
    matching:    {
        code:        'matching',
        title:       'Подбираем товары',
        description: 'Менеджеры подбирают аналоги у поставщиков и считают стоимость.',
        buyerAction: false,
    },
    offer_ready: {
        code:        'offer_ready',
        title:       'Предложение готово',
        description: 'Все позиции подобраны, счёт сформирован. Можно проверять предложение и оплачивать.',
        buyerAction: true,
    },
    assembling:  {
        code:        'assembling',
        title:       'Готовим отгрузку',
        description: 'Оплата получена, комплектуем заказ к отгрузке.',
        buyerAction: false,
    },
    shipped:     {
        code:        'shipped',
        title:       'Заказ отгружен',
        description: 'Товары переданы в доставку.',
        buyerAction: false,
    },
    completed:   {
        code:        'completed',
        title:       'Заказ выполнен',
        description: 'Поставка завершена.',
        buyerAction: false,
    },
    cancelled:   {
        code:        'cancelled',
        title:       'Заявка отменена',
        description: 'Обработка заявки остановлена.',
        buyerAction: false,
    },
};

const paymentStatuses = {
    not_required: {
        code:        'not_required',
        title:       'Оплата пока не нужна',
        description: 'Счёт появится, когда предложение будет готово.',
    },
    unpaid:       {
        code:        'unpaid',
        title:       'Не оплачено',
        description: 'Счёт выставлен, оплата ещё не поступила.',
    },
    paid:         {
        code:        'paid',
        title:       'Оплачено',
        description: 'Оплата по заявке получена.',
    },
};

const processingFlow = [
    'received',
    'matching',
    'offer_ready',
    'assembling',
    'shipped',
    'completed',
];

module.exports = {
    processingStatuses,
    paymentStatuses,
    processingFlow,
};
