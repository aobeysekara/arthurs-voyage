const COMBINING_MARKS = /[̀-ͯ]/g;

export function normalise(value: string): string {
  return value.normalize("NFD").replace(COMBINING_MARKS, "").toLowerCase().trim();
}

export function checkAnswer(attempt: string, target: string): boolean {
  return normalise(attempt) === normalise(target);
}
