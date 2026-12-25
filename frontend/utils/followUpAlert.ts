const KEY = 'follow-ups-announced';

/** True once per day, also when the page is reloaded or open in more than one tab. */
export function claimDailyAlert(day: string) {
    try {
        if (localStorage.getItem(KEY) === day) return false;
        localStorage.setItem(KEY, day);
    } catch {
        // Storage is blocked: better to announce again than never.
    }
    return true;
}
