// What a chat message may not carry to other players: web links, e-mail addresses, @accounts and phone numbers.
// They are covered with stars when a message is sent and again when one arrives (from any version of the game).
// This is not a check of the words themselves.
const CONTACTS = [
  /\S*@\S+/gu, // e-mail and @account
  /(?:[a-z]{2,}:\/\/|www\.)\S*/giu, // a link
  /[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_-]+)*\.(?:[a-z]{2,}|рф)(?![\p{L}\p{N}])(?:\/\S*)?/giu, // a web address without the beginning
  /\+?\p{Nd}(?:[\s().-]*\p{Nd}){5,}/gu, // six digits or more, also with spaces or dashes between them
];
export const safeChat = (text) => CONTACTS.reduce((s, re) => s.replace(re, '***'), String(text));
