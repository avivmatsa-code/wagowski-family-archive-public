# AI-PILOT · הפעלה אוטומטית של Claude מהערות ביקורת

מסמך עבודה לפיילוט. נבדק מול התיעוד הרשמי של Anthropic ו־GitHub ב־2027-01-02. לא הופעל דבר מכאן; כל הפעלה דורשת אישור מפורש של אביב.

## האפשרויות שנבדקו (מנוי Claude Pro)
| אפשרות | מתאים ל־Pro | מה מפעיל | עלות | מה צריך |
| --- | --- | --- | --- | --- |
| A. Auto-fix בסשן ענן של Claude Code | כן | כל הערת ביקורת וכשל CI ב־PR שהסשן עוקב אחריו | נספר במכסת המנוי, בלי חיוב נוסף | Claude GitHub App מותקנת (כבר קיים). הסשן צריך להישאר פעיל |
| B. Claude Code GitHub Action (`@claude`) | כן, עם `CLAUDE_CODE_OAUTH_TOKEN` | אזכור `@claude` ב־Review או בתגובה ב־PR, ע״י מי שיש לו הרשאת כתיבה | מכסת המנוי; דקות Actions חינם במאגר ציבורי | אביב מריץ `claude setup-token`, שומר secret במאגר, יוצר תוויות, מעביר את `claude-review-fix.proposal.yml` ל־`.github/workflows/` |
| C. משימה מתוזמנת בענן עם טריגר GitHub | כן | אירועי PR/Issue/Release בלבד, לא הערות ביקורת. אפשר לתפוס `pull_request.labeled` עם תווית כמו `claude-fix` | מכסת המנוי. אם "usage credits" מופעל, ריצות מעבר למכסה עלולות לעלות כסף | יצירה ב־claude.ai/code/routines, מסנן תווית ומאגר |
| D. PR Steward | לא (Team/Enterprise בלבד) | | חיוב לפי טוקנים | לא רלוונטי |

## המלצה לפיילוט
1. **עכשיו:** אפשרות A. הסשן שפתח את ה־PRs של הפיילוט עוקב אחריהם. כש־Dot/Codex משאיר Review, Claude מתקן בענף, עד שני סבבים לכל PR, ואז עוצר לאביב. אין הגדרה ואין עלות נוספת. מגבלה: אם הסשן מסתיים, המעקב נעצר.
2. **אחרי הפיילוט, אם אביב מאשר:** אפשרות B, כדי שהטריגר יחיה ב־GitHub ולא בסשן. הקובץ `claude-review-fix.proposal.yml` כבר כולל מגבלת שני סבבים, ריצה אחת בכל פעם, 15 צעדים ו־20 דקות לריצה, וחסימת בוטים כדי שלא תיווצר לולאה.

## צעדים שנותרו לאפשרות B (רק אחרי אישור של אביב)
1. במחשב של אביב: `claude setup-token` (יוצר טוקן ארוך טווח של המנוי).
2. ב־GitHub: Settings ‹ Secrets and variables ‹ Actions ‹ New repository secret בשם `CLAUDE_CODE_OAUTH_TOKEN`.
3. יצירת התוויות: `agent:claude`, `agent:codex`, `status:ready`, `status:in-progress`, `status:needs-review`, `status:blocked`, `ai-pilot`, `claude-fix-round-1`, `claude-fix-round-2`.
4. העברת `claude-review-fix.proposal.yml` ל־`.github/workflows/claude-review-fix.yml` ב־PR נפרד, לביקורת.
5. לבירור: שם המשתמש המדויק של בוט הביקורת של Codex, אם רוצים שגם הוא יוכל להפעיל את Claude (`allowed_bots`). בלי זה, אביב כותב `@claude` בתגובה אחרי ביקורת של Codex.
6. מומלץ להשאיר כבויה את אפשרות "usage credits" בהגדרות Claude, כדי שריצה לא תעבור לחיוב נוסף כשהמכסה נגמרת.

## מקורות
- Claude Code GitHub Actions: https://code.claude.com/docs/en/github-actions
- Auto-fix בסשן ענן: https://code.claude.com/docs/en/claude-code-on-the-web
- משימות מתוזמנות וטריגר GitHub: https://code.claude.com/docs/en/routines
- PR Steward: https://code.claude.com/docs/en/pr-steward
- חיוב GitHub Actions (runners רגילים חינם במאגרים ציבוריים): https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-actions/about-billing-for-github-actions
