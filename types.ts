export interface Market {
  conditionId: string;
  question: string;
  endDate: string; // ISO String
  tokenYes: string;
  tokenNo: string;
}

export interface OrderBookLevel {
  price: number;
  size: number;
}

export interface OrderBook {
  asks: OrderBookLevel[];
  bids: OrderBookLevel[];
}

export interface MarketState {
  market: Market;
  obYes: OrderBook;
  obNo: OrderBook;
  spread: number; // 1.00 - (AskYes + AskNo)
  timestamp: number;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  message: string;
}

export interface TradeStat {
  timestamp: string;
  profit: number;
  spread: number;
}
