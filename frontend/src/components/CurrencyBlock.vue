<template>
  <div class="currency-block">
    <h2>Курсы валют к RUB</h2>
    
    <div v-if="loading" class="loading">
      Загрузка...
    </div>
    
    <div v-else-if="error" class="error">
      {{ error }}
    </div>
    
    <div v-else-if="rates" class="currency-list">
      <div class="currency-date">
        <strong>Дата:</strong> {{ rates.date }}
      </div>
      
      <div 
        v-for="currency in currencies" 
        :key="currency" 
        class="currency-item"
        :class="getIndicatorClass(currency)"
      >
        <div class="currency-info">
          <span class="currency-code">{{ currency }}</span>
          <span class="currency-rate">{{ formatRate(rates.rates[currency]) }}</span>
        </div>
        <div class="currency-change">
          {{ getChangeText(currency) }}
        </div>
      </div>
    </div>
    
    <div v-else class="empty">
      Нажмите кнопку для загрузки курсов
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, PropType } from 'vue';

/**
 * Interface for currency rates
 */
interface CurrencyRates {
  USD: number | null;
  EUR: number | null;
  CNY: number | null;
}

/**
 * Interface for currency data with date
 */
interface CurrencyData {
  date: string;
  rates: CurrencyRates;
}

/**
 * Interface for API response
 */
interface RatesResponse {
  date: string;
  rates: CurrencyRates;
  previous: {
    date: string;
    rates: CurrencyRates;
  };
}

/**
 * Component props
 */
const props = defineProps({
  rates: {
    type: Object as PropType<RatesResponse | null>,
    default: null,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: null,
  },
});

/**
 * List of currencies to display
 */
const currencies = ['USD', 'EUR', 'CNY'];

/**
 * Formats rate value for display
 */
const formatRate = (rate: number | null): string => {
  if (rate === null) {
    return 'Нет данных';
  }
  return `${rate.toFixed(2)} ₽`;
};

/**
 * Gets CSS class for color indicator based on rate change
 */
const getIndicatorClass = (currency: string): string => {
  if (!props.rates || !props.rates.previous) {
    return 'indicator-gray';
  }
  
  const currentRate = props.rates.rates[currency as keyof CurrencyRates];
  const previousRate = props.rates.previous.rates[currency as keyof CurrencyRates];
  
  if (currentRate === null || previousRate === null) {
    return 'indicator-gray';
  }
  
  if (currentRate > previousRate) {
    return 'indicator-green';
  } else if (currentRate < previousRate) {
    return 'indicator-red';
  }
  
  return 'indicator-gray';
};

/**
 * Gets change text for display
 */
const getChangeText = (currency: string): string => {
  if (!props.rates || !props.rates.previous) {
    return '';
  }
  
  const currentRate = props.rates.rates[currency as keyof CurrencyRates];
  const previousRate = props.rates.previous.rates[currency as keyof CurrencyRates];
  
  if (currentRate === null || previousRate === null) {
    return '';
  }
  
  const diff = currentRate - previousRate;
  const sign = diff > 0 ? '+' : '';
  
  return `${sign}${diff.toFixed(2)}`;
};
</script>

<style scoped>
.currency-block {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 30px;
}

h2 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #333;
}

.loading,
.error,
.empty {
  padding: 20px;
  text-align: center;
  color: #666;
}

.error {
  color: #d32f2f;
  background: #ffebee;
  border-radius: 4px;
}

.currency-date {
  margin-bottom: 15px;
  font-size: 14px;
  color: #666;
}

.currency-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.currency-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-radius: 6px;
  background: white;
  border-left: 4px solid;
  transition: all 0.3s ease;
}

.currency-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.indicator-green {
  border-left-color: #4caf50;
}

.indicator-red {
  border-left-color: #f44336;
}

.indicator-gray {
  border-left-color: #9e9e9e;
}

.currency-info {
  display: flex;
  gap: 15px;
  align-items: center;
}

.currency-code {
  font-weight: bold;
  font-size: 18px;
  color: #333;
  min-width: 50px;
}

.currency-rate {
  font-size: 20px;
  color: #1976d2;
  font-weight: 600;
}

.currency-change {
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.indicator-green .currency-change {
  color: #4caf50;
}

.indicator-red .currency-change {
  color: #f44336;
}
</style>
