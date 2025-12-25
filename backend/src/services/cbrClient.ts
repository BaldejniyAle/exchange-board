/**
 * CBR (Central Bank of Russia) API Client
 * Fetches currency exchange rates from CBR XML API
 */

import { formatDateToDDMMYYYY, subtractDays, getCurrentUTCDate, parseDDMMYYYY } from './dateUtils.js';
import { parseXmlToJson, extractCurrencyRate, extractDate } from '../utils/xmlParser.js';

const CBR_API_URL = 'https://www.cbr.ru/scripts/XML_daily.asp';
const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'CNY'];
const MAX_RETRY_DAYS = 7;

/**
 * Interface for currency rates
 */
export interface CurrencyRates {
  USD: number | null;
  EUR: number | null;
  CNY: number | null;
}

/**
 * Interface for currency data with date
 */
export interface CurrencyData {
  date: string; // DD/MM/YYYY format
  rates: CurrencyRates;
}

/**
 * Fetches XML data from CBR API for a specific date
 * @param dateStr - Date string in DD/MM/YYYY format
 * @returns XML response as string
 */
async function fetchCBRData(dateStr: string): Promise<string> {
  const url = `${CBR_API_URL}?date_req=${dateStr}`;
  
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`CBR API returned status ${response.status}`);
    }
    
    return await response.text();
  } catch (error) {
    console.error(`Error fetching CBR data for date ${dateStr}:`, error);
    throw error;
  }
}

/**
 * Parses XML data and extracts currency rates
 * @param xmlData - XML string from CBR API
 * @returns Currency rates object
 */
function parseRatesFromXML(xmlData: string): CurrencyRates {
  const parsedXml = parseXmlToJson(xmlData);
  
  const rates: CurrencyRates = {
    USD: extractCurrencyRate(parsedXml, 'USD'),
    EUR: extractCurrencyRate(parsedXml, 'EUR'),
    CNY: extractCurrencyRate(parsedXml, 'CNY'),
  };
  
  return rates;
}

/**
 * Fetches currency rates for a specific date
 * @param date - Date object
 * @returns Currency data with date and rates, or null if not available
 */
async function fetchRatesForDate(date: Date): Promise<CurrencyData | null> {
  const dateStr = formatDateToDDMMYYYY(date);
  
  try {
    const xmlData = await fetchCBRData(dateStr);
    const rates = parseRatesFromXML(xmlData);
    
    // Check if we got any valid rates
    const hasAnyRate = rates.USD !== null || rates.EUR !== null || rates.CNY !== null;
    
    if (!hasAnyRate) {
      return null;
    }
    
    return {
      date: dateStr,
      rates,
    };
  } catch (error) {
    console.error(`Error fetching rates for ${dateStr}:`, error);
    return null;
  }
}

/**
 * Fetches currency rates with fallback to previous working days
 * Tries up to MAX_RETRY_DAYS if data is not available
 * @param startDate - Starting date to fetch from
 * @returns Currency data, or null if not found within retry limit
 */
async function fetchRatesWithFallback(startDate: Date): Promise<CurrencyData | null> {
  let currentDate = new Date(startDate);
  
  for (let attempt = 0; attempt < MAX_RETRY_DAYS; attempt++) {
    const data = await fetchRatesForDate(currentDate);
    
    if (data) {
      return data;
    }
    
    // Try previous day
    currentDate = subtractDays(currentDate, 1);
  }
  
  return null;
}

/**
 * Gets current and previous currency rates
 * @returns Object with current and previous currency data
 * @throws Error if unable to fetch rates
 */
export async function getCurrentAndPreviousRates(): Promise<{
  current: CurrencyData;
  previous: CurrencyData;
}> {
  const today = getCurrentUTCDate();
  
  // Fetch current rates (today or most recent working day)
  const currentData = await fetchRatesWithFallback(today);
  
  if (!currentData) {
    throw new Error('Unable to fetch current rates within retry limit');
  }
  
  // Fetch previous rates (day before current date)
  const currentDateParsed = parseDDMMYYYY(currentData.date);
  if (!currentDateParsed) {
    throw new Error(`Invalid date format: ${currentData.date}`);
  }
  const previousStartDate = subtractDays(currentDateParsed, 1);
  const previousData = await fetchRatesWithFallback(previousStartDate);
  
  if (!previousData) {
    throw new Error('Unable to fetch previous rates within retry limit');
  }
  
  return {
    current: currentData,
    previous: previousData,
  };
}
