import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { track } from './analytics';
import { reminders } from './domain/reminder';
import { keys, readJson, writeJson } from './storage/store';

const CHANNEL_ID = 'lembretes';

async function ensureChannel(): Promise<void> {
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Lembretes de treino',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

export async function scheduleReminders(): Promise<void> {
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return;
  await ensureChannel();
  await Promise.all(
    reminders(new Date()).map((reminder) =>
      Notifications.scheduleNotificationAsync({
        identifier: `reminder-${reminder.daysLater}`,
        content: { title: reminder.title, body: reminder.body, data: { daysLater: reminder.daysLater } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.date, channelId: CHANNEL_ID },
      }),
    ),
  );
}

export async function askReminderPermission(): Promise<void> {
  if (readJson<number | null>(keys.reminderAskedAt, null) !== null) return;
  writeJson(keys.reminderAskedAt, Date.now());
  await ensureChannel();
  const { granted } = await Notifications.requestPermissionsAsync();
  track('reminder_permission', { granted: granted ? 1 : 0 });
  if (granted) await scheduleReminders();
}

export function useReminderScheduling(): void {
  useEffect(() => {
    scheduleReminders();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') scheduleReminders();
    });
    return () => subscription.remove();
  }, []);
}

export function useReminderOpenTracking(): void {
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    const daysLater = response?.notification.request.content.data?.daysLater;
    if (typeof daysLater !== 'number') return;
    track('reminder_open', { days_later: daysLater });
    Notifications.clearLastNotificationResponseAsync();
  }, [response]);
}
