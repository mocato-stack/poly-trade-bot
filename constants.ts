// Strategy Thresholds (matching Python code)
export const MIN_PROFIT_MARGIN = 0.01; // 1.0%
export const MAX_SLIPPAGE = 0.005;     // 0.5%
export const TRADE_SIZE_USD = 10.0;
export const MAX_TIME_TO_EXPIRY_SEC = 15 * 60; // 15 mins

// Simulation Constants
export const REFRESH_RATE_MS = 1000;
export const MOCK_MARKETS = [
  {
    conditionId: "0x123...abc",
    question: "10月25日 BTC 會高於 $65,000 嗎？",
    endDate: new Date(Date.now() + 9 * 60 * 1000 + 59000).toISOString(), // ~9m 59s
    tokenYes: "T_YES_1",
    tokenNo: "T_NO_1"
  },
  {
    conditionId: "0x456...def",
    question: "午夜前 BTC 會觸及 $66k 嗎？",
    endDate: new Date(Date.now() + 13 * 60 * 1000 + 18000).toISOString(), // ~13m 18s
    tokenYes: "T_YES_2",
    tokenNo: "T_NO_2"
  },
  {
    conditionId: "0x789...ghi",
    question: "這一小時內 BTC 會跌破 $64k 嗎？",
    endDate: new Date(Date.now() + 4 * 60 * 1000 + 18000).toISOString(), // ~4m 18s
    tokenYes: "T_YES_3",
    tokenNo: "T_NO_3"
  },
  {
    conditionId: "0xETH...001",
    question: "ETH 在 15 分鐘內會突破 $3,500 嗎？",
    endDate: new Date(Date.now() + 11 * 60 * 1000).toISOString(),
    tokenYes: "T_ETH_YES",
    tokenNo: "T_ETH_NO"
  },
  {
    conditionId: "0xSOL...002",
    question: "SOL 本小時收盤價高於 $145？",
    endDate: new Date(Date.now() + 8 * 60 * 1000).toISOString(),
    tokenYes: "T_SOL_YES",
    tokenNo: "T_SOL_NO"
  },
  {
    conditionId: "0xXRP...003",
    question: "XRP 是否會在 10 分鐘內下跌？",
    endDate: new Date(Date.now() + 6 * 60 * 1000).toISOString(),
    tokenYes: "T_XRP_YES",
    tokenNo: "T_XRP_NO"
  }
];
