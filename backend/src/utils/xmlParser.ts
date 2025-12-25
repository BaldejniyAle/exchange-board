/**
 * XML Parser Utility
 * Handles conversion of CBR XML responses to JSON format
 */

import { XMLParser } from 'fast-xml-parser';

/**
 * Parses XML string to JavaScript object
 * @param xmlString - Raw XML string from CBR API
 * @returns Parsed JavaScript object
 */
export function parseXmlToJson(xmlString: string): any {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
  });
  
  return parser.parse(xmlString);
}

/**
 * Extracts currency rate data from parsed XML
 * @param parsedXml - Parsed XML object
 * @param currencyCode - ISO currency code (e.g., 'USD', 'EUR', 'CNY')
 * @returns Currency rate per 1 unit, or null if not found
 */
export function extractCurrencyRate(parsedXml: any, currencyCode: string): number | null {
  try {
    const valutes = parsedXml?.ValCurs?.Valute;
    
    if (!valutes) {
      return null;
    }
    
    // Ensure valutes is an array
    const valutesArray = Array.isArray(valutes) ? valutes : [valutes];
    
    // Find the currency by CharCode
    const currency = valutesArray.find((v: any) => v.CharCode === currencyCode);
    
    if (!currency) {
      return null;
    }
    
    // Extract Value and Nominal
    const valueStr = String(currency.Value || '').replace(',', '.');
    const nominalStr = String(currency.Nominal || '1');
    
    const value = parseFloat(valueStr);
    const nominal = parseInt(nominalStr, 10);
    
    if (isNaN(value) || isNaN(nominal) || nominal === 0) {
      return null;
    }
    
    // Calculate rate per 1 unit and round to 2 decimal places
    const rate = value / nominal;
    return Math.round(rate * 100) / 100;
  } catch (error) {
    console.error(`Error extracting currency rate for ${currencyCode}:`, error);
    return null;
  }
}

/**
 * Extracts date from parsed XML
 * @param parsedXml - Parsed XML object
 * @returns Date string in DD/MM/YYYY format, or null if not found
 */
export function extractDate(parsedXml: any): string | null {
  try {
    const dateAttr = parsedXml?.ValCurs?.['@_Date'];
    return dateAttr || null;
  } catch (error) {
    console.error('Error extracting date from XML:', error);
    return null;
  }
}
