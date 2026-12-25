/** Links that open the owner's own texts or email app with the reply filled in. Null when there's nowhere to send it. */
export function textLink(phone: string, body: string) {
  const to = phone.split(/x|ext/i)[0].replace(/[^\d+]/g, '');
  return to.length < 7 ? null : `sms:${to}?&body=${encodeURIComponent(body)}`; // "?&" works on both iPhone and Android
}
export function emailLink(email: string, subject: string, body: string) {
  // The address is encoded so nobody can sneak extra people in with "?bcc=".
  return !email.includes('@') ? null : `mailto:${encodeURIComponent(email).replace('%40', '@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`;
}
