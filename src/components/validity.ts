type Field = HTMLInputElement | HTMLTextAreaElement;

export function clearValidity(input: Field): void {
  input.setCustomValidity("");
}

export function setGermanValidity(input: Field): void {
  input.setCustomValidity("");
  if (input.validity.valueMissing) {
    input.setCustomValidity("Dieses Feld wird benötigt.");
  } else if (input.validity.tooShort) {
    input.setCustomValidity(`Mindestens ${input.minLength} Zeichen.`);
  } else if (input.validity.tooLong) {
    input.setCustomValidity(`Höchstens ${input.maxLength} Zeichen.`);
  } else if (input.validity.typeMismatch) {
    input.setCustomValidity("Gib eine gültige E-Mail-Adresse an.");
  } else if (input.validity.rangeUnderflow || input.validity.rangeOverflow) {
    input.setCustomValidity("Die Zahl liegt außerhalb des erlaubten Bereichs.");
  }
}
