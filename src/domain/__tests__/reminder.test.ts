import { describe, expect, it } from '@jest/globals';
import { REMINDER_HOUR, reminders } from '../reminder';

describe('reminders', () => {
  it('given a training session, when scheduling, then reminds 1 and 3 days later at the reminder hour', () => {
    const now = new Date(2026, 11, 23, 22, 15);

    const dates = reminders(now).map((reminder) => reminder.date);

    expect(dates).toEqual([new Date(2026, 11, 24, REMINDER_HOUR), new Date(2026, 11, 26, REMINDER_HOUR)]);
  });

  it('given a session at the end of the month, when scheduling, then rolls over to the next month', () => {
    const now = new Date(2026, 11, 31, 8, 0);

    const dates = reminders(now).map((reminder) => reminder.date);

    expect(dates).toEqual([new Date(2027, 0, 1, REMINDER_HOUR), new Date(2027, 0, 3, REMINDER_HOUR)]);
  });

  it('given the two reminders, when reading them, then each has its own text', () => {
    const [first, second] = reminders(new Date(2026, 11, 23));

    expect(first.title).not.toBe(second.title);
    expect(first.body).not.toBe(second.body);
  });
});
