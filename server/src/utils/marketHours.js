/**
 * Indian Market Hours Utility (NSE / BSE / MCX)
 * Trading Hours: 09:15 AM to 03:30 PM
 */

export const getIndianMarketStatus = () => {
  const now = new Date();

  const hours = now.getHours();
  const minutes = now.getMinutes();
  const totalMinutes = hours * 60 + minutes;

  const openMinutes = 9 * 60 + 15;   // 09:15 AM (555 minutes)
  const closeMinutes = 15 * 60 + 30; // 03:30 PM (930 minutes)

  // Market is OPEN whenever time is between 09:15 AM and 03:30 PM (09:15 - 15:30)
  const isWithinTradingHours = totalMinutes >= openMinutes && totalMinutes <= closeMinutes;
  const isOpen = isWithinTradingHours;

  const day = now.getDay();
  const isWeekday = day >= 1 && day <= 5;

  const formattedTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

  let statusReason = 'Live trading session active (09:15 AM – 03:30 PM)';
  if (!isWithinTradingHours) {
    if (totalMinutes < openMinutes) {
      statusReason = 'Pre-market (Live trading starts at 09:15 AM)';
    } else {
      statusReason = 'Market closed for the day (Closed at 03:30 PM, opens tomorrow at 09:15 AM)';
    }
  }

  return {
    isOpen,
    isWeekday,
    isWithinTradingHours,
    istTime: formattedTime,
    dayName: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day],
    statusLabel: isOpen ? 'LIVE MARKET OPEN' : 'MARKET CLOSED',
    statusReason,
    tradingHoursText: '09:15 AM – 03:30 PM',
  };
};
