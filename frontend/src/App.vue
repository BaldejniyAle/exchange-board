<template>
  <div id="app">
    <div class="container">
      <header>
        <h1>Курсы валют ЦБ РФ</h1>
        <p class="subtitle">Актуальные курсы USD, EUR и CNY к российскому рублю</p>
      </header>

      <main>
        <div class="action-bar">
          <button 
            @click="fetchRates" 
            :disabled="loadingRates"
            class="fetch-button"
          >
            {{ loadingRates ? 'Загрузка...' : 'Получить курсы валют' }}
          </button>
        </div>

        <CurrencyBlock 
          :rates="rates" 
          :loading="loadingRates" 
          :error="ratesError" 
        />

        <HistoryList 
          :history="history" 
          :loading="loadingHistory" 
          :error="historyError" 
        />
      </main>

      <footer>
        <p>Данные предоставлены Центральным Банком Российской Федерации</p>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import CurrencyBlock from './components/CurrencyBlock.vue';
import HistoryList from './components/HistoryList.vue';

/**
 * API base URL from environment or default
 */
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/**
 * Interface for currency rates
 */
interface CurrencyRates {
  USD: number | null;
  EUR: number | null;
  CNY: number | null;
}

/**
 * Interface for rates API response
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
 * Interface for history record
 */
interface HistoryRecord {
  timestamp: string;
  ip: string;
  rates: CurrencyRates;
}

/**
 * Reactive state for rates
 */
const rates = ref<RatesResponse | null>(null);
const loadingRates = ref(false);
const ratesError = ref<string | null>(null);

/**
 * Reactive state for history
 */
const history = ref<HistoryRecord[]>([]);
const loadingHistory = ref(false);
const historyError = ref<string | null>(null);

/**
 * Fetches current currency rates from API
 */
const fetchRates = async () => {
  loadingRates.value = true;
  ratesError.value = null;

  try {
    const response = await axios.get<RatesResponse>(`${API_URL}/api/v1/currency`);
    rates.value = response.data;
    
    // Refresh history after successfully fetching rates
    await fetchHistory();
  } catch (error: any) {
    console.error('Error fetching rates:', error);
    
    if (error.response?.status === 429) {
      ratesError.value = error.response.data.error || 'Слишком частые запросы. Попробуйте через минуту.';
    } else if (error.response?.status === 502 || error.response?.status === 503) {
      ratesError.value = error.response.data.error || 'Не удалось получить курсы валют. Повторите позже.';
    } else {
      ratesError.value = 'Произошла ошибка при получении курсов валют.';
    }
  } finally {
    loadingRates.value = false;
  }
};

/**
 * Fetches request history from API
 */
const fetchHistory = async () => {
  loadingHistory.value = true;
  historyError.value = null;

  try {
    const response = await axios.get<HistoryRecord[]>(`${API_URL}/api/v1/history`);
    history.value = response.data;
  } catch (error: any) {
    console.error('Error fetching history:', error);
    
    if (error.response?.status === 429) {
      historyError.value = error.response.data.error || 'Слишком частые запросы. Попробуйте через минуту.';
    } else {
      historyError.value = 'Не удалось загрузить историю запросов.';
    }
  } finally {
    loadingHistory.value = false;
  }
};

/**
 * Load history on component mount
 */
onMounted(() => {
  fetchHistory();
});
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  padding: 20px;
}

#app {
  width: 100%;
  max-width: 100%;
}

.container {
  max-width: 900px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}

header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 40px 30px;
  text-align: center;
}

h1 {
  font-size: 32px;
  margin-bottom: 10px;
  font-weight: 700;
}

.subtitle {
  font-size: 16px;
  opacity: 0.9;
}

main {
  padding: 30px;
}

.action-bar {
  display: flex;
  justify-content: center;
  margin-bottom: 30px;
}

.fetch-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 15px 40px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.fetch-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.fetch-button:active:not(:disabled) {
  transform: translateY(0);
}

.fetch-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

footer {
  background: #f5f5f5;
  padding: 20px 30px;
  text-align: center;
  color: #666;
  font-size: 14px;
  border-top: 1px solid #e0e0e0;
}

@media (max-width: 768px) {
  .container {
    border-radius: 0;
  }

  header {
    padding: 30px 20px;
  }

  h1 {
    font-size: 24px;
  }

  .subtitle {
    font-size: 14px;
  }

  main {
    padding: 20px;
  }

  .fetch-button {
    padding: 12px 30px;
    font-size: 14px;
  }
}
</style>
