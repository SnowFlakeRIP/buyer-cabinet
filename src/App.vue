<template>
    <div class="page">
        <header class="topbar">
            <div class="brand">
                <span class="brand-mark">КП</span>
                <div>
                    <div class="brand-name">Кабинет покупателя</div>
                    <div class="brand-sub">Учебный прототип торговой компании</div>
                </div>
            </div>
            <div class="topbar-note">Все реквизиты вымышленные</div>
        </header>

        <section class="demo-bar" v-if="demoOrders.length">
            <div class="demo-label">Демо состояний заявки</div>
            <div class="demo-switch">
                <button
                    v-for="item in demoOrders"
                    :key="item.number"
                    class="demo-chip"
                    :class="{ active: item.number === currentNumber }"
                    type="button"
                    @click="openOrder(item.number)"
                >
                    {{ item.scenarioTitle }}
                </button>
            </div>
        </section>

        <main v-if="loading" class="state-box">Загружаем заявку…</main>
        <main v-else-if="error" class="state-box error">{{ error }}</main>

        <main v-else-if="order" class="layout">
            <section class="hero card">
                <div class="hero-kicker">Заявка №{{ order.number }}</div>
                <h1>{{ order.processing.title }}</h1>
                <p class="hero-text">{{ order.processing.description }}</p>

                <div class="status-row">
                    <div class="status-pill processing">
                        <span>Обработка</span>
                        <strong>{{ order.processing.title }}</strong>
                    </div>
                    <div class="status-pill payment" :class="order.paymentStatus">
                        <span>Оплата</span>
                        <strong>{{ order.payment.title }}</strong>
                    </div>
                </div>

                <ol class="timeline">
                    <li
                        v-for="step in order.timeline"
                        :key="step.code"
                        :class="step.state"
                    >
                        <span class="dot"></span>
                        <span>{{ step.title }}</span>
                    </li>
                </ol>

                <section v-if="canLeaveFeedback" class="feedback-block">
                    <div class="card-label">Обратная связь</div>
                    <h2>Оцените работу по заявке</h2>
                    <p class="muted">Поставьте оценку до 5 и напишите, что понравилось и что стоит улучшить.</p>

                    <form class="feedback-form" @submit.prevent="submitFeedback">
                        <div class="rating-row" role="radiogroup" aria-label="Оценка до 5">
                            <button
                                v-for="score in 5"
                                :key="score"
                                class="rating-star"
                                :class="{ active: feedback.rating >= score }"
                                type="button"
                                :aria-checked="feedback.rating === score"
                                role="radio"
                                @click="feedback.rating = score"
                            >
                                {{ score }}
                            </button>
                        </div>
                        <p class="rating-caption" v-if="feedback.rating">Оценка: {{ feedback.rating }} из 5</p>
                        <p class="rating-caption" v-else>Оценка пока не выбрана</p>

                        <label class="field">
                            <span>Плюсы</span>
                            <textarea
                                v-model="feedback.pros"
                                rows="3"
                                maxlength="2000"
                                placeholder="Что было удобно и понятно"
                            ></textarea>
                        </label>

                        <label class="field">
                            <span>Недостатки</span>
                            <textarea
                                v-model="feedback.cons"
                                rows="3"
                                maxlength="2000"
                                placeholder="Что помешало или чего не хватило"
                            ></textarea>
                        </label>

                        <button class="btn primary feedback-submit" type="submit" :disabled="feedbackSending">
                            {{ feedbackSending ? 'Отправляем…' : 'Отправить отзыв' }}
                        </button>
                        <p v-if="feedbackError" class="feedback-error">{{ feedbackError }}</p>
                        <p v-if="feedbackSuccess" class="feedback-success">{{ feedbackSuccess }}</p>
                    </form>
                </section>
            </section>

            <aside class="side">
                <section class="card action-card" :class="{ needed: order.processing.buyerAction }">
                    <div class="card-label">Что делать дальше</div>
                    <p class="action-text">{{ order.buyerActionText }}</p>
                    <p class="muted">{{ order.nextStep }}</p>

                    <a
                        v-if="order.invoice.available"
                        class="btn primary"
                        :href="invoiceHref"
                    >
                        Скачать счёт PDF
                    </a>
                    <button
                        v-else
                        class="btn"
                        type="button"
                        disabled
                    >
                        Счёт ещё не готов
                    </button>
                    <p class="invoice-note">{{ order.invoice.note }}</p>
                </section>

                <section class="card total-card">
                    <div class="card-label">{{ order.isTotalPreliminary ? 'Предварительный итог' : 'Итог предложения' }}</div>
                    <div class="total-value">{{ formatMoney(order.totalKopecks) }}</div>
                    <p class="muted" v-if="order.processedCount">
                        Оценено {{ order.processedCount }} из {{ order.totalCount }} позиций
                    </p>
                    <p class="muted" v-else>
                        Позиции ещё не оценены
                    </p>
                    <p class="warn" v-if="order.isTotalPreliminary && order.pendingCount">
                        {{ order.pendingCount === 1 ? 'Одна позиция ещё не подобрана' : `${ order.pendingCount } позиции ещё не подобраны` }}.
                        Итог может измениться после завершения подбора.
                    </p>
                    <p class="warn" v-else-if="order.isTotalPreliminary">
                        Сумма появится после подбора товаров и пока не является окончательной.
                    </p>
                </section>

                <section class="card">
                    <div class="card-label">Плательщик</div>
                    <dl class="payer">
                        <div>
                            <dt>Организация</dt>
                            <dd>{{ order.payer.name }}</dd>
                        </div>
                        <div>
                            <dt>ИНН / КПП</dt>
                            <dd>{{ order.payer.inn }} / {{ order.payer.kpp }}</dd>
                        </div>
                        <div>
                            <dt>Адрес</dt>
                            <dd>{{ order.payer.address }}</dd>
                        </div>
                        <div>
                            <dt>Эл. почта</dt>
                            <dd>{{ order.payer.email }}</dd>
                        </div>
                    </dl>
                    <p class="invoice-note">{{ order.payer.note }}</p>
                </section>
            </aside>

            <section class="card items-card">
                <div class="items-head">
                    <div>
                        <div class="card-label">Состав заявки</div>
                        <h2>Что запросили и что предложили</h2>
                    </div>
                    <div class="progress">
                        Подобрано {{ order.processedCount }} из {{ order.totalCount }}
                    </div>
                </div>
                <p class="muted items-lead">
                    Слева — формулировка из вашей заявки, справа — товар поставщика. Названия могут отличаться, это одна и та же позиция.
                </p>

                <article
                    v-for="item in order.items"
                    :key="item.id"
                    class="item"
                    :class="item.status"
                >
                    <div class="item-index">{{ item.id }}</div>
                    <div class="item-body">
                        <div class="item-pair">
                            <div>
                                <div class="mini-label">В заявке покупателя</div>
                                <div class="item-name">{{ item.clientName }}</div>
                            </div>
                            <div class="arrow" aria-hidden="true">→</div>
                            <div>
                                <div class="mini-label">Предложение поставщика</div>
                                <div v-if="item.status === 'matched'" class="item-name">{{ item.supplierName }}</div>
                                <div v-else class="pending-name">Аналог ещё подбирается</div>
                                <div v-if="item.supplierSku" class="sku">Артикул {{ item.supplierSku }}</div>
                            </div>
                        </div>

                        <div class="item-meta">
                            <div>
                                <span>Количество</span>
                                <strong>{{ formatQty(item.quantity, item.unit) }}</strong>
                            </div>
                            <div>
                                <span>Цена</span>
                                <strong v-if="item.status === 'matched'">{{ formatMoney(item.unitPriceKopecks) }}</strong>
                                <strong v-else class="pending-price">Пока нет цены</strong>
                            </div>
                            <div>
                                <span>Сумма</span>
                                <strong v-if="item.status === 'matched'">{{ formatMoney(item.lineTotalKopecks) }}</strong>
                                <strong v-else class="pending-price">Не входит в итог</strong>
                            </div>
                            <div>
                                <span>Срок отгрузки</span>
                                <strong v-if="item.shippingEta">{{ item.shippingEta }}</strong>
                                <strong v-else class="pending-price">Станет известен после подбора</strong>
                            </div>
                        </div>

                        <div v-if="item.status === 'pending'" class="pending-banner">
                            Позиция ожидает подбора. Это не бесплатный товар и не ошибка расчёта: стоимость появится, когда менеджер найдёт подходящий аналог.
                        </div>
                    </div>
                </article>
            </section>
        </main>
    </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { fetchDemoOrders, fetchOrder, invoiceUrl, sendFeedback } from './api/orders';
import { formatMoney, formatQty } from './utils/money';

const demoOrders = ref([]);
const order = ref(null);
const loading = ref(true);
const error = ref('');
const currentNumber = ref('853933');
const feedback = ref({
    rating: 0,
    pros:   '',
    cons:   '',
});
const feedbackSending = ref(false);
const feedbackError = ref('');
const feedbackSuccess = ref('');

const invoiceHref = computed(() => invoiceUrl(currentNumber.value));
const canLeaveFeedback = computed(() => {
    return order.value
           && (order.value.processingStatus === 'completed' || order.value.processingStatus === 'cancelled');
});
const appBase = import.meta.env.BASE_URL.replace(/\/$/, '');

function appPath(path) {
    return `${ appBase }${ path }`;
}

function readNumberFromUrl() {
    let pathname = window.location.pathname;
    if (appBase && pathname.startsWith(appBase)) {
        pathname = pathname.slice(appBase.length) || '/';
    }
    const parts = pathname.split('/').filter(Boolean);
    if (parts[0] === 'orders' && parts[1]) {
        return parts[1];
    }
    return '853933';
}

function resetFeedback() {
    feedback.value = {
        rating: 0,
        pros:   '',
        cons:   '',
    };
    feedbackError.value = '';
    feedbackSuccess.value = '';
}

async function submitFeedback() {
    feedbackError.value = '';
    feedbackSuccess.value = '';

    if (!feedback.value.rating) {
        feedbackError.value = 'Поставьте оценку от 1 до 5';
        return;
    }

    feedbackSending.value = true;

    try {
        await sendFeedback(currentNumber.value, {
            rating: feedback.value.rating,
            pros:   feedback.value.pros,
            cons:   feedback.value.cons,
        });
        feedbackSuccess.value = 'Спасибо, отзыв сохранён.';
    }
    catch (err) {
        feedbackError.value = err.message;
    }
    finally {
        feedbackSending.value = false;
    }
}

async function loadOrder(number) {
    loading.value = true;
    error.value = '';
    currentNumber.value = number;
    resetFeedback();

    try {
        order.value = await fetchOrder(number);
        document.title = `Заявка №${ number } — кабинет покупателя`;
    }
    catch (err) {
        order.value = null;
        error.value = err.message;
    }
    finally {
        loading.value = false;
    }
}

function openOrder(number) {
    window.history.pushState({}, '', appPath(`/orders/${ number }`));
    loadOrder(number);
}

onMounted(async () => {
    try {
        demoOrders.value = await fetchDemoOrders();
    }
    catch (err) {
        demoOrders.value = [];
    }

    const number = readNumberFromUrl();
    let pathname = window.location.pathname;
    if (appBase && pathname.startsWith(appBase)) {
        pathname = pathname.slice(appBase.length) || '/';
    }
    if (pathname === '/' || pathname === '') {
        window.history.replaceState({}, '', appPath(`/orders/${ number }`));
    }
    await loadOrder(number);

    window.addEventListener('popstate', () => {
        loadOrder(readNumberFromUrl());
    });
});
</script>
