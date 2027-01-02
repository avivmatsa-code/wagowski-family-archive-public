# AI-PILOT · הפעלה אוטומטית של Claude מהערות ביקורת

מסמך עבודה לפיילוט. **סטטוס הטיוטה: לא מוכנה להפעלה** (לא רק ממתינה לאישור), כי מנגנון ההפעלה לא אומת בבטחה ב־GitHub. בפיילוט משתמשים בנוהל הידני שב־AGENTS.md וב־Auto-fix המוגבל בלבד. נבדק מול התיעוד הרשמי של Anthropic ו־GitHub ב־2027-01-02. לא הופעל דבר מכאן: אין Action פעיל, אין secret ואין תוויות חדשות. הפעלה, הרשאות, תוויות, secret ובחירת אופן החיוב דורשים כל אחד אישור נפרד של אביב.

## האפשרויות שנבדקו (מנוי Claude Pro)
| אפשרות | מתאים ל־Pro | מה מפעיל | עלות | מה צריך |
| --- | --- | --- | --- | --- |
| A. Auto-fix בסשן ענן של Claude Code | כן | כל הערת ביקורת וכשל CI ב־PR שהסשן עוקב אחריו | נספר במכסת המנוי. בלי חיוב נוסף כל עוד usage credits כבוי | Claude GitHub App מותקנת (כבר קיים). הסשן צריך להישאר פעיל |
| B. Claude Code GitHub Action (`@claude`) | כן, עם `CLAUDE_CODE_OAUTH_TOKEN` | אזכור `@claude` ב־Review או בתגובה ב־PR, ע״י מי שיש לו הרשאת כתיבה | מכסת המנוי; דקות Actions חינם במאגר ציבורי. אם usage credits מופעל, ריצה מעבר למכסה עלולה לעלות כסף | אביב מריץ `claude setup-token`, שומר secret במאגר, יוצר תוויות, מעביר את `claude-review-fix.proposal.yml` ל־`.github/workflows/` |
| C. משימה מתוזמנת בענן עם טריגר GitHub | כן | אירועי PR/Issue/Release בלבד, לא הערות ביקורת. אפשר לתפוס `pull_request.labeled` עם תווית כמו `claude-fix` | מכסת המנוי. אם "usage credits" מופעל, ריצות מעבר למכסה עלולות לעלות כסף | יצירה ב־claude.ai/code/routines, מסנן תווית ומאגר |
| D. PR Steward | לא (Team/Enterprise בלבד) | | חיוב לפי טוקנים | לא רלוונטי |

## המלצה לפיילוט
1. **עכשיו, כניסוי בפיילוט בלבד:** אפשרות A. הסשן שפתח את ה־PRs של הפיילוט עוקב אחריהם. כש־Dot/Codex משאיר Review, Claude מתקן בענף, עד שני סבבים לכל PR, ואז עוצר לאביב. זה לא הוכחה שהטריגר יתקבל תמיד: אם הסשן מסתיים או אירוע לא מגיע, המעקב נעצר. אין הגדרה חדשה. אין הבטחה לאפס עלות אם usage credits מופעל בחשבון.
2. **בעתיד, אחרי אימות בטוח ובאישור של אביב:** אפשרות B, כדי שהטריגר יחיה ב־GitHub ולא בסשן. לא תופעל בפיילוט הזה. הקובץ `claude-review-fix.proposal.yml` בנוי כך ש־job ראשון, עם הרשאות קריאה בלבד, בודק הכל **לפני כל פעולה שכותבת**: allowlist מדויקת של שמות משתמש יחד עם הרשאת בעלים/שותף, אזכור `@claude`, PR פתוח מהמאגר עצמו (לא fork) עם תווית `ai-pilot` וענף `agent/claude/`, התאמה של האירוע ל־head SHA הנוכחי (Review ישן לא מפעיל; תגובה כללית חייבת לציין `sha=<head>` מפורש), סינון כפילויות לפי סוג ומזהה אירוע (`review:`, `review_comment:`, `comment:`) על פני **כל** עמודי התגובות, דילוג על SHA שכבר טופל, ומגבלת שני סבבים שנספרת על פני כל העמודים. רק אם הכל עובר, job שני בודק שוב מיד לפני כתיבה שה־PR פתוח, שה־head וה־ref לא זזו ושהתווית במקומה, מתעד את הסבב, ומבצע checkout ל־SHA המאושר בלבד, עם 15 צעדים ו־20 דקות לכל היותר. אין bot ב־allowlist, והטוקן לא מודפס.

מה עדיין לא אומת, ולכן הטיוטה לא מוכנה: הבדיקות נבדקו רק בסימולציה מקומית (שמונה מקרים, כולל עמוד שני של תגובות), לא ב־GitHub; ולא אומת איך claude-code-action מתנהג אחרי checkout ל־SHA מדויק ואיך הוא דוחף לענף.

## צעדים שנותרו לאפשרות B (רק אחרי אישור של אביב)
1. במחשב של אביב: `claude setup-token` (יוצר טוקן ארוך טווח של המנוי).
2. ב־GitHub: Settings ‹ Secrets and variables ‹ Actions ‹ New repository secret בשם `CLAUDE_CODE_OAUTH_TOKEN`.
3. יצירת התוויות שבסעיף 5ב ב־`AGENTS.md` (כולל `ai-pilot`, שה־workflow דורש).
4. העברת `claude-review-fix.proposal.yml` ל־`.github/workflows/claude-review-fix.yml` ב־PR נפרד, לביקורת.
5. לבירור: אם רוצים שגם Codex יפעיל את Claude ישירות, צריך את שם המשתמש המדויק שלו ואישור להוסיף אותו ל־`ALLOWED_ACTORS` ול־`allowed_bots`. בלי זה, אביב כותב `@claude` בתגובה אחרי ביקורת של Codex.
6. מומלץ להשאיר כבויה את אפשרות "usage credits" בהגדרות Claude, כדי שריצה לא תעבור לחיוב נוסף כשהמכסה נגמרת.

## מקורות
- Claude Code GitHub Actions: https://code.claude.com/docs/en/github-actions
- Auto-fix בסשן ענן: https://code.claude.com/docs/en/claude-code-on-the-web
- משימות מתוזמנות וטריגר GitHub: https://code.claude.com/docs/en/routines
- PR Steward: https://code.claude.com/docs/en/pr-steward
- חיוב GitHub Actions (runners רגילים חינם במאגרים ציבוריים): https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-actions/about-billing-for-github-actions
