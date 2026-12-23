export const REMINDER_HOUR = 19;

const TEMPLATES = [
  { daysLater: 1, title: 'Treino de hoje', body: '5 minutos de treino deixam você mais perto da CNH.' },
  { daysLater: 3, title: 'Bora voltar a treinar?', body: 'Faça uma rodada rápida e veja quanto você evoluiu.' },
] as const;

export type Reminder = { daysLater: number; date: Date; title: string; body: string };

export function reminders(now: Date): Reminder[] {
  return TEMPLATES.map((template) => {
    const date = new Date(now);
    date.setDate(date.getDate() + template.daysLater);
    date.setHours(REMINDER_HOUR, 0, 0, 0);
    return { ...template, date };
  });
}
