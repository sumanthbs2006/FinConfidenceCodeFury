/**
 * Indian Market Hours Utility (NSE / BSE / MCX)
 * Trading Hours: Monday to Friday from 09:15 AM to 03:30 PM IST
 */

export const getIndianMarketStatus = () => {
  const now = new Date();
  
  // Format to Asia/Kolkata (Indian Standard Time)
  const istString = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' });
  const istDate = new Date(istString);

  const day = istDate.getDay(); // 0 = Sun, 1 = Mon, ... 5 = Fri, 6 = Sat
  const hours = istDate.getHours();
  const minutes = istDate.getMinutes();
  const totalMinutes = hours * 60 + minutes;

  const openMinutes = 9 * 60 + 15;   // 09:15 AM (555)
  const closeMinutes = 15 * 60 + 30; // 03:30 PM (930)

  const isWeekday = day >= 1 && day <= 5;
  const isWithinHours = totalMinutes >= openMinutes && totalMinutes <= closeMinutes;
  const isOpen = isWeekday && isWithinHours;

  const formattedTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} IST`;

  let statusReason = 'Market is currently open for live trading';
  if (!isWeekday) {
    statusReason = 'Market closed for weekend (Opens Monday 09:15 AM IST)';
  } else if (totalMinutes < openMinutes) {
    statusReason = 'Pre-market session (Live trading starts at 09:15 AM IST)';
  } else if (totalMinutes > closeMinutes) {
    statusReason = 'Market closed for the day (Reopens next trading day 09:15 AM IST)';
  }

  return {
    isOpen,
    isWeekday,
    isWithinHours,
    istTime: formattedTime,
    dayName: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day],
    statusLabel: isOpen ? 'LIVE MARKET OPEN' : 'MARKET CLOSED',
    statusReason,
    tradingHoursText: '09:15 AM – 03:30 PM IST (Mon–Fri)',
  };
};
