import { newCode, normalizeCode, formatCode } from './sync.js?v=2.2.6-album';
import { invitationLink } from './profiles.js?v=2.2.3-ariel';

const STATUS = {
  local: 'האלבום נשמר במכשיר הזה',
  synced: 'האלבום אישר את השמירה · מכשירים נוספים יתעדכנו בחיבור הבא',
  syncing: 'מעדכנים את האלבום…',
  pending: 'ההתקדמות שמורה כאן ותתעדכן כשיהיה חיבור',
  offline: 'מוצג האלבום האחרון שנשמר. נעדכן כשיהיה חיבור',
  throttled: 'ההתקדמות שמורה במכשיר. ננסה לעדכן את האלבום שוב אוטומטית בעוד מעט',
  'storage-error': 'הדפדפן לא מאפשר שמירה. השאירו את המשחק פתוח עד לסנכרון',
};

export function updateFamilyStatus(album) {
  const element = document.querySelector('#sync-status');
  if (!element) return;
  const status = album.storageFailed ? 'storage-error' : album.status;
  element.textContent = STATUS[status] || STATUS.pending;
  element.classList.toggle('pending', ['pending', 'offline', 'throttled', 'storage-error'].includes(status));
}

export function mountFamilyPanel(element, { album, getLocalProgress, pendingCode, onPaired }) {
  if (!element) return;
  element.className = 'album-sync';
  element.innerHTML = `<h3>אלבום משפחתי</h3><p>${album.linked ? 'המכשיר הזה מחובר לאלבום המשפחתי. כדי לשתף את האלבום עם מכשיר נוסף, מחברים אותו עם אותו קוד.' : 'האלבום הזה מקומי לדפדפן. כדי להצטרף לאלבום קיים, הורה מזין את הקוד המשפחתי שלו.'}</p><p class="sync-install-note"><b>באייפד, Safari והקיצור במסך הבית מתחברים בנפרד.</b> כשהמדבקות שמורות רק באחד מהם, יוצרים שם את האלבום המשפחתי. מעתיקים את הקוד ממנו ומחברים את השני לאותו אלבום.</p>
    ${album.linked ? `<p id="sync-status" class="sync-status" role="status"></p><label for="family-code" class="section-kicker">הקוד המשפחתי שלכם</label><input id="family-code" class="pair-input" type="password" readonly autocomplete="off" aria-label="הקוד המשפחתי שלכם"><div class="sync-actions"><button type="button" class="secondary-button" data-sync="copy-code">העתקת הקוד</button><button type="button" class="secondary-button" data-sync="copy-link">העתקת קישור למכשיר נוסף</button><button type="button" class="text-button" data-sync="show-code">הצגת הקוד</button><button type="button" class="text-button" data-sync="refresh">עדכון עכשיו</button></div><p class="sync-note">שמרו את הקוד בתוך המשפחה. הקוד מאפשר גישה לאלבום. כשחוזרים למשחק או מסיימים הרפתקה, האלבום מתעדכן אוטומטית. הגדרות הקול והקושי נשארות נפרדות בכל מכשיר.</p>`
    : `<div class="sync-actions"><button type="button" class="primary-button" data-sync="create">יצירת אלבום משפחתי</button></div><form id="join-album"><label class="section-kicker" for="join-code">הקוד של האלבום שאליו תרצו להתחבר</label><input id="join-code" name="code" class="pair-input" type="text" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX-XXXX" required aria-label="קוד לחיבור לאלבום"><div class="sync-actions"><button type="submit" class="secondary-button">חיבור לאלבום הקיים</button></div></form><p class="sync-note">כשתחברו את המכשיר, המדבקות וההתקדמות שכבר נשמרו בו יצטרפו לאלבום שבחרתם.</p>`}
    <p id="pair-message" role="status" class="sync-status"></p>`;
  updateFamilyStatus(album);

  async function pair(code, create) {
    const buttons = [...element.querySelectorAll('button')];
    const message = element.querySelector('#pair-message');
    buttons.forEach(button => { button.disabled = true; });
    message.classList.remove('pair-error');
    message.textContent = 'מחברים את האלבום…';
    try {
      await album.link(code, getLocalProgress(), { create, getLocal: getLocalProgress });
      onPaired?.();
      mountFamilyPanel(element, { album, getLocalProgress });
      element.querySelector('#pair-message').textContent = 'האלבום מחובר! אפשר להמשיך לשחק.';
    } catch (error) {
      message.classList.add('pair-error');
      message.textContent = error.message === 'invalid_code' ? 'הקוד לא שלם. העתיקו את כל הקוד מהמכשיר הראשון.' : error.message === 'album_not_found' ? 'לא מצאנו את האלבום. בדקו שהקוד הועתק נכון.' : error.message === 'storage_unavailable' ? 'הדפדפן לא מאפשר שמירה. נסו לפתוח את המשחק בחלון רגיל.' : 'לא הצלחנו להתחבר כרגע. אפשר לנסות שוב כשיהיה חיבור.';
      if (error.message === 'different_album') message.textContent = 'האלבום הזה אינו כולל את הגיבוי ששוחזר. בדקו את הקוד. אפשר להמשיך לשחק במכשיר או ליצור אלבום חדש.';
      if(error.retryAfterMs)message.textContent='יש כרגע הרבה בקשות לאלבום. אפשר להמשיך לשחק. אפשר לנסות להתחבר שוב מאוחר יותר.';
      buttons.forEach(button => { button.disabled = false; });
    }
  }

  if (!album.linked) {
    if (pendingCode) element.querySelector('#join-code').value = formatCode(pendingCode);
    element.querySelector('[data-sync="create"]').onclick = () => pair(newCode(), true);
    element.querySelector('#join-album').onsubmit = event => { event.preventDefault(); void pair(normalizeCode(new FormData(event.target).get('code')), false); };
    return;
  }

  const input = element.querySelector('#family-code');
  input.value = formatCode(album.code);
  element.querySelector('[data-sync="copy-code"]').onclick = async () => {
    try {
      await navigator.clipboard.writeText(formatCode(album.code));
      element.querySelector('#pair-message').textContent = 'הקוד הועתק. פתחו את המשחק ממסך הבית, היכנסו לפינת ההורים והדביקו אותו בחיבור לאלבום הקיים.';
    } catch {
      input.type = 'text'; input.focus(); input.select();
      element.querySelector('#pair-message').textContent = 'הקוד מסומן. אפשר להעתיק אותו ידנית ולחבר את המשחק ממסך הבית.';
    }
  };
  element.querySelector('[data-sync="show-code"]').onclick = event => {
    input.type = input.type === 'password' ? 'text' : 'password';
    event.target.textContent = input.type === 'password' ? 'הצגת הקוד' : 'הסתרת הקוד';
  };
  element.querySelector('[data-sync="refresh"]').onclick = () => album.flush();
  element.querySelector('[data-sync="copy-link"]').onclick = async () => {
    const url = invitationLink(location.origin, location.pathname, album.code);
    try {
      await navigator.clipboard.writeText(url);
      element.querySelector('#pair-message').textContent = 'הקישור הועתק. פתחו אותו במכשיר הבא וחברו את האלבום בפינת ההורים.';
    } catch {
      input.type = 'text'; input.focus(); input.select();
      element.querySelector('#pair-message').textContent = 'אפשר להעתיק ידנית את הקוד המסומן ולהזין אותו במכשיר הבא.';
    }
  };
}
