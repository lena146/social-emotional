export function formatMonthDay(date: string) {
  const [, month, day] = date.split('-')
  return `${Number(month)}월 ${Number(day)}일`
}

export function formatRecordDate(date: string, weekday: string) {
  return `${formatMonthDay(date)} (${weekday})`
}
