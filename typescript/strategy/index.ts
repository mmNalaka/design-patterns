// Data types for our analysis platform
interface DataPoint {
  id: string;
  value: number;
  timestamp: Date;
  category: string;
  priority: number;
}

interface SortingMetrics {
  executionTime: number;
  comparisons: number;
  swaps: number;
}

interface SortingResult<T> {
  data: T[];
  metrics: SortingMetrics;
  algorithm: string;
}

// Strategy interface
interface SortingStrategy {
  sort<T>(data: T[], compareKey: keyof T): SortingResult<T>;
  getName(): string;
  isOptimalFor(dataSize: number, dataCharacteristics: DataCharacteristics): boolean;
}

// Data characteristics helper
interface DataCharacteristics {
  size: number;
  isNearlySorted: boolean;
  hasUniqueValues: boolean;
  dataType: 'number' | 'string' | 'date';
  range: number; // for numeric data
}

// Concrete Strategy 1: Quick Sort - Good for large, random datasets
class QuickSortStrategy implements SortingStrategy {
  getName(): string {
    return 'QuickSort';
  }

  isOptimalFor(dataSize: number, characteristics: DataCharacteristics): boolean {
    return dataSize > 1000 && !characteristics.isNearlySorted;
  }

  sort<T>(data: T[], compareKey: keyof T): SortingResult<T> {
    const startTime = Date.now();
    const sortedData = [...data];
    const metrics = { comparisons: 0, swaps: 0, executionTime: 0 };

    const quickSort = (arr: T[], low: number, high: number) => {
      if (low < high) {
        const pivotIndex = this.partition(arr, low, high, compareKey, metrics);
        quickSort(arr, low, pivotIndex - 1);
        quickSort(arr, pivotIndex + 1, high);
      }
    };

    quickSort(sortedData, 0, sortedData.length - 1);
    metrics.executionTime = Date.now() - startTime;

    return {
      data: sortedData,
      metrics,
      algorithm: this.getName()
    };
  }

  private partition<T>(
    arr: T[], 
    low: number, 
    high: number, 
    compareKey: keyof T, 
    metrics: SortingMetrics
  ): number {
    const pivot = arr[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
      metrics.comparisons++;
      if (arr[j][compareKey] <= pivot[compareKey]) {
        i++;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        metrics.swaps++;
      }
    }

    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    metrics.swaps++;
    return i + 1;
  }
}

// Concrete Strategy 2: Insertion Sort - Good for small or nearly sorted datasets
class InsertionSortStrategy implements SortingStrategy {
  getName(): string {
    return 'InsertionSort';
  }

  isOptimalFor(dataSize: number, characteristics: DataCharacteristics): boolean {
    return dataSize < 50 || characteristics.isNearlySorted;
  }

  sort<T>(data: T[], compareKey: keyof T): SortingResult<T> {
    const startTime = Date.now();
    const sortedData = [...data];
    const metrics = { comparisons: 0, swaps: 0, executionTime: 0 };

    for (let i = 1; i < sortedData.length; i++) {
      const key = sortedData[i];
      let j = i - 1;

      while (j >= 0) {
        metrics.comparisons++;
        if (sortedData[j][compareKey] > key[compareKey]) {
          sortedData[j + 1] = sortedData[j];
          metrics.swaps++;
          j--;
        } else {
          break;
        }
      }
      sortedData[j + 1] = key;
    }

    metrics.executionTime = Date.now() - startTime;
    return {
      data: sortedData,
      metrics,
      algorithm: this.getName()
    };
  }
}

// Concrete Strategy 3: Counting Sort - Optimal for integer data with limited range
class CountingSortStrategy implements SortingStrategy {
  getName(): string {
    return 'CountingSort';
  }

  isOptimalFor(dataSize: number, characteristics: DataCharacteristics): boolean {
    return characteristics.dataType === 'number' && 
           characteristics.range < dataSize && 
           characteristics.range < 10000;
  }

  sort<T>(data: T[], compareKey: keyof T): SortingResult<T> {
    const startTime = Date.now();
    const metrics = { comparisons: 0, swaps: 0, executionTime: 0 };

    // Find min and max values
    const values = data.map(item => Number(item[compareKey]));
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min + 1;

    // Count occurrences
    const count = new Array(range).fill(0);
    const sortedData: T[] = new Array(data.length);

    // Count each value
    for (const item of data) {
      count[Number(item[compareKey]) - min]++;
    }

    // Calculate cumulative count
    for (let i = 1; i < count.length; i++) {
      count[i] += count[i - 1];
    }

    // Build sorted array
    for (let i = data.length - 1; i >= 0; i--) {
      const value = Number(data[i][compareKey]) - min;
      sortedData[count[value] - 1] = data[i];
      count[value]--;
      metrics.swaps++;
    }

    metrics.executionTime = Date.now() - startTime;
    return {
      data: sortedData,
      metrics,
      algorithm: this.getName()
    };
  }
}

// Concrete Strategy 4: Merge Sort - Stable sort for when order preservation matters
class MergeSortStrategy implements SortingStrategy {
  getName(): string {
    return 'MergeSort';
  }

  isOptimalFor(dataSize: number, characteristics: DataCharacteristics): boolean {
    return dataSize > 100 && dataSize < 10000; // Good middle ground
  }

  sort<T>(data: T[], compareKey: keyof T): SortingResult<T> {
    const startTime = Date.now();
    const metrics = { comparisons: 0, swaps: 0, executionTime: 0 };
    const sortedData = this.mergeSort([...data], compareKey, metrics);
    metrics.executionTime = Date.now() - startTime;

    return {
      data: sortedData,
      metrics,
      algorithm: this.getName()
    };
  }

  private mergeSort<T>(arr: T[], compareKey: keyof T, metrics: SortingMetrics): T[] {
    if (arr.length <= 1) return arr;

    const mid = Math.floor(arr.length / 2);
    const left = this.mergeSort(arr.slice(0, mid), compareKey, metrics);
    const right = this.mergeSort(arr.slice(mid), compareKey, metrics);

    return this.merge(left, right, compareKey, metrics);
  }

  private merge<T>(left: T[], right: T[], compareKey: keyof T, metrics: SortingMetrics): T[] {
    const result: T[] = [];
    let leftIndex = 0;
    let rightIndex = 0;

    while (leftIndex < left.length && rightIndex < right.length) {
      metrics.comparisons++;
      if (left[leftIndex][compareKey] <= right[rightIndex][compareKey]) {
        result.push(left[leftIndex]);
        leftIndex++;
      } else {
        result.push(right[rightIndex]);
        rightIndex++;
      }
      metrics.swaps++;
    }

    result.push(...left.slice(leftIndex), ...right.slice(rightIndex));
    return result;
  }
}

// Context class - The main data analysis platform
class DataAnalyzer {
  private strategy: SortingStrategy;
  private availableStrategies: SortingStrategy[];

  constructor() {
    this.availableStrategies = [
      new QuickSortStrategy(),
      new InsertionSortStrategy(),
      new CountingSortStrategy(),
      new MergeSortStrategy()
    ];
    
    // Default strategy
    this.strategy = this.availableStrategies[0];
  }

  // Automatically select the best strategy based on data characteristics
  public analyzeAndSort<T>(data: T[], sortKey: keyof T): SortingResult<T> {
    const characteristics = this.analyzeDataCharacteristics(data, sortKey);
    const optimalStrategy = this.selectOptimalStrategy(characteristics);
    
    console.log(`Selected ${optimalStrategy.getName()} for dataset with ${data.length} items`);
    console.log('Data characteristics:', characteristics);
    
    this.setStrategy(optimalStrategy);
    return this.sort(data, sortKey);
  }

  // Manual strategy setting
  public setStrategy(strategy: SortingStrategy): void {
    this.strategy = strategy;
  }

  public sort<T>(data: T[], sortKey: keyof T): SortingResult<T> {
    return this.strategy.sort(data, sortKey);
  }

  private analyzeDataCharacteristics<T>(data: T[], sortKey: keyof T): DataCharacteristics {
    const size = data.length;
    
    // Check if data is nearly sorted
    let sortedPairs = 0;
    for (let i = 0; i < data.length - 1; i++) {
      if (data[i][sortKey] <= data[i + 1][sortKey]) {
        sortedPairs++;
      }
    }
    const isNearlySorted = sortedPairs / (data.length - 1) > 0.8;

    // Check for unique values
    const uniqueValues = new Set(data.map(item => item[sortKey])).size;
    const hasUniqueValues = uniqueValues === data.length;

    // Determine data type and range
    const sampleValue = data[0][sortKey];
    let dataType: 'number' | 'string' | 'date';
    let range = 0;

    if (typeof sampleValue === 'number') {
      dataType = 'number';
      const values = data.map(item => Number(item[sortKey]));
      range = Math.max(...values) - Math.min(...values);
    } else if (sampleValue instanceof Date) {
      dataType = 'date';
    } else {
      dataType = 'string';
    }

    return {
      size,
      isNearlySorted,
      hasUniqueValues,
      dataType,
      range
    };
  }

  private selectOptimalStrategy(characteristics: DataCharacteristics): SortingStrategy {
    // Find the best strategy based on data characteristics
    for (const strategy of this.availableStrategies) {
      if (strategy.isOptimalFor(characteristics.size, characteristics)) {
        return strategy;
      }
    }
    
    // Fallback to QuickSort for general cases
    return this.availableStrategies[0];
  }

  // Get performance comparison of all strategies
  public compareStrategies<T>(data: T[], sortKey: keyof T): SortingResult<T>[] {
    const results: SortingResult<T>[] = [];
    
    for (const strategy of this.availableStrategies) {
      try {
        const result = strategy.sort(data, sortKey);
        results.push(result);
      } catch (error) {
        console.warn(`Strategy ${strategy.getName()} failed:`, error);
      }
    }
    
    return results.sort((a, b) => a.metrics.executionTime - b.metrics.executionTime);
  }
}

// Usage example and demonstration
class DataAnalysisPlatform {
  private analyzer: DataAnalyzer;

  constructor() {
    this.analyzer = new DataAnalyzer();
  }

  public demonstrateStrategies(): void {
    console.log('=== Data Analysis Platform - Strategy Pattern Demo ===\n');

    // Test with different types of datasets
    this.testSmallDataset();
    this.testLargeRandomDataset();
    this.testNearlySortedDataset();
    this.testLimitedRangeDataset();
  }

  private testSmallDataset(): void {
    console.log('1. Small Dataset Test (< 50 items):');
    const smallData: DataPoint[] = this.generateDataPoints(30, 'random');
    const result = this.analyzer.analyzeAndSort(smallData, 'value');
    this.printResults(result);
  }

  private testLargeRandomDataset(): void {
    console.log('\n2. Large Random Dataset Test (> 1000 items):');
    const largeData: DataPoint[] = this.generateDataPoints(2000, 'random');
    const result = this.analyzer.analyzeAndSort(largeData, 'value');
    this.printResults(result);
  }

  private testNearlySortedDataset(): void {
    console.log('\n3. Nearly Sorted Dataset Test:');
    const nearlySortedData: DataPoint[] = this.generateDataPoints(500, 'nearly-sorted');
    const result = this.analyzer.analyzeAndSort(nearlySortedData, 'value');
    this.printResults(result);
  }

  private testLimitedRangeDataset(): void {
    console.log('\n4. Limited Range Dataset Test (good for counting sort):');
    const limitedRangeData: DataPoint[] = this.generateDataPoints(1000, 'limited-range');
    const result = this.analyzer.analyzeAndSort(limitedRangeData, 'value');
    this.printResults(result);
  }

  private generateDataPoints(count: number, type: 'random' | 'nearly-sorted' | 'limited-range'): DataPoint[] {
    const data: DataPoint[] = [];
    
    for (let i = 0; i < count; i++) {
      let value: number;
      
      switch (type) {
        case 'random':
          value = Math.floor(Math.random() * 10000);
          break;
        case 'nearly-sorted':
          value = i + Math.floor(Math.random() * 10) - 5; // mostly sorted with small variations
          break;
        case 'limited-range':
          value = Math.floor(Math.random() * 50); // values 0-49
          break;
      }
      
      data.push({
        id: `item-${i}`,
        value,
        timestamp: new Date(Date.now() - Math.random() * 86400000),
        category: `category-${i % 5}`,
        priority: Math.floor(Math.random() * 5) + 1
      });
    }
    
    return data;
  }

  private printResults<T>(result: SortingResult<T>): void {
    console.log(`Algorithm: ${result.algorithm}`);
    console.log(`Execution time: ${result.metrics.executionTime}ms`);
    console.log(`Comparisons: ${result.metrics.comparisons}`);
    console.log(`Swaps: ${result.metrics.swaps}`);
    console.log(`Data points: ${result.data.length}`);
  }

  // Method to compare all strategies on the same dataset
  public performanceComparison(): void {
    console.log('\n=== Performance Comparison ===');
    const testData = this.generateDataPoints(1000, 'random');
    const results = this.analyzer.compareStrategies(testData, 'value');
    
    console.log('Results sorted by execution time:');
    results.forEach((result, index) => {
      console.log(`${index + 1}. ${result.algorithm}: ${result.metrics.executionTime}ms`);
    });
  }
}

// Run the demonstration
const platform = new DataAnalysisPlatform();
platform.demonstrateStrategies();
platform.performanceComparison();