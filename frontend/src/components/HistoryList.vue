<template>
  <div class="history-list">
    <h2>История запросов</h2>
    
    <div v-if="loading" class="loading">
      Загрузка...
    </div>
    
    <div v-else-if="error" class="error">
      {{ error }}
    </div>
    
    <div v-else-if="history && history.length > 0" class="history-items">
      <div 
        v-for="(record, index) in history" 
        :key="index" 
        class="history-item"
      >
        <div class="history-header">
          <span class="history-time">{{ formatTimestamp(record.timestamp) }}</span>
          <span class="history-ip">IP: {{ record.ip }}</span>
        </div>
        <div class="history-rates">
          <span class="rate-item">USD: {{ formatRate(record.rates.USD) }}</span>
          <span class="rate-item">EUR: {{ formatRate(record.rates.EUR) }}</span>
          <span class="rate-item">CNY: {{ formatRate(record.rates.CNY) }}</span>
        </div>
      </div>
    </div>
    
    <div v-else class="empty">
      История запросов пуста
    </div>
  </div>
</template>

<script setup lang="ts">
import { PropType } from 'vue';

/**
 * Interface for currency rates
 */
interface CurrencyRates {
  USD: number | null;
  EUR: number | null;
  CNY: number | null;
}

/**
 * Interface for history record
 */
interface HistoryRecord {
  timestamp: string;
  ip: string;
  rates: CurrencyRates;
}

/**
 * Component props
 */
const props = defineProps({
  history: {
    type: Array as PropType<HistoryRecord[]>,
    default: () => [],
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
 * Formats ISO timestamp to local date/time string
 */
const formatTimestamp = (timestamp: string): string => {
  try {
    const date = new Date(timestamp);
    return date.toLocaleString('ru-RU', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return timestamp;
  }
};

/**
 * Formats rate value for display
 */
const formatRate = (rate: number | null): string => {
  if (rate === null) {
    return 'N/A';
  }
  return `${rate.toFixed(2)} ₽`;
};
</script>

<style scoped>
.history-list {
  background: #f9f9f9;
  border-radius: 8px;
  padding: 20px;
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

.history-items {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.history-item {
  background: white;
  border-radius: 6px;
  padding: 15px;
  border: 1px solid #e0e0e0;
  transition: all 0.2s ease;
}

.history-item:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.history-time {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.history-ip {
  font-size: 12px;
  color: #999;
  font-family: monospace;
}

.history-rates {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
}

.rate-item {
  font-size: 13px;
  color: #666;
  padding: 4px 8px;
  background: #f5f5f5;
  border-radius: 4px;
}
</style>
