/** For example "3:00 PM". */
export const formatTime = (value: string | Date) => new Date(value).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
